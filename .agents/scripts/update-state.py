"""Validated local update state and explicit source-to-destination mappings."""
import fnmatch
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import tempfile


def relative(value):
    if not isinstance(value, str) or not value or '\\' in value or ':' in value or '\0' in value:
        raise ValueError('Expected a normalized relative path')
    path = PurePosixPath(value)
    if path.is_absolute() or any(p in ('', '.', '..') for p in value.split('/')):
        raise ValueError('Unsafe relative path: ' + value)
    return value


def contained(root, rel):
    relative(rel)
    path = root / rel
    if not path.resolve().is_relative_to(root.resolve()):
        raise ValueError('Path escapes root: ' + rel)
    # Even an in-root symlink is not evidence of ownership of its target.
    if any(p.is_symlink() for p in [path, *path.parents] if p != root and p.is_relative_to(root)):
        raise ValueError('Symlink mapping is not supported: ' + rel)
    return path


def excluded(rel):
    prefixes = (
        '.agents/handoffs/',
        '.agents/.cache/',
        '.agents/scripts/test/',
        '.agents/evaluations/',
        '.specify/features/',
        '.specify/metrics/',
    )
    exact = {
        '.agents/scripts/check-framework.mjs',
        '.agents/scripts/eval-context.mjs',
        '.agents/scripts/measure-skill-index.mjs',
        '.agents/scripts/validate-agents.py',
        '.agents/scripts/verify-fast.mjs',
    }
    names = {'workflow-source.json', 'harness-manifest.json', 'derived-state-index.json', 'derived-state-hooks.json'}
    return (rel.startswith(prefixes) or rel in exact or Path(rel).name in names
            or (rel.startswith('adr/') and rel != 'adr/adr-template.md'))


def load(target):
    path = contained(target, '.agents/workflow-source.json')
    if not path.exists():
        return {}
    try:
        data = json.loads(path.read_text(encoding='utf-8-sig'))
    except (ValueError, OSError) as exc:
        raise ValueError('Invalid workflow-source.json') from exc
    if not isinstance(data, dict) or data.get('schemaVersion', 2) != 2:
        raise ValueError('Unsupported workflow-source schema')
    for field in ('manifest', 'fileHashes'):
        hashes = data.get(field, {})
        if not isinstance(hashes, dict):
            raise ValueError('Invalid hash manifest')
        for key, value in hashes.items():
            if not isinstance(key, str) or not isinstance(value, str) or not re.fullmatch('[a-f0-9]{64}', value):
                raise ValueError('Invalid manifest hash')
            parts = key.split('=>')
            if len(parts) > 2: raise ValueError('Invalid mapping hash identity')
            for part in parts: relative(part)
            contained(target, parts[-1])
    protected = data.get('protectedPaths', [])
    if not isinstance(protected, list) or any(not isinstance(p, str) for p in protected):
        raise ValueError('Invalid protectedPaths')
    validate_packs(data.get('selectedPacks', []))
    for pack in data.get('selectedPacks', []): contained(target, pack['target_path'])
    return data


def save(target, data):
    path = contained(target, '.agents/workflow-source.json')
    path.parent.mkdir(parents=True, exist_ok=True)
    name = None
    try:
        with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=path.parent, delete=False) as stream:
            name = stream.name
            json.dump(data, stream, indent=2, ensure_ascii=False)
            stream.write('\n')
        os.replace(name, path)
    finally:
        if name and os.path.exists(name): os.unlink(name)


def validate_packs(packs):
    if not isinstance(packs, list): raise ValueError('Invalid selectedPacks')
    ids, destinations = set(), []
    for pack in packs:
        if not isinstance(pack, dict) or not isinstance(pack.get('id'), str) or not pack['id']:
            raise ValueError('Invalid pack record')
        src, dest = relative(pack.get('source_path')), relative(pack.get('target_path'))
        if pack['id'] in ids:
            raise ValueError('Colliding selected packs')
        ids.add(pack['id'])
        destinations.append(dest)
    return packs


