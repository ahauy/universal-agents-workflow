"""Exhaustive state-space proofs, property fuzzing, parity checks, and --doctor tests."""
from collections import deque
import importlib.util
import itertools
import json
from pathlib import Path
import random
import re
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[3]
ENGINE_PATH = ROOT / ".agents/scripts/update-engine.py"
SPEC = importlib.util.spec_from_file_location("update_engine_inv", ENGINE_PATH)
engine = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(engine)
state = engine.state


def _put(root: Path, rel: str, value: str) -> Path:
    path = root / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(value, encoding="utf-8")
    return path


def _snapshot_tree(root: Path) -> dict[str, str]:
    snap = {}
    for p in sorted(root.rglob("*")):
        if p.is_file() and not p.is_symlink():
            snap[p.relative_to(root).as_posix()] = engine.sha256_file(p)
    return snap


def evaluate_lifecycle_state(
    dev_complete: bool,
    required_checks_state: str,
    critical_count: int,
    high_unaccepted_count: int,
    authorized: bool,
    post_deploy_state: str,
    recovery_verified: bool,
) -> str:
    """Formalized predicate model of .agents/docs/production-lifecycle.md."""
    readiness_ok = (
        dev_complete
        and required_checks_state == "passed"
        and critical_count == 0
        and high_unaccepted_count == 0
    )
    if not readiness_ok:
        return "BLOCKED"
    if post_deploy_state == "not_run":
        return "RELEASE_READY"
    if not authorized or post_deploy_state in ("missing", "skipped"):
        return "BLOCKED"
    if post_deploy_state == "failed":
        return "ROLLED_BACK" if recovery_verified else "FAILED"
    if post_deploy_state == "passed":
        return "PRODUCTION_VERIFIED"
    return "BLOCKED"


