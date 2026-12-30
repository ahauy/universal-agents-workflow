"""Structural workflow regressions; semantic lane decisions are reviewed separately."""
from pathlib import Path
import json
import re
import unittest

ROOT = Path(__file__).resolve().parents[3]
LIBRARY = ROOT / ".agents/skill-library/engineering"
NATIVE = ("domain-baseline", "technical-planning")
LEGACY = ("specify", "plan", "tasks", "analyze", "clarify", "checklist", "implement", "converge", "constitution", "taskstoissues")
RETIRED = tuple('speckit-' + name for name in LEGACY) + (
    'ponytail-gain', 'ponytail-help', 'ponytail-audit', 'route', 'frontend-design', 'ui-taste-pro', 'setup-workspace',
    'writing-for-agents', 'ponytail-debt', 'user-guide-with-screenshots',
    'command-user-guide', 'git-workflow', 'docker-patterns', 'api-design', 'frontend-a11y',
    'e2e-testing', 'postgres-patterns', 'gap-analysis', 'improve-codebase-architecture',
    'wizard', 'retro',
    'liquid-glass-design', 'react-rules', 'frontend-patterns', 'prisma-patterns', 'nestjs-patterns',
    'elicitation-interview', 'domain-modeling', 'risk-contradiction-scanner', 'spec-writer',
    'spec-validator', 'handover', 'technical-spec', 'implementation-plan', 'task-breakdown',
    'technical-consistency-review', 'scaffold-architecture', 'design-taste-frontend',
    'design-taste-product', 'motion-design', 'ui-design-review', 'to-questionnaire',
    'setup-deep-modules', 'user-guide', 'setup-subagents')


class WorkflowStructure(unittest.TestCase):
    def test_native_skill_identity_and_inventory(self):
        for name in NATIVE:
            p = LIBRARY / name / "SKILL.md"
            self.assertTrue(p.is_file(), str(p))
            self.assertRegex(p.read_text(), rf"(?m)^name:\s*[\"']?{re.escape(name)}[\"']?\s*$")
        names = []
        skill_files = list((ROOT / ".agents/skills").glob("*/SKILL.md")) + list((ROOT / ".agents/skill-library").glob("*/*/SKILL.md"))
        for p in skill_files:
            match = re.search(r"(?m)^name:\s*[\"']?([^\"'\n]+?)[\"']?\s*$", p.read_text())
            self.assertIsNotNone(match, str(p))
            names.append(match.group(1))
        self.assertEqual(len(names), len(set(names)), "Duplicate discoverable skill identities")
        self.assertEqual(len(names), 26)
        self.assertIn('command-project-foundation', names)
        self.assertIn('command-devops', names)
        self.assertIn('command-resume', names)
        self.assertIn('wait-what', names)
        self.assertIn('technical-documentation', names)
        self.assertFalse(set(names).intersection(RETIRED))
        hot_count = len(list((ROOT / ".agents/skills").glob("*/SKILL.md")))
        cold_count = len(list((ROOT / ".agents/skill-library").glob("*/*/SKILL.md")))
        self.assertEqual(hot_count, 11)
        self.assertEqual(cold_count, 15)
        agents = sorted(p.name for p in (ROOT / ".agents/agents").glob("*.md"))
        self.assertEqual(agents, ["code-explorer.md", "code-reviewer.md", "slice-implementer.md"])
        self.assertFalse((ROOT / ".agents/agents/openai.yaml").exists())

    def test_planning_has_no_upstream_execution_dependency(self):
        forbidden = re.compile(r"\.specify/scripts/(?:powershell|bash|python)/|specify preset resolve|__SPECKIT_COMMAND_|command:\s*speckit\.")
        expected_templates = (
            ".specify/templates/foundation/01-product-foundation-template.md",
            ".specify/templates/foundation/02-domain-and-data-template.md",
            ".specify/templates/foundation/03-architecture-and-contracts-template.md",
            ".specify/templates/foundation/04-ux-and-screens-template.md",
            ".specify/templates/foundation/DESIGN-template.md",
            ".specify/templates/foundation/05-quality-and-gate0-template.md",
            ".specify/templates/backlog/README-template.md",
            ".specify/templates/backlog/platform-layer-template.md",
            ".specify/templates/backlog/epic-readme-template.md",
            ".specify/templates/backlog/story-template.md",
            ".specify/templates/devops/github-actions-ci.yml",
            ".specify/templates/devops/github-actions-deploy.yml",
            ".specify/templates/devops/gitlab-ci.yml",
            ".specify/templates/devops/Dockerfile",
            ".specify/templates/devops/.dockerignore",
            ".specify/templates/devops/docker-compose.yml",
            ".specify/templates/devops/devops-checklist.md",
        )
        for rel in expected_templates:
            self.assertTrue((ROOT / rel).is_file(), rel)
        files = [LIBRARY / name / "SKILL.md" for name in NATIVE]
        files += [p for name in LEGACY for p in (LIBRARY / f"speckit-{name}").rglob("*.md")]
        files += list((ROOT / ".specify/templates").rglob("*.md"))
        files += list((ROOT / ".specify/workflows").rglob("*.yml"))
        for p in files:
            if p.is_file():
                self.assertIsNone(forbidden.search(p.read_text()), str(p.relative_to(ROOT)))

    def test_retired_skills_have_no_source_or_catalog_activation(self):
        self.assertFalse((ROOT / '.agents/skills/engineering').exists())
        for name in RETIRED:
            self.assertFalse((ROOT / '.agents/skills' / name).exists(), name)
            for category in ('engineering', 'productivity'):
                self.assertFalse((LIBRARY.parent / category / name).exists(), name)
            self.assertFalse((ROOT / 'optional-stack-skills/frameworks' / name).exists(), name)
        self.assertFalse((ROOT / 'optional-stack-skills').exists())
        self.assertFalse((ROOT / '.agents/catalog.json').exists())
        for removed in ('.specify/workflows', '.agents/rules/common', '.agents/models',
                        '.agents/scripts/detect-models.mjs', 'docs/architecture/LANGUAGE_PACK_SPEC.md'):
            self.assertFalse((ROOT / removed).exists(), removed)


if __name__ == "__main__":
    unittest.main(verbosity=2)
