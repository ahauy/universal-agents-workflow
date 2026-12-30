"""Source cleanup and bundled tooling smoke tests (no application/network needed)."""
import json
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[3]
DOCS_SKILL = Path('.agents/skill-library/engineering/technical-documentation')
ARCHIFY = Path('.agents/skill-library/engineering/archify')


class DistributionCleanupTests(unittest.TestCase):
    def test_text_guide_has_no_capture_tooling_or_image_template(self):
        self.assertTrue((ROOT / DOCS_SKILL / 'SKILL.md').is_file())
        template = ROOT / DOCS_SKILL / 'templates/user-guide-template.md'
        self.assertTrue(template.is_file())
        self.assertNotIn('![', template.read_text())
        self.assertFalse((ROOT / DOCS_SKILL / 'scripts').exists())
        for removed in (
            '.agents/skill-library/engineering/user-guide-with-screenshots',
            '.agents/skill-library/engineering/user-guide',
            '.agents/skills/engineering/command-user-guide',
            'optional-stack-skills',
            '.agents/catalog.json',
            'docs/architecture/LANGUAGE_PACK_SPEC.md',
            '.specify/workflows',
            '.specify/templates/checklist-template.md',
            '.specify/templates/constitution-template.md',
            '.agents/rules/common',
            '.opencode',
        ):
            self.assertFalse((ROOT / removed).exists(), removed)
        assets = ROOT / '.agents/skill-library/engineering/codebase-design/assets'
        for name in ('dependency-cruiser.config.cjs', '.importlinter.ini', 'depguard.yaml'):
            self.assertTrue((assets / name).is_file(), name)

    def test_removed_tools_are_not_distributed(self):
        self.assertFalse((ROOT / ARCHIFY).exists())
        self.assertFalse((ROOT / 'optional-stack-skills').exists())
        self.assertFalse((ROOT / '.agents/catalog.json').exists())
        self.assertFalse((ROOT / '.agents/scripts/sync-antigravity-global.sh').exists())

    def test_active_instructions_do_not_route_to_retired_capture_owner(self):
        for path in (ROOT / '.agents').rglob('*.md'):
            if '.cache' in path.parts:
                continue
            with self.subTest(path=str(path.relative_to(ROOT))):
                self.assertNotIn('`user-guide-with-screenshots`', path.read_text())
                self.assertNotIn('user-guide-with-screenshots/SKILL.md', path.read_text())
                self.assertNotIn('100% Mandatory Real Screenshots', path.read_text())
                self.assertNotIn('If missing, mocked, or text-only:', path.read_text())

    def test_approved_transient_files_removed(self):
        for rel in ['.agents/handoffs/2026-11-25-fast-lane-default.md',
                    '.specify/metrics/active 2.json']:
            self.assertFalse((ROOT / rel).exists(), rel)
        ignored = subprocess.run(
            ['git', 'check-ignore', '-q', '.agents/.cache/session-context.json'],
            cwd=ROOT,
        )
        self.assertEqual(ignored.returncode, 0, '.agents/.cache must stay gitignored')


if __name__ == '__main__':
    unittest.main()