def catalog(source):
    path = contained(source, 'optional-stack-skills/catalog.json')
    if not path.exists(): return []
    data = json.loads(path.read_text())
    if not isinstance(data, dict) or not isinstance(data.get('items'), list):
        raise ValueError('Invalid pack catalog')
    items = [p for p in data['items'] if p.get('target_type') != 'mcp']
    validate_packs(items)
    return items


def bundled_identity(pack, defaults):
    source, target = pack['source_path'], pack['target_path']
    return source == target and any(source == entry or source.startswith(entry + '/') for entry in defaults)


def selections(source, target, data, ship, defaults, detect=False, yes=False, prompt=None):
    packs = list(data.get('selectedPacks', []))
    available = catalog(source)
    if detect:
        matches = [p for p in available if detected(target, p.get('detection_markers', []))]
        if matches and (yes or prompt('Install detected packs [Y/n]? ').lower() not in ('n', 'no')):
            known = {p['id'] for p in packs}
            packs += [{k: p[k] for k in ('id', 'source_path', 'target_path')} for p in matches if p['id'] not in known and not p.get('already_in_core') and not p.get('included_in_core') and not bundled_identity(p, defaults)]
    for entry in ship or []:
        if entry in defaults: continue
        src, sep, dest = entry.partition('=')
        record = next((p for p in available if p['source_path'] == src and p['target_path'] == (dest if sep else src)), None)
        pack = {k: record[k] for k in ('id', 'source_path', 'target_path')} if record else {'id': 'explicit:' + entry, 'source_path': src, 'target_path': dest if sep else src}
        if not bundled_identity(pack, defaults) and pack not in packs: packs.append(pack)
    validate_packs(packs)
    entries = list(defaults if ship is None else [e for e in ship if e in defaults])
    entries += [p['source_path'] + '=' + p['target_path'] for p in packs]
    return packs, entries


def detected(target, markers):
    for marker in markers:
        if not isinstance(marker, str): raise ValueError('Invalid detection marker')
        name, sep, word = marker.partition(':')
        if not sep and name.endswith('/'):
            name = name[:-1]
        relative(name)
        path = contained(target, name)
        if sep and path.is_file() and word.strip().strip('\"\'') in path.read_text(errors='replace'): return True
        if not sep and path.exists(): return True
        if not sep and '*' in name:
            for root, dirs, files in os.walk(target, followlinks=False):
                dirs[:] = [d for d in dirs if d not in {'.git', '.agents', 'node_modules', 'DerivedData', '.build'} and not (Path(root) / d).is_symlink()]
                if any(fnmatch.fnmatch(entry, name) for entry in dirs + files if not (Path(root) / entry).is_symlink()):
                    return True
    return False


_SKIP_WALK_DIRS = {'.git', 'node_modules', '.venv', 'venv', '__pycache__', 'DerivedData', '.build'}
_REDACT_RULES = (
    (re.compile(r'://[^/\s:@]+:[^/\s@]+@'), '://[REDACTED]@'),
    (re.compile(r'AKIA[0-9A-Z]{16}'), '[REDACTED]'),
    (re.compile(r'sk-[A-Za-z0-9_-]{16,}'), '[REDACTED]'),
    (re.compile(r'gh[pousr]_[A-Za-z0-9]{20,}'), '[REDACTED]'),
    (re.compile(r'(?i)(token|secret|password|api[_-]?key)\s*[:=]\s*\S+'), r'\1=[REDACTED]'),
)
_DERIVED_ARTIFACTS = (
    '.agents/SKILLS.md',
    '.agents/harness-manifest.json',
    '.agents/derived-state-index.json',
    '.agents/derived-state-hooks.json',
)


def _sha256_file(path):
    digest = hashlib.sha256()
    with open(path, 'rb') as stream:
        for chunk in iter(lambda: stream.read(65536), b''):
            digest.update(chunk)
    return digest.hexdigest()


