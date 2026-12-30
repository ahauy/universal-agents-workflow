"""Source contracts for the release protocol; no claim of executing deployment."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[3]
PROTOCOL = ROOT / '.agents/docs/production-lifecycle.md'
TEMPLATES = [ROOT / '.specify/templates' / name for name in
             ('operations-template.md', 'release-template.md')]
DEVOPS_DIR = ROOT / '.specify/templates/devops'
DEVOPS_TEMPLATES = [
    DEVOPS_DIR / name for name in (
        'github-actions-ci.yml', 'github-actions-deploy.yml', 'gitlab-ci.yml',
        'Dockerfile', '.dockerignore', 'docker-compose.yml', 'devops-checklist.md',
    )
]
DEVOPS_SKILL = ROOT / '.agents/skills/command-devops/SKILL.md'
DEVOPS_PROTOCOL = ROOT / '.agents/skills/command-devops/references/devops-protocol.md'


class ProductionLifecycleContracts(unittest.TestCase):
    def test_protocol_has_distinct_outcomes_and_routed_sections(self):
        text = PROTOCOL.read_text()
        for state in ('DEV_COMPLETE', 'RELEASE_READY', 'PRODUCTION_VERIFIED', 'BLOCKED',
                      'FAILED', 'ROLLED_BACK'):
            self.assertIn(state, text)
        headings = set(re.findall(r'(?m)^## (.+)$', text))
        for section in ('Preparation', 'Readiness', 'Deployment', 'Verification', 'Recovery'):
            self.assertTrue(any(section.lower() == h.lower() for h in headings), section)

    def test_templates_start_without_claimed_execution_success(self):
        for path in TEMPLATES:
            with self.subTest(path=path.name):
                text = path.read_text()
                self.assertNotRegex(text, r'(?m)^\s*- \[x\]')
                self.assertNotRegex(text, r'(?m)^Status:\s*PRODUCTION_VERIFIED\s*$')
                self.assertRegex(text, r'<[^>]+>', 'Unresolved real-product inputs need placeholders')
                self.assertNotRegex(text, r'(?i)(?:password|api_key|token)\s*=\s*[A-Za-z0-9]{12,}')

    def test_concrete_protocol_and_template_links_resolve(self):
        paths = [PROTOCOL, *TEMPLATES]
        for path in paths:
            text = re.sub(r'```.*?```', '', path.read_text(), flags=re.S)
            for href in re.findall(r'\[[^\]]*\]\(([^)]+)\)', text):
                target = href.split('#', 1)[0]
                if not target or '://' in target or re.search(r'[<>* ]', target):
                    continue
                with self.subTest(path=str(path), link=href):
                    self.assertTrue((path.parent / target).exists())

    def test_core_and_verification_expose_all_three_outcomes(self):
        for name in ('AGENTS.md', '.agents/skill-library/engineering/verification-before-completion/SKILL.md'):
            text = (ROOT / name).read_text()
            for state in ('DEV_COMPLETE', 'RELEASE_READY', 'PRODUCTION_VERIFIED'):
                with self.subTest(path=name, state=state):
                    self.assertIn(state, text)

    def test_devops_command_and_templates_exist_with_safe_defaults(self):
        self.assertTrue(DEVOPS_SKILL.is_file())
        self.assertTrue(DEVOPS_PROTOCOL.is_file())
        for path in DEVOPS_TEMPLATES:
            self.assertTrue(path.is_file(), str(path))
        skill = DEVOPS_SKILL.read_text()
        for alias in ('/devops', '/setup-devops', '/cicd'):
            self.assertIn(alias, skill)
        ci = (DEVOPS_DIR / 'github-actions-ci.yml').read_text()
        deploy = (DEVOPS_DIR / 'github-actions-deploy.yml').read_text()
        gitlab = (DEVOPS_DIR / 'gitlab-ci.yml').read_text()
        self.assertIn('pull_request:', ci)
        self.assertIn('contents: read', ci)
        self.assertIn('workflow_dispatch:', deploy)
        self.assertNotRegex(deploy, r'(?m)^\s*push:')
        self.assertIn('environment:', deploy)
        self.assertIn('needs: preflight', deploy)
        self.assertIn('needs: deploy', deploy)
        self.assertIn('when: manual', gitlab)
        self.assertNotRegex(gitlab, r'(?m)^\s*push:')
        for text in (ci, deploy, gitlab, (DEVOPS_DIR / 'Dockerfile').read_text()):
            self.assertIn('exit 1', text)
            self.assertNotRegex(text, r'(?i)(?:password|api_key|secret_key|token)\s*[:=]\s*[A-Za-z0-9]{12,}')

    def test_devops_skill_protocol_and_checklist_links_resolve(self):
        paths = [DEVOPS_SKILL, DEVOPS_PROTOCOL, DEVOPS_DIR / 'devops-checklist.md']
        for path in paths:
            text = re.sub(r'```.*?```', '', path.read_text(), flags=re.S)
            for href in re.findall(r'\[[^\]]*\]\(([^)]+)\)', text):
                target = href.split('#', 1)[0]
                if not target or '://' in target or re.search(r'[<>* ]', target):
                    continue
                with self.subTest(path=str(path), link=href):
                    self.assertTrue((path.parent / target).exists())


if __name__ == '__main__':
    unittest.main()