class TestSyncInvariantsAndBFS(unittest.TestCase):
    def _assert_single_step_outcome(self, dst, rel, dest_exists, eff_prot,
                                    manifest_rel, decision, dest_text, up_text,
                                    manifest, pre_manifest):
        after_bytes = (dst / rel).read_text()
        if dest_exists and eff_prot:
            self.assertEqual(after_bytes, dest_text)
            self.assertEqual(manifest, pre_manifest)
        elif dest_exists and manifest_rel != "matches_dest" and decision == "overwrite":
            self.assertEqual(after_bytes, up_text)
            self.assertEqual((dst / (rel + ".bak")).read_text(), dest_text)
            self.assertEqual(manifest[rel], engine.sha256_file(dst / rel))
        elif dest_exists and manifest_rel != "matches_dest":
            self.assertEqual(after_bytes, dest_text)
            self.assertEqual(manifest.get(rel), pre_manifest.get(rel))
        if dest_exists and not eff_prot and manifest_rel != "matches_dest" and decision == "diff":
            self.assertEqual((dst / (rel + ".upstream")).read_text(), up_text)

    def _run_single_step_case(self, is_prot, is_exc, dest_exists,
                              manifest_rel, upstream_rel, decision):
        with tempfile.TemporaryDirectory() as tmp:
            src, dst = Path(tmp) / "src", Path(tmp) / "dst"
            src.mkdir()
            dst.mkdir()
            rel = "docs/architecture/item.md"
            protected = ["docs/architecture/"] if is_prot else []
            exceptions = [rel] if is_exc else []
            dest_text = "dest-bytes"
            up_text = dest_text if upstream_rel == "same" else "upstream-bytes"
            _put(src, rel, up_text)
            sentinel = _put(dst, "user/sentinel.txt", "keep-me")
            manifest = {}
            if dest_exists:
                _put(dst, rel, dest_text)
            if manifest_rel == "matches_dest":
                manifest[rel] = engine.sha256_file(dst / rel) if dest_exists else "a" * 64
            elif manifest_rel == "differs_from_dest":
                manifest[rel] = "b" * 64
            pre_manifest = dict(manifest)
            with patch.object(engine, "ask_overwrite", return_value=decision):
                engine.sync_tree(src, dst, manifest, protected, exceptions, decision == "non_interactive", ship=[rel])
            self.assertEqual(sentinel.read_text(), "keep-me")
            self.assertTrue((dst / rel).is_file())
            self._assert_single_step_outcome(dst, rel, dest_exists, is_prot and not is_exc,
                                             manifest_rel, decision, dest_text, up_text, manifest, pre_manifest)
            snap_before_idem, man_before_idem = _snapshot_tree(dst), dict(manifest)
            engine.sync_tree(src, dst, manifest, protected, exceptions, True, ship=[rel])
            self.assertEqual(_snapshot_tree(dst), snap_before_idem)
            self.assertEqual(manifest, man_before_idem)

    def test_exhaustive_single_step_state_space(self):
        combos = list(itertools.product(
            (False, True),
            (False, True),
            (False, True),
            ("absent", "matches_dest", "differs_from_dest"),
            ("same", "different"),
            ("keep", "overwrite", "diff", "non_interactive"),
        ))
        self.assertEqual(len(combos), 192)
        for combo in combos:
            self._run_single_step_case(*combo)

    def _materialize_bfs_state(self, root: Path, files_state: dict[str, str],
                               manifest: dict[str, str], src_ver: int) -> tuple[Path, Path]:
        src, dst = root / "src", root / "dst"
        src.mkdir()
        dst.mkdir()
        ship = ["AGENTS.md", "CONTEXT.md", "adr/adr-template.md", "unowned.md"]
        for rel in ship:
            _put(src, rel, f"{rel}:v{src_ver}")
        for rel, content in files_state.items():
            _put(dst, rel, content)
        return src, dst

    def _apply_bfs_transition(self, files_state: dict[str, str], manifest: dict[str, str],
                              src_ver: int, mode: str) -> tuple[dict[str, str], dict[str, str]]:
        ship = ["AGENTS.md", "CONTEXT.md", "adr/adr-template.md", "unowned.md"]
        with tempfile.TemporaryDirectory() as tmp:
            src, dst = self._materialize_bfs_state(Path(tmp), files_state, manifest, src_ver)
            man = dict(manifest)
            pre_protected = {r: files_state[r] for r in ("CONTEXT.md",) if r in files_state}
            non_interactive = mode == "non_interactive"
            with patch.object(engine, "ask_overwrite", return_value=mode):
                engine.sync_tree(src, dst, man, engine.DEFAULT_PROTECTED,
                                 engine.PROTECTED_EXCEPTIONS, non_interactive, ship=ship)
            for rel, pre_text in pre_protected.items():
                self.assertEqual((dst / rel).read_text(), pre_text)
            for rel in files_state:
                self.assertTrue((dst / rel).is_file())
            snap1 = _snapshot_tree(dst)
            man1 = dict(man)
            engine.sync_tree(src, dst, man, engine.DEFAULT_PROTECTED,
                             engine.PROTECTED_EXCEPTIONS, True, ship=ship)
            self.assertEqual(_snapshot_tree(dst), snap1)
            self.assertEqual(man, man1)
            next_files = {p.relative_to(dst).as_posix(): p.read_text()
                          for p in sorted(dst.rglob("*")) if p.is_file() and not p.name.endswith((".bak", ".upstream"))}
            return next_files, man

    def _expand_bfs_node(self, step, cur_files, cur_man, mutations, queue) -> int:
        modes = ("non_interactive", "keep", "diff", "overwrite") if step == 1 else ("non_interactive", "keep")
        checked = 0
        for (_, patch_map), mode in itertools.product(mutations, modes):
            mutated = {**cur_files, **patch_map}
            nxt_files, nxt_man = self._apply_bfs_transition(mutated, cur_man, step + 1, mode)
            checked += 1
            self.assertEqual(nxt_files["CONTEXT.md"], mutated["CONTEXT.md"])
            if "unowned.md" not in cur_man and mode != "overwrite":
                self.assertEqual(nxt_files["unowned.md"], "preexisting-unowned")
                self.assertNotIn("unowned.md", nxt_man)
            queue.append((step + 1, nxt_files, nxt_man))
        return checked

    def test_multistep_bfs_transitions(self):
        init_files = {"CONTEXT.md": "user-context", "unowned.md": "preexisting-unowned", "custom/keep.txt": "sentinel"}
        v1_files, v1_man = self._apply_bfs_transition(init_files, {}, 1, "non_interactive")
        mutations = (
            ("noop", {}),
            ("edit_owned", {"AGENTS.md": "user-edit-agents"}),
            ("edit_protected", {"CONTEXT.md": "user-edit-context"}),
            ("edit_exception", {"adr/adr-template.md": "user-edit-template"}),
            ("add_custom", {"custom/extra.txt": "extra-data"}),
        )
        queue = deque([(1, v1_files, v1_man)])
        visited = set()
        transitions_checked = 0
        while queue:
            step, cur_files, cur_man = queue.popleft()
            sig = (step, tuple(sorted(cur_files.items())), tuple(sorted(cur_man.items())))
            if sig in visited or step >= 3:
                continue
            visited.add(sig)
            transitions_checked += self._expand_bfs_node(step, cur_files, cur_man, mutations, queue)
        self.assertGreaterEqual(transitions_checked, 40)

    def test_contract_postconditions_reject_violations(self):
        with tempfile.TemporaryDirectory() as tmp:
            dst = Path(tmp)
            _put(dst, "AGENTS.md", "user-modified")
            _put(dst, "CONTEXT.md", "protected-v1")
            _put(dst, "keep.txt", "do-not-delete")
            files = {"AGENTS.md": (dst / "AGENTS.md", "AGENTS.md"),
                     "CONTEXT.md": (dst / "CONTEXT.md", "CONTEXT.md")}
            man = {"AGENTS.md": "0" * 64}
            snap = state.snapshot_sync_contracts(
                dst, files, man, engine.is_protected,
                engine.DEFAULT_PROTECTED, engine.PROTECTED_EXCEPTIONS, True,
            )
            (dst / "keep.txt").unlink()
            with self.assertRaisesRegex(ValueError, "Sync contract violation: pre-existing file deleted"):
                state.verify_sync_contracts(snap, dst, man)
            _put(dst, "keep.txt", "do-not-delete")
            _put(dst, "CONTEXT.md", "clobbered")
            with self.assertRaisesRegex(ValueError, "Sync contract violation: protected file modified"):
                state.verify_sync_contracts(snap, dst, man)
            _put(dst, "CONTEXT.md", "protected-v1")
            _put(dst, "AGENTS.md", "overwritten")
            with self.assertRaisesRegex(ValueError, "Sync contract violation: unowned/modified file overwritten"):
                state.verify_sync_contracts(snap, dst, man)
            _put(dst, "AGENTS.md", "user-modified")
            bad_man = {"AGENTS.md": engine.sha256_file(dst / "AGENTS.md")}
            with self.assertRaisesRegex(ValueError, "Sync contract violation: manifest silently adopted"):
                state.verify_sync_contracts(snap, dst, bad_man)