def _walk_regular_files(target_dir):
    found = set()
    for root, dirs, files in os.walk(target_dir, followlinks=False):
        dirs[:] = [d for d in dirs if d not in _SKIP_WALK_DIRS and not (Path(root) / d).is_symlink()]
        root_path = Path(root)
        regular = [root_path / f for f in files if not (root_path / f).is_symlink() and (root_path / f).is_file()]
        found.update(p.relative_to(target_dir).as_posix() for p in regular)
    return found


def _record_target_contract(dest_rel, src_rel, dest_abs, manifest, is_protected_fn,
                            protected, exceptions, non_interactive,
                            protected_hashes, locked_entries):
    pre_hash = _sha256_file(dest_abs)
    if is_protected_fn(dest_rel, protected, exceptions):
        protected_hashes[dest_rel] = pre_hash
        return
    if not non_interactive:
        return
    key = src_rel if src_rel == dest_rel else src_rel + '=>' + dest_rel
    if manifest.get(key) != pre_hash:
        locked_entries[dest_rel] = (key, pre_hash, key in manifest, manifest.get(key))


def snapshot_sync_contracts(target_dir, files, manifest, is_protected_fn,
                            protected, exceptions, non_interactive):
    existing = _walk_regular_files(target_dir)
    protected_hashes = {}
    locked_entries = {}
    sidecars = set()
    for dest_rel, (_, src_rel) in files.items():
        if not is_protected_fn(dest_rel, protected, exceptions):
            sidecars.update((dest_rel + '.bak', dest_rel + '.upstream'))
        dest_abs = target_dir / dest_rel
        if dest_abs.is_symlink() or not dest_abs.is_file():
            continue
        existing.add(dest_rel)
        _record_target_contract(dest_rel, src_rel, dest_abs, manifest, is_protected_fn,
                                protected, exceptions, non_interactive,
                                protected_hashes, locked_entries)
    for rel in sorted(existing):
        if rel in protected_hashes or rel in sidecars or len(protected_hashes) >= 500:
            continue
        abs_path = target_dir / rel
        if is_protected_fn(rel, protected, exceptions) and abs_path.stat().st_size <= 5_000_000:
            protected_hashes[rel] = _sha256_file(abs_path)
    return {
        'existing': sorted(existing),
        'protected_hashes': protected_hashes,
        'locked_entries': locked_entries,
    }


def verify_sync_contracts(snapshot, target_dir, manifest):
    for rel in snapshot['existing']:
        if not (target_dir / rel).exists():
            raise ValueError('Sync contract violation: pre-existing file deleted: ' + rel)
    for rel, expected in snapshot['protected_hashes'].items():
        path = target_dir / rel
        if not path.is_file() or _sha256_file(path) != expected:
            raise ValueError('Sync contract violation: protected file modified: ' + rel)
    for rel, (key, expected_hash, pre_present, pre_val) in snapshot['locked_entries'].items():
        path = target_dir / rel
        if not path.is_file() or _sha256_file(path) != expected_hash:
            raise ValueError('Sync contract violation: unowned/modified file overwritten in --yes mode: ' + rel)
        if (key in manifest) != pre_present or manifest.get(key) != pre_val:
            raise ValueError('Sync contract violation: manifest silently adopted unowned/modified file: ' + key)


def redact_text(text):
    result = text
    for pattern, repl in _REDACT_RULES:
        result = pattern.sub(repl, result)
    return result


def _redact_obj(value):
    if isinstance(value, str):
        return redact_text(value)
    if isinstance(value, list):
        return [_redact_obj(item) for item in value]
    if isinstance(value, dict):
        return {k: _redact_obj(v) for k, v in value.items()}
    return value


def _is_secret_path(rel):
    name = Path(rel).name
    return name == '.env' or name.startswith('.env.') or name.endswith(('.pem', '.key'))


def _merge_protected(ws_data, default_protected, protected_exceptions):
    protected = list(default_protected)
    exceptions = list(protected_exceptions)
    for entry in ws_data.get('protectedPaths', []):
        exc = entry[1:].strip() if entry.startswith('!') else None
        if exc and exc not in exceptions:
            exceptions.append(exc)
        elif not entry.startswith('!') and entry not in protected:
            protected.append(entry)
    return protected, exceptions


