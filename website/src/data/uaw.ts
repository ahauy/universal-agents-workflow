export type Lang = 'en' | 'vi';

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}` || '/';
}

export const UAW_VERSION = 'v1.3.0';
export const REPO_URL = 'https://github.com/ahauy/universal-agents-workflow';

export const INSTALL_COMMANDS = {
  unix: {
    label: 'macOS / Linux / Git Bash',
    shortLabel: 'macOS / Linux',
    commentEn: '# Run in your target project root — syncs core, harnesses & hooks',
    commentVi: '# Chạy tại thư mục gốc dự án — đồng bộ lõi, harnesses & hooks',
    cmd: 'curl -fsSL https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.sh | bash',
    updateCmd:
      'curl -fsSL https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.sh | bash -s -- --update',
  },
  windows: {
    label: 'Windows PowerShell',
    shortLabel: 'PowerShell',
    commentEn: '# Run in PowerShell at your target project root',
    commentVi: '# Chạy trong PowerShell tại thư mục gốc dự án',
    cmd: 'irm https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.ps1 | iex',
    updateCmd:
      'irm https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.ps1 | iex -ArgumentList "-Update"',
  },
} as const;

export interface GitModeSpec {
  id: 'local' | 'stealth' | 'team' | 'hybrid';
  label: string;
  badgeEn: string;
  badgeVi: string;
  tone: 'success' | 'warning' | 'accent';
  summaryEn: string;
  summaryVi: string;
  targetEn: string;
  targetVi: string;
  ignoredTitleEn: string;
  ignoredTitleVi: string;
  ignoredPaths: string[];
  trackedTitleEn: string;
  trackedTitleVi: string;
  trackedPaths: string[];
}

export const GIT_MODES: GitModeSpec[] = [
  {
    id: 'local',
    label: 'Local-Only',
    badgeEn: 'SOLO SAFE',
    badgeVi: 'KHUYÊN DÙNG CÁ NHÂN',
    tone: 'success',
    summaryEn:
      'Appends AI workflow rules to .gitignore — use UAW privately on shared team repos with zero PR noise. Need zero .gitignore edits? Switch to Stealth.',
    summaryVi:
      'Ghi quy tắc ignore vào .gitignore — dùng UAW cá nhân trên repo nhóm mà không làm bẩn PR. Repo cấm sửa .gitignore? Chuyển sang Stealth.',
    targetEn: 'Writes ignore rules to .gitignore',
    targetVi: 'Ghi quy tắc ignore vào .gitignore',
    ignoredTitleEn: 'IGNORED (.gitignore)',
    ignoredTitleVi: 'BỎ QUA (.gitignore)',
    ignoredPaths: ['.agents/', '.specify/', 'CONTEXT.md', 'CLAUDE.md', 'GEMINI.md', '.cursor/rules/'],
    trackedTitleEn: 'TRACKED (CLEAN PR DIFF)',
    trackedTitleVi: 'THEO DÕI (PR DIFF SẠCH)',
    trackedPaths: ['src/', 'tests/', 'package.json', 'Zero AI prompts or engine files leaked'],
  },
  {
    id: 'stealth',
    label: 'Stealth',
    badgeEn: 'ZERO .GITIGNORE DIFF',
    badgeVi: 'KHÔNG CHẠM .GITIGNORE',
    tone: 'warning',
    summaryEn:
      'For enterprise repos that forbid editing shared .gitignore. Writes ignore entries locally to .git/info/exclude so git status stays spotless.',
    summaryVi:
      'Dành cho repo công ty cấm chỉnh sửa file .gitignore chung. Ghi quy tắc ẩn cục bộ vào .git/info/exclude để git status hoàn toàn sạch.',
    targetEn: 'Writes ignore rules to .git/info/exclude',
    targetVi: 'Ghi quy tắc ẩn cục bộ vào .git/info/exclude',
    ignoredTitleEn: 'HIDDEN (.git/info/exclude)',
    ignoredTitleVi: 'ẨN CỤC BỘ (.git/info/exclude)',
    ignoredPaths: ['AGENTS.md', '.agents/', '.specify/', 'CONTEXT.md', 'CLAUDE.md', '.cursor/'],
    trackedTitleEn: 'UNTOUCHED REPO FILES',
    trackedTitleVi: 'KHÔNG ẢNH HƯỞNG REPO',
    trackedPaths: ['.gitignore (untouched)', 'src/', 'CI configs', 'Zero trace in git diff'],
  },
  {
    id: 'team',
    label: 'Team',
    badgeEn: 'SHARED STANDARD',
    badgeVi: 'CHUẨN CHUNG CẢ TEAM',
    tone: 'accent',
    summaryEn:
      'Commits the full UAW workflow engine, foundation docs, ADRs, and multi-AI bridges so every engineer shares one source of truth.',
    summaryVi:
      'Theo dõi toàn bộ quy chuẩn UAW, hồ sơ gốc, ADR và cầu nối đa AI trên Git để cả đội ngũ vận hành cùng một tiêu chuẩn.',
    targetEn: 'Tracks framework & docs on Git (ignores transient cache)',
    targetVi: 'Theo dõi toàn bộ trên Git (chỉ ignore log/cache tạm)',
    ignoredTitleEn: 'IGNORED (CACHE ONLY)',
    ignoredTitleVi: 'CHỈ BỎ QUA CACHE TẠM',
    ignoredPaths: ['.agents/.cache/', '.specify/metrics/active.json', 'temp logs'],
    trackedTitleEn: 'TRACKED FOR WHOLE TEAM',
    trackedTitleVi: 'CHIA SẺ TOÀN ĐỘI NGŨ',
    trackedPaths: ['AGENTS.md', '.agents/', 'CONTEXT.md', 'adr/', 'docs/foundation/', 'docs/backlog/'],
  },
  {
    id: 'hybrid',
    label: 'Hybrid',
    badgeEn: 'DOCS SHARED · ENGINE LOCAL',
    badgeVi: 'CHIA SẺ DOCS · ẨN ENGINE',
    tone: 'accent',
    summaryEn:
      'Shares living product knowledge (CONTEXT.md, DESIGN.md, adr/, docs/, .specify/) on Git while keeping .agents/ and editor bridges local.',
    summaryVi:
      'Chia sẻ tài liệu sản phẩm sống (CONTEXT.md, DESIGN.md, adr/, docs/, .specify/) trên Git, đồng thời giữ kín engine .agents/ và cầu nối editor cục bộ.',
    targetEn: 'Tracks docs/specs on Git; ignores .agents/ bridges',
    targetVi: 'Theo dõi tài liệu trên Git; bỏ qua .agents/ & cầu nối AI',
    ignoredTitleEn: 'LOCAL-ONLY ENGINE',
    ignoredTitleVi: 'GIỮ CỤC BỘ ENGINE AI',
    ignoredPaths: ['.agents/', 'CLAUDE.md', 'GEMINI.md', '.cursor/rules/', '.windsurf/'],
    trackedTitleEn: 'SHARED LIVING DOCS',
    trackedTitleVi: 'TÀI LIỆU CHIA SẺ TEAM',
    trackedPaths: ['CONTEXT.md', 'DESIGN.md', 'adr/', 'docs/foundation/', 'docs/backlog/', '.specify/'],
  },
];

export const AI_EDITORS = [
  { name: 'Antigravity', bridge: 'Native .agents/' },
  { name: 'Claude Code', bridge: 'CLAUDE.md + .claude/' },
  { name: 'Codex CLI', bridge: 'Native .agents/skills/' },
  { name: 'Cursor IDE', bridge: '.cursor/rules/00-uaw.mdc' },
  { name: 'Windsurf', bridge: '.windsurf/rules/uaw.md' },
  { name: 'GitHub Copilot', bridge: '.github/copilot-instructions.md' },
  { name: 'Gemini CLI', bridge: 'GEMINI.md + .gemini/' },
  { name: 'OpenCode', bridge: 'Native AGENTS.md' },
];

export interface TriggerSpec {
  code: string;
  shortEn: string;
  shortVi: string;
  titleEn: string;
  titleVi: string;
  detailEn: string;
  detailVi: string;
  entryArtifact: string;
  contextPack: string;
  gateCheck: string;
}

export const TRIGGERS: TriggerSpec[] = [
  {
    code: 'T1',
    shortEn: 'Diff > 250 lines or > 8 files',
    shortVi: 'Diff dự kiến > 250 dòng hoặc chạm > 8 file',
    titleEn: 'Escalating to Full Lane: T1 Large Scope (> 250 LOC / > 8 files)',
    titleVi: 'Chuyển sang Full Lane: T1 Phạm vi lớn (> 250 dòng / > 8 file)',
    detailEn:
      'Large multi-file diffs degrade single-context accuracy. UAW switches to Full Lane, slices work into dependency-ordered vertical tasks, and enables Pass C (Lean / Anti-Overengineering) review.',
    detailVi:
      'Thay đổi lớn dễ làm loãng ngữ cảnh nếu chạy 1 phiên. UAW chuyển lên Full Lane, chia nhỏ theo lát cắt dọc và bật thêm Pass C (rà soát tối giản) tại Gate 3.',
    entryArtifact: '.specify/features/<slug>/plan.md\nVertical slice tasks.md',
    contextPack: 'context-pack.md (<= 150 lines)\nScoped files per slice',
    gateCheck: 'code-reviewer Pass A + B + C\nZero unresolved Critical bugs',
  },
  {
    code: 'T2',
    shortEn: 'Breaking DB schema or data-loss migration',
    shortVi: 'Thay đổi schema DB phá vỡ hoặc migration rủi ro mất dữ liệu',
    titleEn: 'Escalating to Full Lane: T2 Breaking DB Schema / Migration Risk',
    titleVi: 'Chuyển sang Full Lane: T2 Thay đổi Schema DB / Rủi ro Migration',
    detailEn:
      'Requires explicit domain-data modeling, migration rollback steps, and prisma-safety-guard hook enforcement before any schema edit executes.',
    detailVi:
      'Bắt buộc khóa đặc tả dữ liệu, kế hoạch rollback migration và bật khóa bảo vệ prisma-safety-guard trước khi sửa schema.',
    entryArtifact: 'docs/foundation/02-domain-and-data.md\n+ Feature Delta spec.md',
    contextPack: 'ERD delta + rollback plan\nLocked before Layer 1',
    gateCheck: 'Gate 2 Schema approval +\nRollback verification pass',
  },
  {
    code: 'T3',
    shortEn: 'Auth, permissions / RBAC, billing, or PII',
    shortVi: 'Chạm Auth, phân quyền/RBAC, thanh toán/Billing hoặc PII',
    titleEn: 'Escalating to Full Lane: T3 Auth / RBAC / Billing / PII',
    titleVi: 'Chuyển sang Full Lane: T3 Auth / RBAC / Thanh toán / PII',
    detailEn:
      'When a task touches authentication, authorization matrices, payments, or PII, UAW blocks premature code generation. It creates .specify/features/<slug>/, inherits Gate 0 foundation facts, and locks only the new delta at Gate 1 before technical planning.',
    detailVi:
      'Khi chạm xác thực, ma trận phân quyền, thanh toán hoặc dữ liệu PII, UAW chặn viết code sớm. Hệ thống tạo .specify/features/<slug>/, kế thừa Gate 0 và chốt phần Delta tại Gate 1 trước khi lập kế hoạch kỹ thuật.',
    entryArtifact: '.specify/features/<slug>/baseline.md\nStatus: SIGNED-OFF v1.0',
    contextPack: 'context-pack.md (<= 150 lines)\nPassed to slice-implementer',
    gateCheck: 'code-reviewer Pass A (Security)\nZero unresolved Critical bugs',
  },
  {
    code: 'T4',
    shortEn: 'New core domain entity, service, or public API',
    shortVi: 'Thêm thực thể domain cốt lõi, service mới hoặc public API contract',
    titleEn: 'Escalating to Full Lane: T4 New Core Entity / Public API Contract',
    titleVi: 'Chuyển sang Full Lane: T4 Thực thể cốt lõi / Public API mới',
    detailEn:
      'Introduces durable architectural boundaries. UAW updates CONTEXT.md ubiquitous language, locks contracts in spec.md at Gate 2, and enforces module seams via codebase-design.',
    detailVi:
      'Tạo ranh giới kiến trúc dài hạn. UAW cập nhật từ điển CONTEXT.md, chốt contract tại spec.md (Gate 2) và kiểm soát ranh giới module qua codebase-design.',
    entryArtifact: 'CONTEXT.md updated inline +\nGate 2 spec.md API DTOs',
    contextPack: 'DTO & error envelope contract\nSeam rules from codebase-design',
    gateCheck: 'Gate 2 Plan approved +\nGate 3 Pass B Spec Fidelity',
  },
  {
    code: 'T5',
    shortEn: 'Roadmap story marked blocked [!]',
    shortVi: 'Story trong backlog đang gắn cờ bị chặn [!]',
    titleEn: 'Escalating to Full Lane: T5 Blocked Story [!]',
    titleVi: 'Chuyển sang Full Lane: T5 Story bị chặn [!]',
    detailEn:
      'A blocked marker [!] indicates unresolved architectural dependencies or open BA questions. UAW resolves and records decisions as ASM-/ADR artifacts before coding.',
    detailVi:
      'Cờ [!] báo hiệu còn phụ thuộc kỹ thuật hoặc câu hỏi nghiệp vụ chưa chốt. UAW gỡ nút thắt và ghi nhận quyết định thành ASM-/ADR trước khi lập trình.',
    entryArtifact: 'docs/backlog/epics/.../US-*.md\nBlocker resolved & logged',
    contextPack: 'Unblocked story shard (~90 LOC)\nLinked ADR / ASM decisions',
    gateCheck: 'Gate 1 Blocker cleared +\nGate 3 Acceptance verified',
  },
  {
    code: 'T6',
    shortEn: 'User requests /full or audit-grade artifacts',
    shortVi: 'Người dùng chủ động gõ /full hoặc cần hồ sơ kiểm toán (audit-grade)',
    titleEn: 'Escalating to Full Lane: T6 Explicit /full or Audit-Grade Request',
    titleVi: 'Chuyển sang Full Lane: T6 Yêu cầu /full hoặc hồ sơ kiểm toán',
    detailEn:
      'Generates full IEEE 29148 traceable requirements, signed-off Gate 1 baseline, Gate 2 technical spec, dual-pass adversarial review logs, and Gate 4 feature documentation.',
    detailVi:
      'Sinh trọn bộ tài liệu truy vết theo chuẩn IEEE 29148, ký duyệt Gate 1, đặc tả Gate 2, biên bản phản biện đa chiều và tài liệu tính năng Gate 4.',
    entryArtifact: 'requirements.md + baseline.md\nOptional exports/ BRD/PRD',
    contextPack: 'Full RTM traceability IDs\nBR- / REQ- mapped to tests',
    gateCheck: 'Gate 1 → Gate 2 → Gate 3\n→ Gate 4 Feature README',
  },
  {
    code: 'T7',
    shortEn: 'Unresolved business rule, default, or AC',
    shortVi: 'Hành vi nghiệp vụ, luật tính toán, mặc định hoặc AC chưa xác nhận',
    titleEn: 'Escalating to Full Lane: T7 Unresolved Business Behavior',
    titleVi: 'Chuyển sang Full Lane: T7 Luật nghiệp vụ chưa được xác nhận',
    detailEn:
      'Enforces Non-Negotiable #4 (Zero Silent Assumptions). Stops immediately to interview the stakeholder via grilling and records confirmed acceptance criteria before writing code.',
    detailVi:
      'Thực thi nguyên tắc bất biến #4 (Không suy đoán ngầm). Dừng ngay để phỏng vấn làm rõ qua kỹ năng grilling và chốt AC có thể kiểm chứng trước khi code.',
    entryArtifact: 'grilling interview / Async Q&A\nConfirmed Given-When-Then AC',
    contextPack: 'Confirmed BR- rules only\nZero unverified ASM- defaults',
    gateCheck: 'Gate 1 SIGNED-OFF v1.0 +\nGate 3 Pass B Spec Fidelity',
  },
];

export interface HotSkill {
  cmd: string;
  aliases: string;
  purposeEn: string;
  purposeVi: string;
  category: 'setup' | 'lifecycle' | 'delivery' | 'meta';
}

export const HOT_SKILLS: HotSkill[] = [
  {
    cmd: '/command-skill-setup',
    aliases: '/setup, /skill-setup',
    purposeEn: 'Inspect repo stack, init CONTEXT.md + adr/, configure Git mode.',
    purposeVi: 'Quét manifest dự án, chuẩn bị CONTEXT.md + adr/ và cấu hình chế độ Git.',
    category: 'setup',
  },
  {
    cmd: '/command-project-foundation',
    aliases: '/foundation, /project-init',
    purposeEn: 'Run Phase 0 BA (wayfinder → grilling → baseline) to sign Gate 0.',
    purposeVi: 'Chạy Phase 0 BA lập docs/foundation/01..05 (+ DESIGN.md) và ký Gate 0.',
    category: 'lifecycle',
  },
  {
    cmd: '/command-generate-backlog',
    aliases: '/generate-backlog',
    purposeEn: 'Compile Gate 0 into Hybrid 2D Sharded Backlog (docs/backlog/).',
    purposeVi: 'Kế thừa Gate 0 để băm nhỏ thành Hybrid 2D Sharded Backlog (docs/backlog/).',
    category: 'lifecycle',
  },
  {
    cmd: '/command-continue-project',
    aliases: '/continue, /next',
    purposeEn: 'Unblock [!] items and build next platform layer or story shard.',
    purposeVi: 'Quét docs/backlog/, gỡ blocker [!] và triển khai layer/story tiếp theo.',
    category: 'lifecycle',
  },
  {
    cmd: '/command-devops',
    aliases: '/devops, /cicd',
    purposeEn: 'Generate confirmed CI/CD, Docker, IaC, observability configs (no auto-deploy).',
    purposeVi: 'Sinh/cập nhật CI/CD, container, IaC, observability đã xác nhận; không tự deploy.',
    category: 'delivery',
  },
  {
    cmd: '/command-resume',
    aliases: '/resume',
    purposeEn: '0-LLM instant recovery from 5 disk sources after quota/crash.',
    purposeVi: 'Khôi phục tức thì phiên bị ngắt do hết quota/crash từ 5 nguồn đĩa (0-LLM).',
    category: 'meta',
  },
  {
    cmd: '/command-git-push',
    aliases: '/push, /ship',
    purposeEn: 'Verify quality, split modular Conventional Commits, push safely.',
    purposeVi: 'Kiểm tra chất lượng, chia Modular Conventional Commits theo tầng và push an toàn.',
    category: 'delivery',
  },
  {
    cmd: '/command-update',
    aliases: '/update, /upgrade',
    purposeEn: 'Safe 3-Way Hash framework upgrade with Zero Deletion Policy.',
    purposeVi: 'Kiểm tra và nâng cấp framework an toàn bằng 3-Way Hash (không xóa dữ liệu dự án).',
    category: 'setup',
  },
  {
    cmd: 'intake-classifier',
    aliases: '/full',
    purposeEn: 'BA checkpoint & Fast/Full lane router (escalates on T1–T7).',
    purposeVi: 'Chạy BA checkpoint và định tuyến Fast (mặc định) hoặc Full khi chạm T1–T7.',
    category: 'lifecycle',
  },
  {
    cmd: 'ponytail',
    aliases: '/ponytail, /be-lazy',
    purposeEn: '7-rung simplicity ladder (YAGNI, stdlib first, minimal code).',
    purposeVi: 'Áp dụng chiếc thang tối giản 7 bậc chống over-engineering (lite | full | ultra).',
    category: 'meta',
  },
  {
    cmd: 'skills-index',
    aliases: 'next step?',
    purposeEn: 'Reads .agents/SKILLS.md and opens exactly one Cold skill.',
    purposeVi: 'Tra cứu .agents/SKILLS.md và định tuyến đúng 1 cold skill phù hợp nhất.',
    category: 'meta',
  },
];

export interface ColdSkillGroup {
  id: string;
  labelEn: string;
  labelVi: string;
  skills: string[];
  descEn: string;
  descVi: string;
}

export const COLD_SKILL_GROUPS: ColdSkillGroup[] = [
  {
    id: 'intake-ba',
    labelEn: 'INTAKE & BA (3)',
    labelVi: 'KHỞI TẠO & BA (3)',
    skills: ['domain-baseline', 'grilling', 'wayfinder'],
    descEn: '6-pillar interviews, async questionnaires, IEEE 29148 validation & Gate 1 handover.',
    descVi: 'Phỏng vấn cuốn chiếu 6 trụ cột, phiếu hỏi async, kiểm định IEEE 29148 và ký Gate 1.',
  },
  {
    id: 'planning-arch',
    labelEn: 'PLANNING & ARCH (3)',
    labelVi: 'KIẾN TRÚC & KẾ HOẠCH (3)',
    skills: ['technical-planning', 'codebase-design', 'prototype'],
    descEn: 'Gate 2 spec/plan/tasks, deep modules, polyglot boundary linters & throwaway spikes.',
    descVi: 'Đặc tả Gate 2 (spec/plan/tasks), module sâu, boundary linters đa ngôn ngữ và spike.',
  },
  {
    id: 'implementation',
    labelEn: 'IMPLEMENTATION (3)',
    labelVi: 'TRIỂN KHAI TDD (3)',
    skills: ['implementation-orchestrator', 'diagnosing-bugs', 'resolving-merge-conflicts'],
    descEn: 'Sliced vertical TDD orchestration, root-cause bug analysis & hunk-by-hunk conflict resolution.',
    descVi: 'Điều phối TDD theo lát cắt dọc, chẩn đoán root-cause và xử lý xung đột git từng hunk.',
  },
  {
    id: 'ui-review-docs',
    labelEn: 'UI, REVIEW & DOCS (3)',
    labelVi: 'UI, REVIEW & TÀI LIỆU (3)',
    skills: ['design-taste', 'technical-documentation', 'verification-before-completion'],
    descEn: 'Anti-slop UI & 3 Dials, feature READMEs, plain-language guides & lane completion gates.',
    descVi: 'Chuẩn UI chống AI-slop & 3 Dials, tài liệu tính năng Gate 4 và cổng xác nhận hoàn tất.',
  },
  {
    id: 'minimal-meta',
    labelEn: 'MINIMAL CODE & META (3)',
    labelVi: 'TỐI GIẢN & PHIÊN LÀM VIỆC (3)',
    skills: ['ponytail-review', 'handoff', 'wait-what'],
    descEn: 'Over-engineering diff audit, debt ledger harvesting, clean session compaction & clarity checks.',
    descVi: 'Rà soát độ phức tạp diff, thu hoạch nợ kỹ thuật ponytail, nén handoff phiên và giải thích rõ.',
  },
];

export const VERIFICATION_COMMANDS = [
  {
    cmd: 'node .agents/scripts/check-framework.mjs',
    noteEn: '# 7 static integrity checks',
    noteVi: '# 7 kiểm tra tĩnh toàn vẹn framework',
  },
  {
    cmd: 'node .agents/scripts/build-skill-index.mjs --check',
    noteEn: '# verify 11 hot + 15 cold index',
    noteVi: '# đối chiếu mục lục 11 hot + 15 cold',
  },
  {
    cmd: 'node .agents/scripts/eval-context.mjs --fail-on-trim',
    noteEn: '# 16 lanes, 18 routes, token budget (TRIM=0)',
    noteVi: '# kiểm định 16 làn, 18 định tuyến (TRIM=0)',
  },
  {
    cmd: 'node .agents/scripts/verify-fast.mjs --full',
    noteEn: '# parallel 17-suite Node/Python test run',
    noteVi: '# chạy song song 17 bộ test Node/Python',
  },
];
