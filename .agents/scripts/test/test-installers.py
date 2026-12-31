"""Offline installer regressions. Run with python3; pwsh cases need PowerShell."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[3]


class InstallerSafety(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.source, self.target, self.bin = [Path(self.tmp.name) / n for n in ("source", "target", "bin")]
        for p in (self.source / ".agents/scripts", self.target, self.bin):
            p.mkdir(parents=True)
        for name in ("install.sh", "install.ps1", ".agents/scripts/update-engine.py", ".agents/scripts/update-state.py", "version.json", "AGENTS.md"):
            shutil.copy2(ROOT / name, self.source / name)
        for name in ("dirname", "mkdir", "cp", "date", "grep", "sed", "head", "cat", "touch", "basename"):
            os.symlink(shutil.which(name), self.bin / name)
        self.env = {**os.environ, "PATH": str(self.bin)}
        self.saved = "user instructions\n"
        (self.target / "AGENTS.md").write_text(self.saved)

    def run_installer(self, powershell=False, update=False):
        if powershell:
            if not shutil.which("pwsh"):
                self.skipTest("pwsh is not installed")
            cmd = [shutil.which("pwsh"), "-NoProfile", "-File", str(self.source / "install.ps1"), "-Target", str(self.target), "-Mode", "team", "-Yes"]
            cmd += ["-Update"] if update else []
        else:
            cmd = ["/bin/bash", str(self.source / "install.sh"), "--target", str(self.target), "--mode", "team", "-y"]
            cmd += ["--update"] if update else []
        return subprocess.run(cmd, env=self.env, capture_output=True, text=True, timeout=30)

    def check_missing_python(self, powershell=False):
        result = self.run_installer(powershell)
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual((self.target / "AGENTS.md").read_text(), self.saved)
        self.assertFalse((self.target / ".agents").exists())

    def check_reinstall(self, powershell=False):
        os.symlink(sys.executable, self.bin / "python3")
        metadata = self.target / ".agents/workflow-source.json"
        metadata.parent.mkdir()
        metadata.write_text(json.dumps({"installedAt": "original-date", "manifest": {"custom": "a" * 64}}))
        (self.target / "CONTEXT.md").write_text("user domain terms\n")
        result = self.run_installer(powershell)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual((self.target / "AGENTS.md").read_text(), self.saved)
        self.assertEqual((self.target / "CONTEXT.md").read_text(), "user domain terms\n")
        data = json.loads(metadata.read_text(encoding="utf-8-sig"))
        self.assertEqual(data["manifest"]["custom"], "a" * 64)
        self.assertEqual(data["installedAt"], "original-date")
        self.assertEqual(data["version"], json.loads((ROOT / "version.json").read_text())["version"])

    def test_bash_fresh_install(self):
        (self.target / "AGENTS.md").unlink()
        os.symlink(sys.executable, self.bin / "python3")
        result = self.run_installer()
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual((self.target / "AGENTS.md").read_bytes(), (ROOT / "AGENTS.md").read_bytes())
        self.assertIn("Refresh status: partial", result.stdout)
        self.assertNotIn("derived refresh finished", result.stdout)
        self.assertNotIn("Source sync finished", result.stdout)
        self.assertNotIn("hoàn tất thành công", result.stdout)


    def test_download_distribution_does_not_ship_uaw_mcp(self):
        self.assertFalse((ROOT / "packages/mcp-server").exists())
        os.symlink(sys.executable, self.bin / "python3")
        for name in ("CONTEXT.md", ".agents/SKILLS.md", ".agents/skills/intake-classifier/SKILL.md", ".agents/skill-library/engineering/domain-baseline/SKILL.md"):
            source = self.source / name
            source.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / name, source)
        (self.target / "AGENTS.md").unlink()
        result = self.run_installer()
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        for name in ("CONTEXT.md", ".agents/SKILLS.md", ".agents/skills/intake-classifier/SKILL.md", ".agents/skill-library/engineering/domain-baseline/SKILL.md"):
            self.assertEqual((self.target / name).read_bytes(), (ROOT / name).read_bytes())
        self.assertFalse((self.target / "packages/mcp-server").exists())

    def test_bash_missing_engine(self):
        os.symlink(sys.executable, self.bin / "python3")
        (self.source / ".agents/scripts/update-engine.py").unlink()
        self.check_missing_python()

    def test_bash_preserves_existing_stack_pack(self):
        os.symlink(sys.executable, self.bin / "python3")
        (self.source / "optional-stack-skills").mkdir()
        pack = {"source_path": "optional-stack-skills/pack", "target_path": ".agents/custom-pack", "name": "Pack", "id": "pack", "detection_markers": ["marker"]}
        (self.source / "optional-stack-skills/catalog.json").write_text(json.dumps({"items": [pack]}))
        (self.source / pack["source_path"]).mkdir()
        (self.source / pack["source_path"] / "SKILL.md").write_text("upstream")
        dest = self.target / pack["target_path"]
        dest.mkdir(parents=True)
        (dest / "SKILL.md").write_text("user skill")
        (self.target / "marker").touch()
        result = self.run_installer()
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual((dest / "SKILL.md").read_text(), "user skill")

    def test_bash_rejects_symlink_ignore_before_copy(self):
        os.symlink(sys.executable, self.bin / "python3")
        outside = self.source / "outside-ignore"
        outside.write_text("outside")
        (self.target / ".gitignore").symlink_to(outside)
        result = self.run_installer()
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(outside.read_text(), "outside")
        self.assertFalse((self.target / ".agents").exists())

    def check_failed_update(self, powershell=False):
        os.symlink(sys.executable, self.bin / "python3")
        (self.source / ".agents/scripts/update-engine.py").write_text("raise SystemExit(7)\n")
        result = self.run_installer(powershell, update=True)
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual((self.target / "AGENTS.md").read_text(), self.saved)
        self.assertFalse((self.target / ".agents").exists())

    def test_bash_missing_python(self): self.check_missing_python()
    def test_bash_reinstall(self): self.check_reinstall()
    def test_bash_failed_update(self): self.check_failed_update()
    def test_powershell_missing_python(self): self.check_missing_python(True)
    def test_powershell_reinstall(self): self.check_reinstall(True)
    def test_powershell_failed_update(self): self.check_failed_update(True)


class FullSourceInstaller(unittest.TestCase):
    def test_bash_core_fresh_and_reinstall(self):
        if not shutil.which('node'):
            self.skipTest('Node.js required for full derived installer fixture')
        with tempfile.TemporaryDirectory(prefix='uaw-installer-core-') as name:
            target = Path(name)
            (target / 'go.mod').write_text('module example.com/local\n\ngo 1.23\n')
            (target / 'CONTEXT.md').write_text('custom domain\n')
            command = ['/bin/bash', str(ROOT / 'install.sh'), '--target', str(target),
                       '--mode', 'team', '--yes']
            for stage in ('fresh', 'reinstall'):
                with self.subTest(stage=stage):
                    if stage == 'reinstall':
                        (target / 'DESIGN.md').write_text('custom design\n')
                        foundation_doc = target / 'docs/foundation/01-product-foundation.md'
                        foundation_doc.parent.mkdir(parents=True, exist_ok=True)
                        foundation_doc.write_text('custom product foundation\n')
                    result = subprocess.run(command, capture_output=True, text=True, timeout=120)
                    self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                    data = json.loads((target / '.agents/workflow-source.json').read_text())
                    self.assertEqual(data['selectedPacks'], [])
                    self.assertEqual(data['lastSync']['files']['unavailable'], [])
                    self.assertEqual((target / 'CONTEXT.md').read_text(), 'custom domain\n')
                    self.assertTrue((target / '.agents/skills/command-resume/SKILL.md').is_file())
                    self.assertTrue((target / '.agents/skills/command-project-foundation/SKILL.md').is_file())
                    self.assertTrue((target / '.agents/skills/command-devops/SKILL.md').is_file())
                    self.assertTrue((target / '.agents/skills/command-devops/references/devops-protocol.md').is_file())
                    self.assertTrue((target / '.agents/skill-library/engineering/codebase-design/assets/depguard.yaml').is_file())
                    skills_index = (target / '.agents/SKILLS.md').read_text()
                    self.assertIn('command-resume', skills_index)
                    self.assertIn('command-project-foundation', skills_index)
                    self.assertIn('command-devops', skills_index)
                    self.assertTrue((target / '.claude/skills').is_dir())
                    self.assertTrue((target / '.claude/commands/resume.md').is_file())
                    self.assertTrue((target / '.claude/commands/project-foundation.md').is_file())
                    self.assertTrue((target / '.claude/commands/foundation.md').is_file())
                    self.assertTrue((target / '.claude/commands/devops.md').is_file())
                    self.assertTrue((target / '.claude/commands/setup-devops.md').is_file())
                    self.assertTrue((target / '.claude/commands/cicd.md').is_file())
                    self.assertTrue((target / '.claude/agents/code-reviewer.md').is_file())
                    self.assertFalse((target / '.agents/catalog.json').exists())
                    skills = (
                        {p.parent.name for p in (target / '.agents/skills').glob('*/SKILL.md')}
                        | {p.parent.name for p in (target / '.agents/skill-library').glob('*/*/SKILL.md')}
                    )
                    self.assertIn('command-resume', skills)
                    self.assertIn('command-project-foundation', skills)
                    self.assertIn('command-devops', skills)
                    self.assertIn('wait-what', skills)
                    self.assertFalse(any(name.startswith('speckit-') for name in skills))
                    self.assertFalse(skills.intersection({'route', 'frontend-design', 'ui-taste-pro',
                                                         'ponytail-audit', 'ponytail-help', 'ponytail-gain',
                                                         'setup-workspace', 'writing-for-agents', 'ponytail-debt',
                                                         'user-guide-with-screenshots'}))
                    self.assertIn('technical-documentation', skills)
                    self.assertIn('domain-baseline', skills)
                    for template in (
                        'operations-template.md',
                        'release-template.md',
                        'foundation/01-product-foundation-template.md',
                        'backlog/story-template.md',
                        'devops/github-actions-ci.yml',
                        'devops/github-actions-deploy.yml',
                        'devops/Dockerfile',
                        'devops/.dockerignore',
                        'devops/devops-checklist.md',
                    ):
                        self.assertTrue((target / '.specify/templates' / template).is_file())
                    self.assertFalse((target / 'docs/OPERATIONS.md').exists())
                    self.assertFalse((target / 'docs/releases').exists())
                    for non_coding in (
                        'website',
                        'docs/website-design',
                        '.github/workflows',
                        '.agents/scripts/test',
                        '.agents/evaluations',
                        '.agents/scripts/check-framework.mjs',
                        '.agents/scripts/eval-context.mjs',
                        '.agents/scripts/measure-skill-index.mjs',
                        '.agents/scripts/validate-agents.py',
                        '.agents/scripts/verify-fast.mjs',
                        'README.md',
                        'install.sh',
                        'install.ps1',
                        'version.json',
                    ):
                        self.assertFalse((target / non_coding).exists(), non_coding)
                    if stage == 'fresh':
                        self.assertFalse((target / 'docs/foundation').exists())
                        self.assertFalse((target / 'docs/backlog').exists())
                    else:
                        self.assertEqual((target / 'DESIGN.md').read_text(), 'custom design\n')
                        self.assertEqual(
                            (target / 'docs/foundation/01-product-foundation.md').read_text(),
                            'custom product foundation\n',
                        )

    def test_git_archive_zip_excludes_non_coding_files(self):
        if not shutil.which('git'):
            self.skipTest('git required for archive verification')
        attrs = ROOT / '.gitattributes'
        self.assertTrue(attrs.is_file(), '.gitattributes must exist for Download ZIP filtering')
        tracked = subprocess.run(
            ['git', 'ls-files'], cwd=ROOT, capture_output=True, text=True, check=True, timeout=15
        ).stdout.splitlines()
        with tempfile.TemporaryDirectory(prefix='uaw-archive-check-') as tmp:
            repo = Path(tmp)
            shutil.copy2(attrs, repo / '.gitattributes')
            for rel in tracked:
                if rel == '.gitattributes':
                    continue
                p = repo / rel
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text('x\n')
            subprocess.run(['git', 'init', '-q'], cwd=repo, check=True)
            subprocess.run(['git', 'config', 'user.email', 'test@example.com'], cwd=repo, check=True)
            subprocess.run(['git', 'config', 'user.name', 'Test'], cwd=repo, check=True)
            subprocess.run(['git', 'add', '-A'], cwd=repo, check=True)
            subprocess.run(['git', 'commit', '-qm', 'init'], cwd=repo, check=True)
            proc = subprocess.run(
                ['git', 'archive', '--format=tar', 'HEAD'],
                cwd=repo, capture_output=True, timeout=15,
            )
            self.assertEqual(proc.returncode, 0, proc.stderr.decode(errors='replace'))
            import io, tarfile
            with tarfile.open(fileobj=io.BytesIO(proc.stdout), mode='r:') as tf:
                names = set(tf.getnames())
        self.assertIn('AGENTS.md', names)
        self.assertIn('.agents/scripts/update-engine.py', names)
        self.assertIn('.github/copilot-instructions.md', names)
        self.assertIn('adr/adr-template.md', names)
        self.assertIn('docs/architecture/MODEL_AND_TOOLCALL_CONTRACT.md', names)
        forbidden_prefixes = (
            'website/',
            'docs/website-design/',
            '.github/workflows/',
            '.agents/scripts/test/',
            '.agents/evaluations/',
        )
        forbidden_exact = {
            'website',
            'docs/website-design',
            '.github/workflows',
            '.agents/scripts/test',
            '.agents/evaluations',
            '.agents/scripts/check-framework.mjs',
            '.agents/scripts/eval-context.mjs',
            '.agents/scripts/measure-skill-index.mjs',
            '.agents/scripts/validate-agents.py',
            '.agents/scripts/verify-fast.mjs',
            'install.sh',
            'install.ps1',
            'version.json',
            'README.md',
            '.gitattributes',
        }
        for name in names:
            self.assertNotIn(name.rstrip('/'), forbidden_exact, f'ZIP should omit {name}')
            self.assertFalse(name.startswith(forbidden_prefixes), f'ZIP should omit {name}')

    def test_bash_remote_sparse_clone_install_omits_website_and_dev_files(self):
        if not shutil.which('git'):
            self.skipTest('git required for remote sparse clone test')
        with tempfile.TemporaryDirectory(prefix='uaw-remote-install-') as tmp:
            root = Path(tmp)
            remote, target, runner = root / 'remote', root / 'target', root / 'runner'
            for p in (remote / '.agents/scripts', remote / 'website', remote / 'docs/website-design',
                      remote / '.agents/scripts/test', remote / '.agents/evaluations', target, runner):
                p.mkdir(parents=True)
            for name in ('.agents/scripts/update-engine.py', '.agents/scripts/update-state.py',
                         'version.json', 'AGENTS.md'):
                shutil.copy2(ROOT / name, remote / name)
            (remote / 'website/index.html').write_text('<h1>site</h1>\n')
            (remote / 'docs/website-design/DESIGN.md').write_text('design\n')
            (remote / '.agents/scripts/test/test-hooks.js').write_text('// test\n')
            (remote / '.agents/evaluations/context-eval-scenarios.json').write_text('{}\n')
            (remote / '.agents/scripts/verify-fast.mjs').write_text('// dev\n')
            subprocess.run(['git', 'init', '-q'], cwd=remote, check=True)
            subprocess.run(['git', 'config', 'user.email', 'test@example.com'], cwd=remote, check=True)
            subprocess.run(['git', 'config', 'user.name', 'Test'], cwd=remote, check=True)
            subprocess.run(['git', 'add', '-A'], cwd=remote, check=True)
            subprocess.run(['git', 'commit', '-qm', 'init'], cwd=remote, check=True)
            script = runner / 'install.sh'
            script.write_text(
                (ROOT / 'install.sh').read_text().replace(
                    'REPO_URL="https://github.com/ahauy/universal-agents-workflow.git"',
                    f'REPO_URL="{remote}"',
                )
            )
            res = subprocess.run(
                ['/bin/bash', str(script), '--target', str(target), '--mode', 'local', '-y'],
                capture_output=True, text=True, timeout=60,
            )
            self.assertEqual(res.returncode, 0, res.stdout + res.stderr)
            self.assertTrue((target / 'AGENTS.md').is_file())
            self.assertTrue((target / '.agents/scripts/update-engine.py').is_file())
            for omitted in (
                'website', 'docs/website-design', '.agents/scripts/test',
                '.agents/evaluations', '.agents/scripts/verify-fast.mjs', 'version.json',
            ):
                self.assertFalse((target / omitted).exists(), omitted)


if __name__ == "__main__":
    unittest.main(verbosity=2)