def _scan_owned_drift(target_dir, manifest):
    modified, missing = [], []
    for key, expected in sorted(manifest.items()):
        dest_rel = key.split('=>')[-1]
        if _is_secret_path(dest_rel):
            continue
        path = contained(target_dir, dest_rel)
        if not path.is_file():
            missing.append(dest_rel)
        elif _sha256_file(path) != expected:
            modified.append(dest_rel)
    return modified, missing


def _matches_glob_protected(rel, glob_patterns, exceptions):
    name = Path(rel).name
    if any(fnmatch.fnmatch(rel, exc) or rel == exc for exc in exceptions):
        return False
    return any(fnmatch.fnmatch(name, p) or fnmatch.fnmatch(rel, p) for p in glob_patterns)


def _scan_workspace_paths(target_dir, protected, exceptions):
    present = set()
    sidecars = []
    glob_patterns = []
    for pattern in protected:
        norm = pattern.replace('\\', '/')
        if '*' in norm or '?' in norm:
            glob_patterns.append(norm)
        elif (target_dir / norm.rstrip('/')).exists():
            present.add(norm)
    for rel in sorted(_walk_regular_files(target_dir)):
        if rel.endswith(('.bak', '.upstream')):
            sidecars.append(rel)
        if _matches_glob_protected(rel, glob_patterns, exceptions):
            present.add(rel)
    return sorted(present), sidecars


def diagnose_workspace(target_dir, default_protected, protected_exceptions):
    healthy, error, ws_data = True, None, {}
    try:
        ws_data = load(target_dir)
    except ValueError as exc:
        healthy, error = False, redact_text(str(exc))
    protected, exceptions = _merge_protected(ws_data, default_protected, protected_exceptions)
    manifest = ws_data.get('fileHashes', ws_data.get('manifest', {})) if healthy else {}
    modified, missing = _scan_owned_drift(target_dir, manifest) if healthy else ([], [])
    protected_present, sidecars = _scan_workspace_paths(target_dir, protected, exceptions)
    packs = [{'id': p['id'], 'target_path': p['target_path']} for p in ws_data.get('selectedPacks', [])]
    report = {
        'healthy': healthy,
        'error': error,
        'schemaVersion': ws_data.get('schemaVersion'),
        'version': ws_data.get('version'),
        'gitMode': ws_data.get('gitMode'),
        'sourceRepo': ws_data.get('sourceRepo'),
        'sourcePath': ws_data.get('sourcePath'),
        'selectedPacks': packs,
        'manifestCount': len(manifest),
        'drift': {
            'modifiedOwned': modified,
            'missingOwned': missing,
            'protectedPresent': protected_present,
            'conflictSidecars': sidecars,
        },
        'derivedState': {rel: (target_dir / rel).is_file() for rel in _DERIVED_ARTIFACTS},
        'tooling': {
            'python': bool(shutil.which('python3') or shutil.which('python')),
            'node': bool(shutil.which('node')),
            'git': bool(shutil.which('git')),
        },
    }
    return _redact_obj(report)


def format_doctor_report(report):
    drift = report['drift']
    lines = [
        'Universal Agents Workflow — Doctor',
        f"  Healthy:        {report['healthy']}",
        f"  Version:        {report['version'] or 'unknown'} (schema {report['schemaVersion']})",
        f"  Git mode:       {report['gitMode'] or 'unknown'}",
        f"  Selected packs: {len(report['selectedPacks'])}",
        f"  Manifest files: {report['manifestCount']}",
        f"  Drift:          {len(drift['modifiedOwned'])} modified, {len(drift['missingOwned'])} missing, {len(drift['conflictSidecars'])} sidecars",
    ]
    if report.get('error'):
        lines.append(f"  Error:          {report['error']}")
    return '\n'.join(lines)


