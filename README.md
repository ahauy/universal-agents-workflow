# 🌐 Universal Agents Workflow (UAW)

[![Language Agnostic](https://img.shields.io/badge/Language-Polyglot-blue.svg)](#-ý-nghĩa-cốt-lõi--kiến-trúc-hai-mặt-phẳng)
[![Multi-AI Harness](https://img.shields.io/badge/AI_Harness-Antigravity%20%7C%20Claude%20%7C%20Codex%20%7C%20Cursor%20%7C%20Windsurf%20%7C%20Copilot%20%7C%20Gemini-success.svg)](#-tính-tương-thích-đa-nền-tảng-ai-multi-ai-universal-support)
[![Agent Skills Standard](https://img.shields.io/badge/Agent_Skills-agentskills.io-brightgreen.svg)](#-chuẩn-agent-skills-mở-agentskillsio--khôi-phục-phiên-resume)
[![BA Inception Gate 0](https://img.shields.io/badge/BA_Inception-Gate_0_%26_IEEE_29148-green.svg)](#-bộ-hồ-sơ-gốc-phase-0-gate-0--hybrid-2d-sharded-backlog)
[![Session Continuity](https://img.shields.io/badge/Session-Quota--Safe_%2Fresume-teal.svg)](#-chuẩn-agent-skills-mở-agentskillsio--khôi-phục-phiên-resume)
[![Deep Modules](https://img.shields.io/badge/Architecture-Ousterhout_Seams-orange.svg)](#-vòng-đời-phát-triển-hai-làn-fast--full--5-cổng-duyệt-gate-04)
[![Anti-AI-Slop](https://img.shields.io/badge/Design-Anti--AI--Slop-purple.svg)](#-bộ-hồ-sơ-gốc-phase-0-gate-0--hybrid-2d-sharded-backlog)
[![Anti-Overengineering](<https://img.shields.io/badge/Code-The_Ladder_(Anti--Overengineering)-blueviolet.svg>)](#-tối-giản-hóa-mã-nguồn--the-ladder-anti-overengineering)
[![Mechanical Guardrails](https://img.shields.io/badge/Hooks-Git_%26_Write_Guardrails-red.svg)](#-khóa-bảo-vệ-cơ-học-hooks--kiểm-định-tự-động)

> **Bộ khung quy trình Multi-Agent & Kỹ năng AI chuẩn mở (`agentskills.io`), trung lập ngôn ngữ lập trình, thiết kế cho phát triển phần mềm có kiểm soát từ hồ sơ gốc Phase 0 (Gate 0) đến production trên mọi AI Editor hiện đại (Antigravity IDE, Claude Code, Codex CLI, Cursor, Windsurf, GitHub Copilot, Gemini CLI, OpenCode).**

---

## 📑 Mục Lục

- [🎯 Ý Nghĩa Cốt Lõi & Kiến Trúc Hai Mặt Phẳng](#-ý-nghĩa-cốt-lõi--kiến-trúc-hai-mặt-phẳng)
- [🚀 Hướng Dẫn Bắt Đầu Nhanh (Quickstart)](#-hướng-dẫn-bắt-đầu-nhanh-quickstart)
- [🏛️ Bộ Hồ Sơ Gốc Phase 0 (Gate 0) & Hybrid 2D Sharded Backlog](#-bộ-hồ-sơ-gốc-phase-0-gate-0--hybrid-2d-sharded-backlog)
- [🧩 Chuẩn Agent Skills Mở (agentskills.io) & Khôi Phục Phiên (/resume)](#-chuẩn-agent-skills-mở-agentskillsio--khôi-phục-phiên-resume)
- [🔄 Vòng Đời Phát Triển Hai Làn (Fast / Full) & 5 Cổng Duyệt (Gate 0–4)](#-vòng-đời-phát-triển-hai-làn-fast--full--5-cổng-duyệt-gate-04)
- [🎯 2 Kịch Bản Vận Hành Thực Tế: Doanh Nghiệp (Brownfield) vs Dự Án Mới (Greenfield)](#-2-kịch-bản-vận-hành-thực-tế-doanh-nghiệp-brownfield-vs-dự-án-mới-greenfield)
- [🌐 Tính Tương Thích Đa Nền Tảng AI (Multi-AI Universal Support)](#-tính-tương-thích-đa-nền-tảng-ai-multi-ai-universal-support)
- [✂️ Tối Giản Hóa Mã Nguồn & The Ladder (Anti-Overengineering)](#-tối-giản-hóa-mã-nguồn--the-ladder-anti-overengineering)
- [⚡ Bảng Lệnh & Hệ Sinh Thái 26 Kỹ Năng (11 Hot / 15 Cold)](#-bảng-lệnh--hệ-sinh-thái-26-kỹ-năng-11-hot--15-cold)
- [🔒 Khóa Bảo Vệ Cơ Học (Hooks) & Kiểm Định Tự Động](#-khóa-bảo-vệ-cơ-học-hooks--kiểm-định-tự-động)
- [🔄 Cập Nhật Thông Minh (3-Way Hash & Zero Deletion Policy)](#-cập-nhật-thông-minh-3-way-hash--zero-deletion-policy)
- [📁 Cấu Trúc Thư Mục Chuẩn](#-cấu-trúc-thư-mục-chuẩn)
- [🤝 Đóng Góp & Giấy Phép](#-đóng-góp--giấy-phép)

---

## 🎯 Ý Nghĩa Cốt Lõi & Kiến Trúc Hai Mặt Phẳng

Khi lập trình với AI ở quy mô dự án thật, đội ngũ kỹ sư thường gặp 4 rủi ro cốt lõi:

1. **Ảo tưởng nghiệp vụ (Business Hallucination)**: AI tự đoán luật nghiệp vụ, mặc định phân quyền hoặc tự chế edge case khi yêu cầu chưa chốt.
2. **Kiến trúc chắp vá & AI Slop**: Sinh abstraction thừa, phá ranh giới module, giao diện màu mè không nhất quán, thiếu trạng thái lỗi/rỗng.
3. **Loãng ngữ cảnh & đứt phiên hết quota**: Dự án càng lớn AI càng quên kiến trúc gốc; phiên chat bị ngắt đột ngột khiến phiên sau làm lệch bước đang dở.
4. **Ô nhiễm Git Repository**: Đẩy nhầm prompt, cấu hình AI cá nhân hoặc tự ý chạy lệnh git nguy hiểm trên nhánh chung của team.

**Universal Agents Workflow (UAW)** giải quyết đồng bộ bằng **Kiến trúc Hai Mặt Phẳng (Two-Plane Architecture)**:

- **Control Plane (Quản trị Vòng đời & Cổng kiểm soát)**:
  - Khởi tạo hồ sơ gốc cấp dự án (**Gate 0**) trước khi chia nhỏ backlog.
  - Vận hành **2 làn tối ưu chi phí ngữ cảnh**: **Fast lane (`≤ 40k` tokens)** mặc định cho thay đổi rõ ràng, và **Full lane (`≤ 250k` tokens)** chỉ kích hoạt khi chạm trigger rủi ro `T1`–`T7` qua chuỗi **Gate 1 (Domain Baseline) → Gate 2 (Technical Spec/Plan/Tasks) → Sliced TDD → Gate 3 (4-Pass Adversarial Review A/B/C/D) → Gate 4 (Feature Docs) → Modular Git Push → Selected Release Lifecycle**.
- **Data Plane (Ngữ cảnh Sống & Truy xuất Theo Nhu Cầu)**:
  - Từ điển thuật ngữ chuẩn ([CONTEXT.md](CONTEXT.md)) và nhật ký quyết định kiến trúc bất biến ([adr/](adr/)).
  - Bộ hồ sơ nền tảng cấp dự án (`docs/foundation/01..05` + `DESIGN.md`) và **Hybrid 2D Sharded Backlog** (`docs/backlog/`).
  - **Mục lục kỹ năng 2 tầng Hot/Cold** (`11 hot / 15 cold`, tốn `< 600` startup tokens qua [.agents/SKILLS.md](.agents/SKILLS.md)) kết hợp **Auto-Checkpoint 0-LLM** (`/resume`) giúp nối tiếp phiên tức thì.

---

## 🚀 Hướng Dẫn Bắt Đầu Nhanh (Quickstart)

UAW phân phối thuần file-based qua `install.sh` và `install.ps1` — **không cần cài npm package, không cần chạy MCP server riêng**. Bộ cài đồng bộ lõi framework trung lập stack bằng động cơ 3-Way Hash, cấu hình chế độ Git, sinh adapter đa harness (`sync-harnesses.mjs`) và đăng ký hooks (`install-hooks.js`).

### Phương Án 1: Tích Hợp Vào Dự Án Đang Có (Brownfield)

Chạy 1 lệnh ngay tại thư mục gốc dự án:

- **macOS / Linux / Windows (Git Bash)**:
  ```bash
  curl -fsSL https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.sh | bash
  ```
- **Windows (PowerShell)**:
  ```powershell
  irm https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.ps1 | iex
  ```

> Có sẵn code nhưng thiếu CI/CD/DevOps? Chạy thêm `/command-devops` (`/devops`, `/setup-devops`, `/cicd`) để rà soát stack/đích đã xác nhận rồi sinh hoặc cập nhật CI, CD (thủ công/có bảo vệ), container, IaC, observability và checklist bảo mật. Lệnh chỉ ghi cấu hình, không tự deploy hay xóa cấu hình cũ.

Chọn **Chế độ Quản lý Git** phù hợp với môi trường làm việc:

| Chế độ Git | Khi nào dùng? | Tác động lên Git Repo |
| :--- | :--- | :--- |
| **🔒 Local-Only** _(Khuyên dùng cá nhân)_ | Dùng cá nhân trên repo chung, không muốn lộ file AI. | Thêm `.agents/`, `.specify/`, `CONTEXT.md`, rules vào `.gitignore`. |
| **🕶️ Stealth Mode** | Repo công ty cấm chỉnh sửa cả `.gitignore` chung. | Ghi quy tắc ignore cục bộ vào `.git/info/exclude`. |
| **🌐 Team Mode** | Cả đội ngũ cùng dùng chung quy chuẩn UAW. | Theo dõi toàn bộ trên Git (chỉ ignore log/cache tạm). |
| **⚖️ Hybrid Mode** | Chia sẻ tài liệu (`CONTEXT.md`, `DESIGN.md`, `adr/`, `docs/`, `.specify/`), giấu engine AI. | Giữ tài liệu trên Git; ignore `.agents/` và cầu nối harness. |

### Phương Án 2: Khởi Tạo Dự Án Mới Toanh (Greenfield)

```bash
mkdir my-new-project && cd my-new-project
git init && git branch -M main
curl -fsSL https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.sh | bash
```

Mở dự án trong AI Editor và đi đúng 5 bước chuẩn Greenfield (+ bước 6 tùy chọn khi cần DevOps):

1. `/skill-setup` (`/setup`) — đọc manifest, chuẩn bị `CONTEXT.md`, `adr/` và chế độ Git.
2. `/command-project-foundation` (`/project-foundation`, `/foundation`, `/project-init`) — chạy Phase 0 BA (`wayfinder` → `grilling` → `domain-baseline`) để dựng `docs/foundation/01..05` (+ `DESIGN.md` nếu có UI) và ký duyệt **Gate 0**.
3. `/command-generate-backlog` (`/generate-backlog`) — kế thừa Gate 0 để băm nhỏ thành `docs/backlog/` (`README.md`, `00-platform-layers/`, `epics/`).
4. `/command-continue-project` (`/continue`) — triển khai từng platform layer / User Story theo làn Fast hoặc Full (nếu hết quota giữa chừng, mở phiên mới gõ `/resume`).
5. `/command-git-push` (`/git-push`, `/push`) — chia Modular Commits theo tầng và push an toàn.
6. *(Tùy chọn)* `/command-devops` (`/devops`, `/setup-devops`, `/cicd`) — khi stack và môi trường đích đã chốt, sinh/cập nhật CI/CD, container, IaC, observability và checklist bảo mật; không tự deploy.

---

## 🏛️ Bộ Hồ Sơ Gốc Phase 0 (Gate 0) & Hybrid 2D Sharded Backlog

### 1. Bộ 5+1 Tài Liệu Nền Tảng Cấp Dự Án (`docs/foundation/` + `DESIGN.md`)

Thay vì viết tay 7–10 file BRD/PRD/SRS/HLD trùng lặp dễ lệch nhau khi dự án phát triển, UAW áp dụng nguyên tắc **Single Source of Truth (0% trùng lặp — đọc chọn lọc theo tác vụ)** ngay từ Phase 0:

| Tài liệu sinh ra ở dự án đích | Bao phủ chuẩn doanh nghiệp (BABOK / IEEE 29148 / SDD) | Template gốc đi kèm |
| :--- | :--- | :--- |
| `docs/foundation/01-product-foundation.md` | **Charter + BRD + PRD**: Bài toán, KPIs, Stakeholder Matrix, In-Scope vs Won't-Have, Personas, Core Journeys, Epic Map, `ASM-PROJ`/`RISK-PROJ`. | [01-product-foundation-template.md](.specify/templates/foundation/01-product-foundation-template.md) |
| `docs/foundation/02-domain-and-data.md` | **Domain Model + Data Dictionary + Privacy/Audit**: Global RBAC Matrix, Core ERD, State Machines, phân loại PII/Secret, Encryption/Log-masking, Retention, `BR-GLOBAL`. | [02-domain-and-data-template.md](.specify/templates/foundation/02-domain-and-data-template.md) |
| `docs/foundation/03-architecture-and-contracts.md` | **SAD/HLD + API Governance + 3rd-Party Integrations**: C4 Mermaid, Stack & Blueprint, chuẩn API/Error envelope, pagination/idempotency, tích hợp ngoài & fallback, SLA/NFR. | [03-architecture-and-contracts-template.md](.specify/templates/foundation/03-architecture-and-contracts-template.md) |
| `docs/foundation/04-ux-and-screens.md` + `DESIGN.md` *(khi có UI)* | **UX Spec + Design System**: Sitemap, Screen/Route Inventory, Wireflows, 4 UX States (`empty/loading/error/success`), WCAG AA, Design Tokens & 3 Dials chống AI-slop. | [04-ux-and-screens-template.md](.specify/templates/foundation/04-ux-and-screens-template.md) & [DESIGN-template.md](.specify/templates/foundation/DESIGN-template.md) |
| `docs/foundation/05-quality-and-gate0.md` | **Test Strategy + RTM + Gate 0 Sign-Off**: Chiến lược Unit/Integration/Contract/E2E, kiểm định chéo IEEE 29148, ma trận truy vết gốc & chốt `Gate 0 Status: SIGNED-OFF v1.0`. | [05-quality-and-gate0-template.md](.specify/templates/foundation/05-quality-and-gate0-template.md) |

- **Render bản đối ngoại khi cần ký duyệt**: Nếu khách hàng hoặc lãnh đạo cần file tách riêng, `/command-project-foundation` tự động xuất `docs/exports/BRD.md` và `docs/exports/PRD.md` (đóng dấu `DO NOT EDIT BY HAND` để không bao giờ phải sửa tay hai nơi).
- **Kích hoạt trọn bộ kỹ năng BA & Cơ chế Kế thừa Macro → Micro Delta**:
  - `wayfinder` gỡ sương mù kiến trúc/sản phẩm khi dự án có nhiều ngã rẽ lớn → `grilling` phỏng vấn cuốn chiếu 6 trụ cột (hoặc xuất **Async Questionnaire** gửi stakeholder) → `domain-baseline` quét mâu thuẫn chéo và kiểm định 8 tiêu chí IEEE 29148 trước khi ký **Gate 0**.
  - Trong suốt dự án: **Fast lane** chỉ đọc đúng đoạn 1–2k token liên quan trong `docs/foundation/` hoặc `DESIGN.md`; **Full lane** kế thừa toàn bộ Gate 0 và chỉ đặc tả phần **Delta** mới của riêng tính năng đó, loại bỏ việc hỏi lặp lại.

### 2. Hybrid 2D Sharded Backlog (`docs/backlog/`)

Để AI Coding Agents không bị loãng ngữ cảnh với một file roadmap dài hàng nghìn dòng — đồng thời tránh đứt gãy truy vết BA nếu xé tính năng thành các thư mục ngang rời rạc — `/command-generate-backlog` chia backlog theo **mô hình Lai 2 Chiều**:

```text
docs/backlog/
├── README.md                          # Bản đồ tổng (<150 dòng): MoSCoW, RICE, Dependency DAG, hàng đợi thực thi [ ] [/] [!] [~] [x]
├── 00-platform-layers/                # Tầng móng dùng chung — chia thẳng theo Layer kỹ thuật
│   ├── L1-data-core.md                # Tasks setup DB, core migrations, seed, audit base
│   ├── L2-backend-core.md             # Tasks auth/RBAC middleware, error envelope, integrations
│   ├── L3-frontend-shell.md           # Tasks DESIGN.md tokens, app shell, routing, API client (khi có UI)
│   └── L4-infra-and-quality.md        # Tasks linters, test harness, CI/env
└── epics/                             # Tầng tính năng nghiệp vụ — BA quản lý theo Epic/Story, bên trong chia 5 Layer
    └── EPIC-01-<slug>/
        ├── README.md                  # Mục tiêu Epic, truy vết về BR-GLOBAL / KPI / Persona
        └── US-<MOD>-01-<slug>.md      # Shard ~80-110 dòng: Business AC (Given-When-Then) + Layer 1..5 Tasks
```

Mỗi story shard (`US-*.md`) chỉ mở duy nhất 1 file gọn cho 1 phiên làm việc, bóc tách công việc theo đúng **5 Dependency Layers** (`Layer 1 Data & Schema` → `Layer 2 Domain Logic` → `Layer 3 API & Contracts` → `Layer 4 UI & 4 UX States` → `Layer 5 Verification`), khớp 1:1 với lát cắt của `implementation-orchestrator` và thứ tự commit của `/command-git-push`.

- Bộ template gốc: [README-template.md](.specify/templates/backlog/README-template.md), [platform-layer-template.md](.specify/templates/backlog/platform-layer-template.md), [epic-readme-template.md](.specify/templates/backlog/epic-readme-template.md), [story-template.md](.specify/templates/backlog/story-template.md).
- **Tương thích ngược 100%**: Các dự án cũ dùng đơn tệp `docs/PRODUCT_BACKLOG_ROADMAP.md` ([PRODUCT_BACKLOG_ROADMAP-template.md](.specify/templates/PRODUCT_BACKLOG_ROADMAP-template.md)) vẫn được `/continue`, `/resume` và `checkpoint.mjs` hỗ trợ tự động.

---

## 🧩 Chuẩn Agent Skills Mở (`agentskills.io`) & Khôi Phục Phiên (`/resume`)

UAW vận hành như một workflow engine trung lập theo chuẩn mở [agentskills.io](https://agentskills.io) (chi tiết tại [.agents/docs/harness-compatibility.md](.agents/docs/harness-compatibility.md)):

1. **Hot skills phẳng 1 cấp** (`.agents/skills/<name>/SKILL.md`): Antigravity, Codex CLI, Gemini CLI và Claude Code tự động nhận diện native không cần file đăng ký phụ. Các harness dùng thư mục command riêng (Claude Code, Cursor, Windsurf, Copilot, Gemini CLI) được sinh wrapper tự động qua `sync-harnesses.mjs` từ `metadata.aliases`.
2. **Polyglot Boundary Linters đi kèm**: 3 cấu hình kiểm soát ranh giới module (`dependency-cruiser.config.cjs`, `.importlinter.ini`, `depguard.yaml`) được đóng gói sẵn trong [codebase-design](.agents/skill-library/engineering/codebase-design/SKILL.md) (`assets/`), loại bỏ hoàn toàn kho `optional-stack-skills` cồng kềnh.
3. **Quota-Safe `/command-resume` (`/resume`)**:
   - Hook `checkpoint-recorder.js` (0-LLM) tự động ghi dấu vết an toàn (đã lọc secret) vào `.agents/.cache/checkpoint.json` trên mọi sự kiện `PostToolUse` và `Stop`.
   - Khi phiên AI dừng đột ngột do hết quota hoặc crash, chỉ cần mở phiên mới và gõ `/resume`: `checkpoint.mjs` hợp nhất 5 nguồn đĩa (`checkpoint.json`, `.specify/metrics/active.json`, trạng thái Gate 0/1/2 & `.specify/features/*/tasks.md`, `.agents/handoffs/*.md`, và `git status` + mục `[/]` trong `docs/backlog/` hoặc roadmap cũ) để trả về hành động xác định (`await_gate_0`, `await_gate_1`, `await_gate_2`, `resume_now`, `resolve_conflicts`, `idle`) và tiếp tục ngay đúng bước đang dở.

---

## 🔄 Vòng Đời Phát Triển Hai Làn (Fast / Full) & 5 Cổng Duyệt (Gate 0–4)

Mọi yêu cầu code đều đi qua **BA Checkpoint** ngắn gọn trong chat trước khi viết dòng code đầu tiên. **Fast lane (`≤ 40k` tokens)** là mặc định cho hành vi hiện có đã rõ; **Full lane (`≤ 250k` tokens)** chỉ kích hoạt khi chạm một trong 7 điều kiện `T1`–`T7` trong [AGENTS.md](AGENTS.md).

```mermaid
flowchart TD
    Setup["Onboarding: /skill-setup<br/>(CONTEXT.md, adr/, Git mode)"] --> S0["0. Phase 0 (Greenfield): /project-foundation -> /generate-backlog<br/>(Gate 0: docs/foundation/01..05 SIGNED-OFF + docs/backlog/)"]
    S0 --> S1["1. BA Checkpoint & Lane Selector (intake-classifier)"]
    S1 --> L{"Chạm trigger T1–T7?"}
    L -->|Không| F["⚡ Fast Lane (<= 40k tokens, 1 context)<br/>Đọc nền tảng liên quan -> Plan 5 dòng -> Red -> Green -> Verify -> Self-check"]
    L -->|Có T1–T7| S2["2. Domain Baseline (Delta từ Gate 0)"]
    S2 -->|Gate 1: baseline.md SIGNED-OFF| S3["3. Technical Plan (spec, plan, tasks) & 3.5 Scaffold"]
    S3 -->|Gate 2: plan + tasks APPROVED| S4["4. Sliced TDD Implementation (slice-implementer)"]
    S4 --> S5["5. 4-Pass Adversarial Review (A Security, B Spec, C Lean, D UI)"]
    S5 -->|Gate 3: Zero Critical| S6["6. Feature Docs (Gate 4: docs/features + index)"]
    S6 --> S7["7. Code Delivery: /command-git-push (User-triggered)"]
    F --> S7
    S7 --> Rel["Selected Release Only: DEV_COMPLETE -> RELEASE_READY -> PRODUCTION_VERIFIED"]
```

### Bảng 7 Điều Kiện Chuyển Sang Full Lane (`T1`–`T7`)

| Trigger | Khi nào bắt buộc lên Full lane? |
| :---: | :--- |
| **T1** | Diff dự kiến `> 250` dòng hoặc chạm `> 8` file |
| **T2** | Thay đổi schema DB mang tính phá vỡ hoặc migration có rủi ro mất dữ liệu |
| **T3** | Chạm Auth, phân quyền/RBAC, thanh toán/Billing, hoặc dữ liệu PII |
| **T4** | Thêm thực thể domain cốt lõi mới, service mới, hoặc public API contract mới |
| **T5** | Story trong backlog đang gắn cờ bị chặn `[!]` |
| **T6** | Người dùng chủ động gõ `/full` hoặc yêu cầu hồ sơ kiểm toán (audit-grade) |
| **T7** | Hành vi nghiệp vụ, luật tính toán, giá trị mặc định hoặc AC mới/chưa được xác nhận |

### Tóm Tắt Vòng Đời 0 → 7 & Ranh Giới Production

| Bước | Giai đoạn | Kỹ năng / Subagent chủ chốt | Cổng / Đầu ra chính |
| :---: | :--- | :--- | :--- |
| **Setup** | Onboarding workspace | `/skill-setup` | `CONTEXT.md`, `adr/adr-template.md`, cấu hình Git mode |
| **DevOps** | Cấu hình CI/CD & vận hành _(tùy chọn)_ | `/command-devops` | CI/CD, container, IaC, observability, security checklist (chỉ cấu hình, không deploy) |
| **0** | Nền tảng & Sharded Backlog _(Greenfield)_ | `/command-project-foundation` (`wayfinder`, `grilling`, `domain-baseline`) → `/command-generate-backlog` | **Gate 0**: `docs/foundation/05-quality-and-gate0.md` `SIGNED-OFF v1.0`, `DESIGN.md`, `docs/backlog/` |
| **1** | BA Checkpoint & chọn làn | `intake-classifier` | Chọn Fast (mặc định) hoặc Full (`T1`–`T7`) |
| **2** | Domain Baseline _(Full)_ | `domain-baseline` (kế thừa Gate 0, viết Delta) | **Gate 1**: `.specify/features/<slug>/baseline.md` `SIGNED-OFF v1.0` |
| **3 / 3.5** | Technical Plan & Scaffold _(Full)_ | `technical-planning` + `codebase-design` | **Gate 2**: `spec.md`, `plan.md`, `tasks.md` (+ `ADR-ARCH-001` khi greenfield) |
| **4** | Lập trình TDD | Fast: 1 context. Full: `implementation-orchestrator` + `slice-implementer` (+ `design-taste`) | Tests đỏ → xanh, giữ nguyên bất biến |
| **5** | Phản biện chất lượng | Fast: self-check. Full: `code-reviewer` (4 Pass A/B/C/D, tối đa 3 vòng) | **Gate 3**: 0 lỗi `Critical` |
| **6** | Tài liệu tính năng _(Full)_ | `technical-documentation` | **Gate 4**: `docs/features/<slug>/README.md` + index (+ text user guide nếu được chọn) |
| **7** | Đóng gói & Đẩy mã | `/command-git-push` | Modular Conventional Commits theo tầng (chỉ chạy khi user yêu cầu) |

#### Từ Dev tới Production (Chỉ cho Release được chọn)

Hoàn thành task/story (`[x]`) và push code mới chỉ đạt **`DEV_COMPLETE`**, tuyệt đối không đồng nghĩa đã triển khai production. Khi chuẩn bị phát hành một phiên bản cụ thể, dùng quy trình tại [.agents/docs/production-lifecycle.md](.agents/docs/production-lifecycle.md) với đúng 2 hồ sơ từ [operations-template.md](.specify/templates/operations-template.md) (`docs/OPERATIONS.md`) và [release-template.md](.specify/templates/release-template.md) (`docs/releases/<version>.md`):

- **`RELEASE_READY`**: Mọi kiểm tra bắt buộc (CI/build/test, staging/UAT, migration/rollback) gắn đúng candidate/môi trường đều pass, 0 lỗi `Critical`.
- **`PRODUCTION_VERIFIED`**: Chỉ đạt sau khi có ủy quyền deploy rõ ràng và kiểm tra thực tế sau deploy pass (thiếu kiểm tra là `BLOCKED`; deploy/check lỗi là `FAILED`; chỉ ghi `ROLLED_BACK` sau khi phục hồi và xác minh).
- **Cấu hình DevOps**: `/command-devops` chỉ sinh/cập nhật cấu hình đã xác nhận từ `.specify/templates/devops/` (CI, CD thủ công/có bảo vệ, container, IaC, observability, security checklist). Cấu hình sinh ra **không phải** bằng chứng `RELEASE_READY`/`PRODUCTION_VERIFIED` và không tự động deploy.

> 📖 Xem chi tiết hai làn Fast/Full và các cổng duyệt tại: [.agents/docs/pipeline-detail.md](.agents/docs/pipeline-detail.md)

---

## 🎯 2 Kịch Bản Vận Hành Thực Tế: Doanh Nghiệp (Brownfield) vs Dự Án Mới (Greenfield)

| Tiêu chí | 🏢 Doanh Nghiệp / Dự Án Có Sẵn (Brownfield) | 🚀 Dự Án Mới / Sản Phẩm Cá Nhân (Greenfield) |
| :--- | :--- | :--- |
| **Nguồn yêu cầu** | Ticket từ Jira / Linear / GitHub Issues. | Bộ `docs/foundation/01..05` + `docs/backlog/` (hoặc `docs/PRODUCT_BACKLOG_ROADMAP.md` cũ). |
| **Luồng kích hoạt** | Paste Ticket vào chat → `intake-classifier` chọn Fast/Full → `/command-git-push`. | `/skill-setup` → `/project-foundation` (Gate 0) → `/generate-backlog` → `/continue` → `/push`. |
| **Thủ tục** | Bỏ qua Gate 0 nếu không cần; ưu tiên **Fast lane** cho task rõ ràng, chỉ lên **Full lane** khi chạm `T1`–`T7`. | Khóa **Gate 0** 1 lần đầu dự án, sau đó chạy **Fast lane** mặc định và **Full lane** (Delta) khi chạm `T1`–`T7`. |
| **Chế độ Git** | `local` hoặc `stealth` (không làm bẩn repo công ty). | `team` hoặc `hybrid` (lưu vết nền tảng, backlog, ADR trên Git). |
| **Commit Message** | Gắn mã Ticket: `fix(invoice): handle null tax id (JIRA-892)`. | Gắn mã Layer/Story: `feat(auth): implement US-AUTH-01 login flow`. |

---

## 🌐 Tính Tương Thích Đa Nền Tảng AI (Multi-AI Universal Support)

UAW tuân thủ mô hình **Hub-and-Spoke**: luật gốc chỉ tồn tại duy nhất tại [AGENTS.md](AGENTS.md) và `.agents/`; mọi file cấu hình của từng AI Editor là con trỏ mỏng 3–6 dòng được sinh tự động bằng `node .agents/scripts/sync-harnesses.mjs`:

```text
Thư mục dự án đích
├── AGENTS.md                          # ⭐️ Single Source of Truth (chuẩn mở)
├── GEMINI.md                          # Delta hành vi cho Antigravity / Gemini CLI (+ .gemini/commands/)
├── CLAUDE.md                          # Cầu nối @AGENTS.md cho Claude Code (+ .claude/{skills,agents,commands,settings.json})
├── .cursor/rules/00-uaw.mdc           # Cầu nối Cursor IDE (+ .cursor/commands/)
├── .windsurf/rules/uaw.md             # Cầu nối Windsurf IDE (+ .windsurf/workflows/)
├── .github/copilot-instructions.md    # Cầu nối GitHub Copilot (+ .github/prompts/)
└── .workbuddy-ai/                     # Fan-out skills cho WorkBuddy
```

> Antigravity, Codex CLI và OpenCode đọc trực tiếp `AGENTS.md` + `.agents/` (không cần file cầu nối); Codex CLI cũng tự nhận diện hot skills phẳng tại `.agents/skills/<name>/SKILL.md`.

- **Tương thích mọi dòng LLM hiện đại**: Chuẩn hóa hợp đồng gọi tool tại [docs/architecture/MODEL_AND_TOOLCALL_CONTRACT.md](docs/architecture/MODEL_AND_TOOLCALL_CONTRACT.md) cho cả Frontier Models (Claude 4.x, Gemini 2.5/3.x, GPT-5 / Codex) lẫn Open-Source / Local LLMs (Qwen3 Coder, DeepSeek-V3/R1).
- **3 Subagents phân quyền theo ranh giới Tool**: `code-explorer` (Read-only), `slice-implementer` (Read/Write lát cắt dọc End-to-End), `code-reviewer` (Read-only, phản biện độc lập). Kèm cơ chế **Two-Strike Dispatch Fallback** tự chuyển về thực thi inline nếu điều phối lỗi cú pháp 2 lần.
- Xem bảng ma trận hỗ trợ từng công cụ tại [.agents/docs/harness-compatibility.md](.agents/docs/harness-compatibility.md).

---

## ✂️ Tối Giản Hóa Mã Nguồn & The Ladder (Anti-Overengineering)

> _"The best code is the code you never wrote."_ — Tích hợp triết lý từ [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail).

Chống triệt để xu hướng AI tạo abstraction vô nghĩa, wrapper nông và cài thư viện ngoài không cần thiết bằng **Chiếc thang 7 bậc (The Ladder)**:

```text
1. Có cần tồn tại không?          → YAGNI (bỏ qua nhu cầu suy đoán tương lai)
2. Codebase đã có sẵn chưa?       → Tái sử dụng helper/util/pattern hiện có
3. Thư viện chuẩn (Stdlib)?       → Dùng stdlib (Intl.DateTimeFormat, functools.lru_cache, os.path...)
4. Nền tảng Native (Browser/DB)?  → Dùng <input type="date">, CSS, ràng buộc DB thay vì code tay
5. Dependency đã cài đặt?         → Tận dụng, không thêm package mới cho vài dòng logic
6. Có thể viết trong 1 dòng?      → Viết 1 dòng rõ ràng
7. Sau cùng mới viết lượng code tối thiểu đạt test; ghi chú // ponytail: <ceiling>, <upgrade-trigger> nếu đơn giản hóa có chủ đích.
```

- **`ponytail`**: Kích hoạt tư duy tối giản xuyên phiên (`/ponytail lite|full|ultra`).
- **`ponytail-review`**: Quét `diff`, `repo` hoặc thu hoạch bảng nợ kỹ thuật `debt` từ các thẻ `ponytail:` (chỉ đề xuất, không tự ý xóa code).

---

## ⚡ Bảng Lệnh & Hệ Sinh Thái 26 Kỹ Năng (11 Hot / 15 Cold)

Mục lục chính thức được sinh tự động tại [.agents/SKILLS.md](.agents/SKILLS.md) (kiểm định qua `--check`, giữ chi phí nạp hot frontmatter `< 600` tokens).

### 11 Hot Skills (Luôn sẵn sàng trong System Prompt & Slash Menu)

| Lệnh chính thức | Bí danh / Trigger | Mục đích sử dụng |
| :--- | :--- | :--- |
| **`/command-skill-setup`** | `/skill-setup`, `/setup` | Quét manifest dự án, chuẩn bị `CONTEXT.md` + `adr/` và cấu hình chế độ Git. |
| **`/command-project-foundation`** | `/project-foundation`, `/foundation`, `/project-init` | Chạy Phase 0 BA (`wayfinder` → `grilling` → `domain-baseline`) lập `docs/foundation/01..05` (+ `DESIGN.md`) và ký **Gate 0**. |
| **`/command-devops`** | `/devops`, `/setup-devops`, `/cicd` | Rà soát stack/đích đã xác nhận rồi sinh/cập nhật CI, CD thủ công/có bảo vệ, container, IaC, observability và checklist bảo mật; chỉ ghi cấu hình, không deploy. |
| **`/command-generate-backlog`** | `/generate-backlog`, `/create-roadmap` | Kế thừa Gate 0 để sinh Hybrid 2D Sharded Backlog tại `docs/backlog/` (tương thích ngược `docs/PRODUCT_BACKLOG_ROADMAP.md`). |
| **`/command-continue-project`** | `/continue`, `/next` | Quét `docs/backlog/` (hoặc roadmap cũ), gỡ blocker `[!]` và triển khai platform layer / story tiếp theo. |
| **`/command-resume`** | `/resume` | Khôi phục tức thì phiên bị ngắt do hết quota / crash từ auto-checkpoint 0-LLM & 5 nguồn đĩa. |
| **`/command-git-push`** | `/git-push`, `/push`, `/ship` | Kiểm tra chất lượng, chia Modular Conventional Commits theo tầng và push an toàn. |
| **`/command-update`** | `/update`, `/upgrade` | Kiểm tra và nâng cấp framework an toàn bằng động cơ 3-Way Hash. |
| **`intake-classifier`** | `/full` | Chạy BA checkpoint và chọn làn Fast (mặc định) hoặc Full khi chạm `T1`–`T7`. |
| **`ponytail`** | `/ponytail`, `/be-lazy` | Áp dụng chiếc thang tối giản 7 bậc chống over-engineering (`lite \| full \| ultra`). |
| **`skills-index`** | `bước tiếp theo?` | Tra cứu `.agents/SKILLS.md` và định tuyến đúng 1 cold skill phù hợp nhất. |

> Lưu ý: Trên các harness quét Agent Skills native (Antigravity, Codex CLI), menu `/` hiển thị tên chính thức (`/command-project-foundation`, `/command-git-push`...), còn các bí danh ngắn được định tuyến tự động qua `description`.

### 15 Cold Skills (0 startup tokens — chỉ đọc khi cần qua `.agents/SKILLS.md`)

| Nhóm giai đoạn | Các kỹ năng (15) |
| :--- | :--- |
| **Intake & Business Analysis (3)** | `domain-baseline`, `grilling`, `wayfinder` |
| **Planning & Architecture (3)** | `technical-planning`, `codebase-design` (+ boundary linter assets), `prototype` |
| **Implementation (3)** | `implementation-orchestrator`, `diagnosing-bugs`, `resolving-merge-conflicts` |
| **UI, Review & Docs (3)** | `design-taste`, `technical-documentation`, `verification-before-completion` |
| **Minimal Code & Productivity (3)** | `ponytail-review`, `handoff`, `wait-what` |

---

## 🔒 Khóa Bảo Vệ Cơ Học (Hooks) & Kiểm Định Tự Động

UAW kết hợp **hooks thực thi thời gian thực** tại [.agents/scripts/hooks/](.agents/scripts/hooks/) (đồng bộ cả Antigravity `.agents/hooks.json` lẫn Claude Code `.claude/settings.json`) với **bộ cổng kiểm định offline không phụ thuộc ngoài**:

- **Shell Guardrails (`run_command` / `Bash`)**: Chặn `git push --force` / `-f`, `git reset --hard`, `git clean -fd`, commit thẳng vào `main`/`master`, commit message sai chuẩn Conventional Commits, lệnh dùng nhầm package manager làm lệch lockfile, và `prisma migrate reset` phá dữ liệu.
- **File-Write Guardrails (`write_file` / `edit_file`)**:
  - `secret-leak-blocker.js`: Chặn ghi private keys, tokens, secrets vào mã nguồn.
  - `config-protection.js` & `prisma-safety-guard.js`: Bảo vệ cấu hình nhạy cảm và schema database.
  - `auto-format-on-edit.js` & `post-edit-quality-check.js`: Định dạng và rà chất lượng sau chỉnh sửa.
  - `checkpoint-recorder.js`: Ghi auto-checkpoint 0-LLM trên `PostToolUse` và `Stop` cho `/resume`.
- **Cổng kiểm định tĩnh & hồi quy (Zero-Dependency Verification Suite)**:
  ```bash
  node .agents/scripts/check-framework.mjs          # 7 kiểm tra tĩnh: version, hooks, markdown-links, skill-orphans, skill-discovery, hook-matchers, syntax
  node .agents/scripts/build-skill-index.mjs --check # Đối chiếu mục lục 11 hot + 15 cold skills
  node .agents/scripts/eval-context.mjs --fail-on-trim # Kiểm định 16 làn, 18 định tuyến, ngân sách token (TRIM=0, REJECT=0)
  node .agents/scripts/verify-fast.mjs --full        # Chạy song song toàn bộ 17 bộ kiểm thử tĩnh + Python/Node
  ```

---

## 🔄 Cập Nhật Thông Minh (3-Way Hash & Zero Deletion Policy)

Động cơ `update-engine.py` áp dụng so sánh **3-Way Hash** kết hợp **Zero Deletion Policy** — mọi dữ liệu của dự án đích **tuyệt đối không bị ghi đè hay tự xóa**:

- **Luôn được bảo vệ 100%**: `CONTEXT.md`, `DESIGN.md`, `adr/`, `docs/foundation/`, `docs/backlog/`, `docs/exports/`, `docs/PRODUCT_BACKLOG_ROADMAP.md`, `docs/features/`, `docs/user-guides/`, `docs/architecture/`, `docs/OPERATIONS.md`, `docs/releases/`, `.specify/features/`, `CHANGELOG.md`, `src/`, `.env*`, mọi skill tùy chỉnh do bạn tự thêm, và cả các pack cũ từng cài trước đây.
- **Đồng bộ an toàn theo thứ tự**: lõi framework → `build-skill-index` → `sync-harnesses` → `install-hooks`; file đã chỉnh sửa cục bộ được giữ nguyên và báo xung đột minh bạch thay vì ghi đè âm thầm.

### 3 Cách Cập Nhật

1. **Trong AI Editor (Khuyên dùng)**: Gõ `/update` (hoặc `/command-update`).
2. **macOS / Linux / Git Bash**:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.sh | bash -s -- --update
   ```
3. **Windows (PowerShell)**:
   ```powershell
   irm https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.ps1 | iex -ArgumentList "-Update"
   ```

> 🛡️ Xem chi tiết quy tắc bảo vệ & xử lý xung đột tại: [.agents/docs/smart-update-guide.md](.agents/docs/smart-update-guide.md)

---

## 📁 Cấu Trúc Thư Mục Chuẩn

```text
Thư mục dự án:
├── docs/                               # 🟢 TÀI LIỆU SẢN PHẨM & VẬN HÀNH CỦA DỰ ÁN (Được bảo vệ khi update)
│   ├── foundation/                     # Bộ 5 hồ sơ gốc Phase 0 (01..05, Gate 0 SIGNED-OFF)
│   ├── backlog/                        # Hybrid 2D Sharded Backlog (README, 00-platform-layers/, epics/)
│   ├── exports/                        # BRD/PRD xuất đối ngoại (tự render khi cần ký riêng)
│   ├── architecture/                   # Kiến trúc hệ thống & MODEL_AND_TOOLCALL_CONTRACT.md
│   ├── features/                       # Tài liệu kỹ thuật từng tính năng (Full lane Gate 4)
│   ├── user-guides/                    # Hướng dẫn sử dụng dạng văn bản (khi chọn release)
│   ├── OPERATIONS.md & releases/       # Hồ sơ vận hành & phát hành theo release
│   └── PRODUCT_BACKLOG_ROADMAP.md      # Roadmap đơn tệp (hỗ trợ tương thích ngược dự án cũ)
│
├── .agents/                            # 🤖 ĐỘNG CƠ QUY TRÌNH & BỘ KỸ NĂNG AI
│   ├── docs/                           # 4 tài liệu vận hành cốt lõi (pipeline, production, update, harness)
│   ├── SKILLS.md                       # Mục lục tự động cho 26 kỹ năng (11 hot / 15 cold)
│   ├── skills/                         # 11 hot skills phẳng 1 cấp (agentskills.io)
│   ├── skill-library/                  # 15 cold skills đọc theo nhu cầu (+ boundary linter assets)
│   ├── agents/                         # 3 subagents (code-explorer, slice-implementer, code-reviewer)
│   ├── evaluations/                    # Kịch bản kiểm định lane, routing & context ROI
│   ├── hooks.json                      # Khóa bảo vệ Git, write-hooks & auto-checkpoint
│   └── scripts/                        # checkpoint, check-framework, eval-context, verify-fast, sync-harnesses, update-engine, hooks/, test/
│
├── .specify/                           # Khu vực đặc tả & bộ template chuẩn
│   ├── templates/                      # Template tái sử dụng (foundation/ 6 file, backlog/ 4 file, devops/ 7 file, spec/plan/tasks/operations/release)
│   ├── features/<slug>/                # Hồ sơ Full lane từng tính năng lớn (Gate 1 & Gate 2)
│   └── metrics/                        # Đo lường thực tế hiệu năng làn Fast/Full
│
├── adr/                                # Nhật ký quyết định kiến trúc bất biến (ADR)
├── CONTEXT.md                          # Từ điển thuật ngữ chung (Ubiquitous Language)
├── DESIGN.md                           # Design tokens & 3 Dials (khi dự án có UI)
├── AGENTS.md                           # ⭐️ Single Source of Truth cho mọi AI Agent
├── GEMINI.md / CLAUDE.md               # Cầu nối đồng bộ cho các AI Editor
├── version.json                        # Phiên bản phát hành (v1.3.0)
└── install.sh / install.ps1            # Bộ cài đặt & cập nhật đa nền tảng
```

---

## 🤝 Đóng Góp & Giấy Phép

Universal Agents Workflow theo đuổi triết lý mở, không phụ thuộc ngôn ngữ hay AI Editor cụ thể. Mọi đóng góp cải tiến kỹ năng BA/kỹ thuật, luật kiểm soát ranh giới hay bài kiểm định đều được hoan nghênh qua Pull Request.

Phát triển với ❤️ bởi cộng đồng AI Engineer Việt Nam. Giấy phép **MIT License**.