class TestProductionLifecyclePredicates(unittest.TestCase):
    def test_doc_lists_all_six_states(self):
        doc = (ROOT / ".agents/docs/production-lifecycle.md").read_text(encoding="utf-8")
        for label in ("DEV_COMPLETE", "RELEASE_READY", "PRODUCTION_VERIFIED",
                      "BLOCKED", "FAILED", "ROLLED_BACK"):
            self.assertIn(f"`{label}`", doc)

    def test_exhaustive_gate_predicates(self):
        combos = list(itertools.product(
            (False, True),
            ("passed", "failed", "missing", "skipped"),
            (0, 1),
            (0, 1),
            (False, True),
            ("not_run", "passed", "failed", "missing", "skipped"),
            (False, True),
        ))
        self.assertEqual(len(combos), 640)
        for dev, checks, crit, high, auth, post, recov in combos:
            outcome = evaluate_lifecycle_state(dev, checks, crit, high, auth, post, recov)
            if not dev or checks != "passed" or crit > 0 or high > 0:
                self.assertNotIn(outcome, ("RELEASE_READY", "PRODUCTION_VERIFIED", "ROLLED_BACK"))
                self.assertEqual(outcome, "BLOCKED")
            if not auth:
                self.assertNotEqual(outcome, "PRODUCTION_VERIFIED")
            if post != "passed":
                self.assertNotEqual(outcome, "PRODUCTION_VERIFIED")
            if outcome == "ROLLED_BACK":
                self.assertTrue(dev and checks == "passed" and crit == 0 and high == 0
                                and auth and post == "failed" and recov)
            if dev and checks == "passed" and crit == 0 and high == 0 and auth and post == "failed":
                self.assertEqual(outcome, "ROLLED_BACK" if recov else "FAILED")