GIT_MODES = ('team', 'local', 'stealth', 'hybrid')
IGNORE_MARKER = 'Universal Agents Workflow'
IGNORE_FULL_BLOCK = '\n'.join((
    '# --- Universal Agents Workflow (Local-Only Mode) ---',
    '.agents/',
    '.specify/',
    'adr/',
    'CONTEXT.md',
    'GEMINI.md',
    'CLAUDE.md',
    'AGENTS.md',
    '# Generated by .agents/scripts/install-hooks.js - regenerate, never commit',
    '.claude/settings.json',
))
IGNORE_HYBRID_BLOCK = '\n'.join((
    '# --- Universal Agents Workflow (Hybrid Mode: Private Engine) ---',
    '.agents/',
    'GEMINI.md',
    'CLAUDE.md',
    'AGENTS.md',
    '# Generated by .agents/scripts/install-hooks.js - regenerate, never commit',
    '.claude/settings.json',
))
IGNORE_TEAM_BLOCK = '\n'.join((
    '# --- Universal Agents Workflow (Team Mode: Temp Logs Only) ---',
    '.agents/scripts/hooks/*.log',
))
UPGRADE_NOTICE_CONTENT = """# How to Get Updates — Universal Agents Workflow

This project uses **Universal Agents Workflow** as its AI agent framework.

## Check & Apply Updates

- In your AI Editor: type `/update`
- CLI (macOS/Linux): `curl -fsSL https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.sh | bash -s -- --update`
- CLI (Windows PowerShell): `irm https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.ps1 | iex -ArgumentList "-Update"`
- Python engine directly:
  - `python3 .agents/scripts/update-engine.py --check`
  - `python3 .agents/scripts/update-engine.py --apply`

## What Is Protected During Updates?

Your project data is **NEVER overwritten**:

| Protected | Description |
|---|---|
| `CONTEXT.md` | Project ubiquitous language |
| `DESIGN.md` | Project design system & tokens |
| `PRODUCT_BACKLOG_ROADMAP.md` | Product backlog & roadmap |
| `CHANGELOG.md` | Project change history |
| `adr/` | Architecture Decision Records |
| `docs/foundation/` | Phase 0 project foundation & Gate 0 docs |
| `docs/backlog/` | Sharded product backlog & epics |
| `docs/features/` | Technical documentation |
| `docs/user-guides/` | End-user guides |
| `docs/architecture/` | Architecture diagrams & docs |
| `.specify/features/` | Feature specs, test plans, baseline |
| `src/` | Your source code |
| `.env`, `.env.*` | Environment variables & secrets |

User-added custom skills in `.agents/` are also **never deleted**.

## Release Notes

See: <https://github.com/ahauy/universal-agents-workflow/releases>
"""


def _append_ignore_block(target_dir, rel, block):
    path = contained(target_dir, rel)
    path.parent.mkdir(parents=True, exist_ok=True)
    existing = path.read_text(encoding='utf-8') if path.exists() else ''
    if IGNORE_MARKER in existing:
        return False
    prefix = '' if not existing else ('\n' if existing.endswith('\n') else '\n\n')
    path.write_text(existing + prefix + block + '\n', encoding='utf-8')
    return True


def configure_git_tracking(target_dir, git_mode):
    mode = (git_mode or 'local').strip().lower()
    if mode not in GIT_MODES:
        raise ValueError('Unsupported git mode: ' + mode)
    if mode == 'team':
        rel, block = '.gitignore', IGNORE_TEAM_BLOCK
    elif mode == 'hybrid':
        rel, block = '.gitignore', IGNORE_HYBRID_BLOCK
    elif mode == 'stealth' and (target_dir / '.git').is_dir():
        rel, block = '.git/info/exclude', IGNORE_FULL_BLOCK
    else:
        rel, block = '.gitignore', IGNORE_FULL_BLOCK
    _append_ignore_block(target_dir, rel, block)
    return rel


def ensure_upgrade_notice(target_dir):
    path = contained(target_dir, 'UPGRADE_NOTICE.md')
    if path.exists():
        return False
    path.write_text(UPGRADE_NOTICE_CONTENT, encoding='utf-8')
    return True
