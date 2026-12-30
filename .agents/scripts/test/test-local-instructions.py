"""Guard project-local onboarding and lane instructions, including shipped links."""
import json
from pathlib import Path
import re
import shutil
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[3]
SETUP = ROOT / '.agents/skills/command-skill-setup/SKILL.md'
WORKSPACE = ROOT / '.agents/skills/command-skill-setup/references/onboarding.md'
VERIFY = ROOT / '.agents/skill-library/engineering/verification-before-completion/SKILL.md'


class LocalInstructionsTests(unittest.TestCase):
    def test_onboarding_prepares_context_adr_and_git_mode_without_catalog(self):
        text = WORKSPACE.read_text()
        for required in ('CONTEXT.md', 'adr/', 'Team', 'Local-only', 'Stealth', 'Hybrid'):
            self.assertIn(required, text)
        self.assertNotIn('Copy ONLY', text)
        self.assertNotIn('~/.agents/', text)
        self.assertNotIn('Archify', text)
        self.assertNotIn('catalog.json', text)
        self.assertIn('references/onboarding.md', SETUP.read_text())

    def test_fast_verification_does_not_require_full_artifacts(self):
        text = VERIFY.read_text()
        fast = text.split('## Fast lane', 1)[1].split('## Full lane', 1)[0]
        self.assertIn('chat checkpoint', fast)
        self.assertIn('self-check', fast)
        self.assertIn('more than three', fast)
        self.assertIn('no feature folder', fast)
        full = text.split('## Full lane', 1)[1]
        self.assertIn('SIGNED-OFF', full)
        self.assertIn('plan.md', full)
        self.assertIn('docs/features/<slug>/README.md', full)
        self.assertNotIn('Before running any test suite', text)

    def test_instruction_relative_links_resolve_in_source(self):
        paths = [
            SETUP,
            WORKSPACE,
            VERIFY,
            ROOT / '.agents/docs/harness-compatibility.md',
            ROOT / '.agents/docs/pipeline-detail.md',
            ROOT / '.agents/docs/production-lifecycle.md',
            ROOT / '.agents/docs/smart-update-guide.md',
        ]
        for path in paths:
            self.assert_links(path)

    def test_codebase_design_boundary_linter_assets_resolve(self):
        skill = ROOT / '.agents/skill-library/engineering/codebase-design/SKILL.md'
        self.assert_links(skill)
        for name in ('dependency-cruiser.config.cjs', '.importlinter.ini', 'depguard.yaml'):
            self.assertTrue((skill.parent / 'assets' / name).is_file(), name)

    def assert_links(self, path):
        for href in re.findall(r'\[[^\]]*\]\(([^)]+)\)', path.read_text()):
            if '://' in href or href.startswith('#'):
                continue
            with self.subTest(path=str(path), link=href):
                self.assertTrue((path.parent / href.split('#', 1)[0]).exists())


if __name__ == '__main__':
    unittest.main()