class TestSeededPropertyFuzzing(unittest.TestCase):
    CANDIDATES = (
        "AGENTS.md",
        "GEMINI.md",
        ".agents/rules/r1.md",
        "CONTEXT.md",
        "adr/0001-local.md",
        "adr/adr-template.md",
        "docs/architecture/MODEL_AND_TOOLCALL_CONTRACT.md",
        "docs/architecture/custom.md",
        "src/app.py",
        ".env",
        "notes/custom.md",
    )

    def _seed_workspace(self, rng: random.Random, dst: Path) -> dict[str, str]:
        manifest = {}
        for rel in self.CANDIDATES:
            if rng.random() >= 0.65:
                continue
            path = _put(dst, rel, f"init-{rel}-{rng.randint(1, 999)}")
            if engine.is_protected(rel, engine.DEFAULT_PROTECTED, engine.PROTECTED_EXCEPTIONS):
                continue
            roll = rng.random()
            if roll < 0.4:
                manifest[rel] = engine.sha256_file(path)
            elif roll < 0.7:
                manifest[rel] = f"{rng.getrandbits(256):064x}"
        return manifest

    def _assert_fuzz_post(self, dst, ship, pre_snap, post_snap, pre_man, manifest, non_interactive, choices):
        for rel, pre_hash in pre_snap.items():
            self.assertIn(rel, post_snap)
            if rel.endswith((".bak", ".upstream")):
                continue
            if engine.is_protected(rel, engine.DEFAULT_PROTECTED, engine.PROTECTED_EXCEPTIONS):
                self.assertEqual(post_snap[rel], pre_hash)
            elif non_interactive and rel in ship and pre_man.get(rel) != pre_hash:
                self.assertEqual(post_snap[rel], pre_hash)
                self.assertEqual(manifest.get(rel), pre_man.get(rel))
            elif choices.get(rel) in ("keep", "diff"):
                self.assertEqual(post_snap[rel], pre_hash)
                self.assertEqual(manifest.get(rel), pre_man.get(rel))
            elif choices.get(rel) == "overwrite":
                self.assertEqual(engine.sha256_file(dst / (rel + ".bak")), pre_hash)
                self.assertEqual(manifest[rel], post_snap[rel])

    def _run_fuzz_round(self, rng: random.Random, src: Path, dst: Path,
                        manifest: dict[str, str], round_idx: int) -> None:
        ship = [r for r in self.CANDIDATES if r != "notes/custom.md" and rng.random() < 0.85]
        for rel in ship:
            _put(src, rel, f"upstream-{rel}-r{round_idx}-{rng.randint(1, 50)}")
        for rel in self.CANDIDATES:
            if (dst / rel).is_file() and rng.random() < 0.25:
                _put(dst, rel, f"user-edit-{rel}-r{round_idx}-{rng.randint(1, 50)}")
        pre_snap, pre_man = _snapshot_tree(dst), dict(manifest)
        non_interactive = rng.random() < 0.5
        choices = {}

        def fake_ask(rel, reason, ni):
            pick = "keep" if ni else rng.choice(("keep", "overwrite", "diff"))
            choices[rel] = pick
            return pick

        with patch.object(engine, "ask_overwrite", side_effect=fake_ask):
            engine.sync_tree(src, dst, manifest, engine.DEFAULT_PROTECTED,
                             engine.PROTECTED_EXCEPTIONS, non_interactive, ship=ship)
        self._assert_fuzz_post(dst, ship, pre_snap, _snapshot_tree(dst), pre_man, manifest, non_interactive, choices)

    def _run_fuzz_workspace(self, rng: random.Random) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            src, dst = Path(tmp) / "src", Path(tmp) / "dst"
            src.mkdir()
            dst.mkdir()
            manifest = self._seed_workspace(rng, dst)
            for round_idx in range(3):
                self._run_fuzz_round(rng, src, dst, manifest, round_idx)

    def test_seeded_40_workspaces_3_updates(self):
        rng = random.Random(20261229)
        for _ in range(40):
            self._run_fuzz_workspace(rng)


class TestInstallerDifferentialParity(unittest.TestCase):
    def setUp(self):
        self.sh_path = ROOT / "install.sh"
        self.ps_path = ROOT / "install.ps1"
        self.sh_text = self.sh_path.read_text(encoding="utf-8")
        self.ps_text = self.ps_path.read_text(encoding="utf-8")

    def test_thin_installers_delegate_without_duplication(self):
        self.assertLess(len(self.sh_text.splitlines()), 120)
        self.assertLess(len(self.ps_text.splitlines()), 120)
        self.assertFalse(self.ps_path.read_bytes().startswith(b"\xef\xbb\xbf"))
        for marker in ("IGNORE_FULL_BLOCK", "$ignoreFull", "IGNORE_HYBRID_BLOCK",
                       "$ignoreHybrid", "UPGRADE_NOTICE.md", "How to Get Updates"):
            self.assertNotIn(marker, self.sh_text)
            self.assertNotIn(marker, self.ps_text)
        expected_modes = {"team", "local", "stealth", "hybrid"}
        sh_modes = set(re.findall(r'\b(team|local|stealth|hybrid)\)', self.sh_text))
        ps_validate = re.search(r'ValidateSet\(([^)]+)\)', self.ps_text)
        self.assertIsNotNone(ps_validate)
        ps_modes = {m for m in re.findall(r'"([^"]*)"', ps_validate.group(1)) if m}
        self.assertEqual(sh_modes, expected_modes)
        self.assertEqual(ps_modes, expected_modes)
        self.assertEqual(set(state.GIT_MODES), expected_modes)

    def _assert_git_mode_case(self, mode: str, has_git: bool, expected_rel: str, expected_block: str):
        with tempfile.TemporaryDirectory() as tmp:
            dst = Path(tmp)
            if has_git:
                (dst / ".git").mkdir()
            rel = state.configure_git_tracking(dst, mode)
            self.assertEqual(rel, expected_rel)
            first = (dst / rel).read_text(encoding="utf-8")
            self.assertIn(expected_block, first)
            state.configure_git_tracking(dst, mode)
            self.assertEqual((dst / rel).read_text(encoding="utf-8"), first)
            self.assertTrue(state.ensure_upgrade_notice(dst))
            notice = (dst / "UPGRADE_NOTICE.md").read_text(encoding="utf-8")
            self.assertIn("Universal Agents Workflow", notice)
            (dst / "UPGRADE_NOTICE.md").write_text("custom notice\n", encoding="utf-8")
            self.assertFalse(state.ensure_upgrade_notice(dst))
            self.assertEqual((dst / "UPGRADE_NOTICE.md").read_text(encoding="utf-8"), "custom notice\n")

    def test_centralized_git_tracking_and_upgrade_notice(self):
        cases = (
            ("team", False, ".gitignore", state.IGNORE_TEAM_BLOCK),
            ("local", False, ".gitignore", state.IGNORE_FULL_BLOCK),
            ("hybrid", False, ".gitignore", state.IGNORE_HYBRID_BLOCK),
            ("stealth", True, ".git/info/exclude", state.IGNORE_FULL_BLOCK),
            ("stealth", False, ".gitignore", state.IGNORE_FULL_BLOCK),
        )
        for mode, has_git, rel, block in cases:
            self._assert_git_mode_case(mode, has_git, rel, block)
        table = re.search(r'\| Protected \| Description \|\r?\n\|---\|---\|\r?\n((?:\|.*\r?\n)+)',
                          state.UPGRADE_NOTICE_CONTENT)
        self.assertIsNotNone(table)
        for line in table.group(1).splitlines():
            for rel in re.findall(r'`([^`]+)`', line.split("|")[1]):
                self.assertIn(rel, engine.DEFAULT_PROTECTED, f"{rel} missing from DEFAULT_PROTECTED")


class TestDoctorAndSecretRedaction(unittest.TestCase):
    def _run_doctor(self, target: Path, as_json: bool = True) -> subprocess.CompletedProcess:
        cmd = [sys.executable, str(ENGINE_PATH), "--doctor", "--target", str(target)]
        if as_json:
            cmd.append("--json")
        return subprocess.run(cmd, capture_output=True, text=True, timeout=30)

    def _seed_installed(self, tmp: Path) -> tuple[Path, Path]:
        src, dst = tmp / "src", tmp / "dst"
        src.mkdir()
        dst.mkdir()
        _put(src, "AGENTS.md", "framework agents")
        _put(src, "GEMINI.md", "framework gemini")
        _put(src, "CONTEXT.md", "framework context")
        _put(src, "version.json", '{"version":"2.5.0"}')
        res = engine.cmd_sync(dst, src, "2.5.0", non_interactive=True, git_mode="hybrid")
        self.assertEqual(res, 0)
        return src, dst

    def test_doctor_clean_and_drifted_workspace(self):
        with tempfile.TemporaryDirectory() as tmp:
            _, dst = self._seed_installed(Path(tmp))
            clean = self._run_doctor(dst, as_json=True)
            self.assertEqual(clean.returncode, 0, clean.stderr)
            report = json.loads(clean.stdout)
            self.assertTrue(report["healthy"])
            self.assertEqual(report["schemaVersion"], 2)
            self.assertEqual(report["version"], "2.5.0")
            self.assertEqual(report["gitMode"], "hybrid")
            self.assertGreaterEqual(report["manifestCount"], 2)
            self.assertEqual(report["drift"]["modifiedOwned"], [])
            self.assertEqual(report["drift"]["missingOwned"], [])
            self.assertEqual(report["drift"]["conflictSidecars"], [])
            self.assertIn("CONTEXT.md", report["drift"]["protectedPresent"])
            self.assertTrue(report["tooling"]["python"])
            _put(dst, "AGENTS.md", "locally edited agents")
            (dst / "GEMINI.md").unlink()
            _put(dst, "AGENTS.md.upstream", "upstream copy")
            drifted = self._run_doctor(dst, as_json=True)
            self.assertEqual(drifted.returncode, 0, drifted.stderr)
            d_rep = json.loads(drifted.stdout)
            self.assertTrue(d_rep["healthy"])
            self.assertIn("AGENTS.md", d_rep["drift"]["modifiedOwned"])
            self.assertIn("GEMINI.md", d_rep["drift"]["missingOwned"])
            self.assertIn("AGENTS.md.upstream", d_rep["drift"]["conflictSidecars"])

    def test_doctor_corrupt_metadata_exits_one(self):
        with tempfile.TemporaryDirectory() as tmp:
            dst = Path(tmp) / "dst"
            _put(dst, ".agents/workflow-source.json", "{corrupt-json")
            res = self._run_doctor(dst, as_json=True)
            self.assertEqual(res.returncode, 1)
            report = json.loads(res.stdout)
            self.assertFalse(report["healthy"])
            self.assertTrue(report["error"])

    def _assert_no_secrets_leaked(self, dst: Path, secrets: list[str], as_json: bool) -> None:
        res = self._run_doctor(dst, as_json=as_json)
        self.assertEqual(res.returncode, 0, res.stderr)
        combined = res.stdout + res.stderr
        for secret in secrets:
            self.assertNotIn(secret, combined, f"Leaked secret {secret}")
        if as_json:
            report = json.loads(res.stdout)
            self.assertIn("[REDACTED]", report["sourceRepo"])
            self.assertIn("[REDACTED]", report["sourcePath"])

    def test_doctor_secret_redaction(self):
        secrets = [
            "sk-live-1234567890abcdef1234",
            "supersecret",
            "AKIA1234567890ABCDEF",
            "ghp_1234567890abcdefghij123456",
            "PEM_SECRET_BODY_XYZ",
            "KEY_SECRET_BODY_XYZ",
            "myrawpassword99",
        ]
        with tempfile.TemporaryDirectory() as tmp:
            _, dst = self._seed_installed(Path(tmp))
            _put(dst, ".env", f"API_KEY={secrets[0]}\nAWS={secrets[2]}\nGH={secrets[3]}\n")
            _put(dst, "cert.pem", f"-----BEGIN PRIVATE KEY-----\n{secrets[4]}\n")
            _put(dst, "server.key", secrets[5])
            ws_path = dst / ".agents/workflow-source.json"
            ws_data = json.loads(ws_path.read_text(encoding="utf-8"))
            ws_data["sourceRepo"] = f"https://user:{secrets[1]}@example.com/repo.git"
            ws_data["sourcePath"] = f"/tmp/{secrets[2]}/password={secrets[6]}"
            ws_path.write_text(json.dumps(ws_data, indent=2), encoding="utf-8")
            self._assert_no_secrets_leaked(dst, secrets, True)
            self._assert_no_secrets_leaked(dst, secrets, False)


if __name__ == "__main__":
    unittest.main(verbosity=2)
