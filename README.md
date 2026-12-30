# 🌐 Universal Agentic Development Framework

[![Language Agnostic](https://img.shields.io/badge/Language-Polyglot-blue.svg)](#-ý-nghĩa-cốt-lõi-của-dự-án)
[![Multi-AI Support](https://img.shields.io/badge/AI_Harness-Claude%20%7C%20Cursor%20%7C%20Windsurf%20%7C%20Copilot%20%7C%20Gemini-success.svg)](#-tính-tương-thích-đa-nền-tảng-ai-multi-ai-universal-support)
[![Language Extension Standard](https://img.shields.io/badge/Language%20Pack-The%20Language%20Quad-yellowgreen.svg)](#-chuẩn-hóa-gói-mở-rộng-ngôn-ngữ-language-pack-standard)
[![Zero Hallucination](https://img.shields.io/badge/Requirements-IREB%2FBABOK-green.svg)](#-vòng-đời-phát-triển-chuẩn-7-bước-end-to-end-pipeline)
[![Deep Modules](https://img.shields.io/badge/Architecture-Ousterhout%20Seams-orange.svg)](#-vòng-đời-phát-triển-chuẩn-7-bước-end-to-end-pipeline)
[![Anti-AI-Slop](https://img.shields.io/badge/Design-Anti--AI--Slop-purple.svg)](#-vòng-đời-phát-triển-chuẩn-7-bước-end-to-end-pipeline)
[![Anti-Overengineering](<https://img.shields.io/badge/Code-The%20Ladder%20(Anti--Overengineering)-blueviolet.svg>)](#-tối-giản-hóa-mã-nguồn--the-ladder-anti-overengineering)
[![Git Guardrails](https://img.shields.io/badge/Git-Hardware%20Locks-red.svg)](#-khóa-bảo-vệ-git-guardrails)

> **Bộ khung quy trình Multi-Agent & Kỹ năng AI cấp doanh nghiệp, hoạt động độc lập với mọi ngôn ngữ lập trình và tương thích với toàn bộ AI Editor hiện đại (Antigravity IDE, Cursor, Claude Code, Windsurf, Copilot).**

---

## 📑 Mục Lục (Table of Contents)

- [🎯 Ý Nghĩa Cốt Lõi Của Dự Án](#-ý-nghĩa-cốt-lõi-của-dự-án)
- [🚀 Hướng Dẫn Bắt Đầu Nhanh (Quickstart)](#-hướng-dẫn-bắt-đầu-nhanh-quickstart)
  - [Phương Án 1: Tích Hợp Vào Dự Án Đang Có (Brownfield)](#phương-án-1-tích-hợp-vào-dự-án-đang-có-brownfield---khuyên-dùng)
  - [Phương Án 2: Khởi Tạo Dự Án Mới Toanh (Greenfield)](#phương-án-2-khởi-tạo-dự-án-mới-toanh-greenfield)
- [🎮 Cách Sử Dụng Bộ Kỹ Năng Trong AI Editor](#-cách-sử-dụng-bộ-kỹ-năng-trong-ai-editor)
- [🎯 2 Kịch Bản Vận Hành Thực Tế: Doanh Nghiệp vs Dự Án Cá Nhân](#-2-kịch-bản-vận-hành-thực-tế-doanh-nghiệp-vs-dự-án-cá-nhân)
- [🌐 Tính Tương Thích Đa Nền Tảng AI (Multi-AI Universal Support)](#-tính-tương-thích-đa-nền-tảng-ai-multi-ai-universal-support)
- [🧩 Chuẩn Hóa Gói Mở Rộng Ngôn Ngữ (Language Pack Standard)](#-chuẩn-hóa-gói-mở-rộng-ngôn-ngữ-language-pack-standard)
- [🔄 Vòng Đời Phát Triển Chuẩn 7 Bước (End-to-End Pipeline)](#-vòng-đời-phát-triển-chuẩn-7-bước-end-to-end-pipeline)
- [✂️ Tối Giản Hóa Mã Nguồn & The Ladder (Anti-Overengineering)](#-tối-giản-hóa-mã-nguồn--the-ladder-anti-overengineering)
- [⚡ Các Lệnh Tự Động Hóa Hay Dùng (Essential Commands)](#-các-lệnh-tự-động-hóa-hay-dùng-essential-commands)
- [🔒 Khóa Bảo Vệ Git (Guardrails)](#-khóa-bảo-vệ-git-guardrails)
- [🔄 Cập Nhật & Nâng Cấp Thông Minh (Smart Update & 3-Way Hash Engine)](#-cập-nhật--nâng-cấp-thông-minh-smart-update--3-way-hash-engine)
- [📁 Cấu Trúc Thư Mục Chuẩn](#-cấu-trúc-thư-mục-chuẩn)
- [🤝 Đóng Góp & Giấy Phép](#-đóng-góp--giấy-phép)

---

## 🎯 Ý Nghĩa Cốt Lõi Của Dự Án

Trong phát triển phần mềm với AI, các lập trình viên thường đối mặt với 4 vấn đề lớn:

1. **AI Ảo Tưởng (Hallucination)**: Tự biên tự diễn quy tắc nghiệp vụ và phỏng đoán sai yêu cầu.
2. **Kiến Trúc Rác (AI Slop & Shallow Code)**: Viết code chắp vá, phá vỡ ranh giới module, tạo giao diện màu mè rẻ tiền.
3. **Mất Ngữ Cảnh Dài Hạn**: Quên kiến trúc sau vài lượt chat, không lưu lại vết quyết định kỹ thuật.
4. **Ô Nhiễm Git Repo**: Đẩy hàng trăm file prompt, cấu hình AI cá nhân lên repo chung của công ty.

**Universal Agents Workflow** giải quyết triệt để các vấn đề trên bằng mô hình **Hai Mặt Phẳng (Two-Plane Architecture)**:

- **Control Plane (Quản trị Vòng đời)**: Ép AI tuân thủ quy trình công nghiệp nghiêm ngặt: _Khảo sát nghiệp vụ IREB (BA Pipeline) → Đặc tả kỹ thuật (UAW native planning) → Lập trình kiểm thử trước (TDD) → Phản biện độc lập kép (Dual-Pass Review) → Đóng gói Modular Commit_.
- **Data Plane (Ngữ cảnh & Tri thức)**: Duy trì từ điển thuật ngữ nhất quán ([CONTEXT.md](CONTEXT.md)), ghi vết quyết định kiến trúc bất biến ([adr/](adr/)), và cơ chế **Scan First** — tự động quét tech stack để chỉ nạp đúng kỹ năng cần thiết, tuyệt đối không làm rác dự án.

---

## 🚀 Hướng Dẫn Bắt Đầu Nhanh (Quickstart)

Framework được tải về dưới dạng file trong dự án qua `install.sh` hoặc `install.ps1`. Các kỹ năng và tài liệu chạy trực tiếp từ file; không cần cấu hình UAW MCP hay cài gói npm.

### Phương Án 1: Tích Hợp File-Based Vào Dự Án Đang Có (Brownfield)

Mở terminal ngay tại thư mục dự án bạn đang làm và chạy 1 dòng lệnh:

- **🍎 macOS / 🐧 Linux / 🪟 Windows (Git Bash)**:
  ```bash
  curl -fsSL https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.sh | bash
  ```
- **🪟 Windows (PowerShell)**:
  ```powershell
  irm https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.ps1 | iex
  ```

Script sẽ quét Tech Stack, hiển thị menu chọn **Chế độ Quản lý Git** và tích hợp sạch sẽ vào dự án:

| Chế độ Git                        | Khi nào nên dùng?                                             | Ảnh hưởng đến Git Repo                                                       |
| :-------------------------------- | :------------------------------------------------------------ | :--------------------------------------------------------------------------- |
| **🔒 Local-Only** _(Khuyên dùng)_ | Bạn dùng cá nhân, **không muốn đồng nghiệp thấy file AI**.    | Tự động thêm toàn bộ `.agents/`, `.specify/`, `CONTEXT.md` vào `.gitignore`. |
| **🕶️ Stealth Mode**               | Repo công ty khắt khe **cấm sửa cả file `.gitignore` chung**. | Ghi quy tắc ignore vào `.git/info/exclude` cục bộ trên máy.                  |
| **🌐 Team Mode**                  | Cả team đồng thuận cùng dùng AI framework.                    | Theo dõi toàn bộ trên Git để chia sẻ quy chuẩn cho cả đội ngũ.               |
| **⚖️ Hybrid Mode**                | Chia sẻ tài liệu (`CONTEXT.md`, `adr/`), **giấu engine AI**.  | Theo dõi tài liệu trên Git; tự động ignore `.agents/`, prompts, rules.       |

> [!TIP]
> **Đã tích hợp và muốn cập nhật lên bản mới nhất?**
> Bạn không cần cài lại từ đầu! Xem hướng dẫn nâng cấp an toàn bằng 3-Way Hash tại [🔄 Cập Nhật & Nâng Cấp Thông Minh](#-cập-nhật--nâng-cấp-thông-minh-smart-update--3-way-hash-engine).

---

### Phương Án 2: Khởi Tạo Dự Án Mới Toanh (Greenfield)

```bash
mkdir my-new-project && cd my-new-project
git init && git branch -M main
curl -fsSL https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.sh | bash
```

Cách này chỉ cài đúng framework sạch vào dự án mới (không kéo theo lịch sử `.specify/features/` nội bộ của repo framework). Sau đó mở dự án trong AI Editor (Antigravity IDE, Cursor, Claude Code, Windsurf) và bắt đầu làm việc.

---

## 🎮 Cách Sử Dụng Bộ Kỹ Năng Trong AI Editor

Bạn có thể kích hoạt các kỹ năng theo 3 cách cực kỳ trực quan:

```mermaid
graph LR
    subgraph S1 ["Cách 1: Lệnh gõ trực tiếp"]
        C1["Nhập /skill-setup, /command-git-push..."]
    end
    subgraph S2 ["Cách 2: Ngôn ngữ tự nhiên"]
        C2["'Làm tính năng...', 'Debug lỗi query...'"]
    end
    subgraph S3 ["Cách 3: Chỉ định đích danh"]
        C3["'Dùng skill grilling phỏng vấn tôi'"]
    end
    C1 --> Agent["🤖 AI Agent nạp SKILL.md & thi hành"]
    C2 --> Agent
    C3 --> Agent
```

1. **Gõ lệnh trực tiếp vào khung chat**:
   - `/skill-setup` → Quét Tech Stack, khởi tạo `CONTEXT.md`/`adr/` và cấu hình chế độ Git.
   - `/generate-backlog` → Phỏng vấn nghiệp vụ theo scope và tự sinh Roadmap chuẩn v1.2 từ ý tưởng thô.
   - `/command-continue-project` → Quét Roadmap và tự động làm tiếp User Story kế tiếp.
   - `/command-git-push` → Tự động kiểm tra chất lượng, chia Modular Commits và push an toàn.
   - `/update` → Nâng cấp framework an toàn với động cơ 3-Way Hash.
2. **Kích hoạt tự nhiên (Model-Invoked)**:
   - _"Mô hình hóa luật hoàn tiền và phân quyền thanh toán"_ → Tự nạp `domain-baseline`.
   - _"Hàm này bị crash khi concurrency, tìm nguyên nhân"_ → Tự nạp `diagnosing-bugs`.
   - _"Giao diện này nhìn ổn chưa?"_ → Tự nạp `design-taste`.
3. **Gọi đích danh kỹ năng**:
   - _"Dùng skill `grilling` để phỏng vấn sâu tôi về tính năng này trước khi code."_
   - _"Dùng `codebase-design` để thiết kế deep module và thiết lập linter ranh giới module."_

---

## 🎯 2 Kịch Bản Vận Hành Thực Tế: Doanh Nghiệp vs Dự Án Cá Nhân

Framework tự động điều chỉnh độ sâu quy trình dựa trên ngữ cảnh làm việc của bạn:

```mermaid
graph TD
    Trigger["Yêu cầu công việc mới"] --> Env{"Ngữ cảnh làm việc"}

    Env -->|🏢 Doanh nghiệp / Brownfield| Ticket["Nhận Task/Ticket từ Jira/Linear"]
    Ticket --> Checkpoint["Checkpoint nghiệp vụ: outcome, behavior, scope, evidence, unknowns, AC"]
    Checkpoint --> Lane{"Trigger? (AGENTS.md §2)"}
    Lane -->|Không| FT["⚡ Fast lane (mặc định)<br/>Đọc → Plan 5 dòng → Test đỏ → Code → Verify → Self-check"]
    Lane -->|Có T1–T7| Full["📝 Full lane<br/>Baseline (Gate 1) → Spec/Plan (Gate 2) → Slice → Review → Docs"]

    Env -->|🚀 Dự án cá nhân / Greenfield| Backlog["💡 /generate-backlog<br/>Phỏng vấn nghiệp vụ theo scope -> Tự sinh Roadmap v1.2"]
    Backlog --> Roadmap["File docs/PRODUCT_BACKLOG_ROADMAP.md"]
    Roadmap --> Checkpoint
    Roadmap --> Auto["🤖 /continue (/command-continue-project)<br/>Fast lane mặc định → escalate khi chạm trigger"]
```

| Tiêu Chí           | 🏢 Doanh Nghiệp (Task Lẻ)                                       | 🚀 Dự Án Cá Nhân (Roadmap)                              |
| :----------------- | :-------------------------------------------------------------- | :------------------------------------------------------ |
| **Nguồn yêu cầu**  | Ticket từ Jira / Linear / Redmine / Asana.                      | File `docs/PRODUCT_BACKLOG_ROADMAP.md`.                 |
| **Cách kích hoạt** | Paste nội dung Ticket vào chat kèm mã task.                     | 1. `/generate-backlog` → 2. `/continue` → 3. `/push`.   |
| **Thủ tục**        | Tối giản, ưu tiên **Fast lane** để giải quyết nhanh.            | **Fast lane** mặc định; **Full lane** chỉ khi chạm trigger (auth, schema breaking, > 250 dòng…). |
| **Chế độ Git**     | Dùng **`local`** hoặc **`stealth`** (giấu sạch file AI).        | Dùng **`team`** (theo dõi cả roadmap & spec trên Git).  |
| **Commit Message** | Gắn Ticket ID: `fix(invoice): handle null customer (JIRA-892)`. | Gắn Story ID: `feat(auth): implement US-002 login JWT`. |

---

## 🌐 Tính Tương Thích Đa Nền Tảng AI (Multi-AI Universal Support)

Universal Agents Workflow sử dụng tệp **`AGENTS.md` tại thư mục gốc** làm **Single Source of Truth** theo chuẩn mở công nghiệp, kèm theo hệ thống cầu nối tự động:

```
Thư mục dự án đích
├── AGENTS.md                          # ⭐️ Chuẩn mở công nghiệp (Single Source of Truth)
├── CLAUDE.md                          # Cầu nối tự động cho Claude Code
├── .cursorrules                       # Cầu nối tự động cho Cursor IDE
├── .windsurfrules                     # Cầu nối tự động cho Windsurf IDE
├── .github/copilot-instructions.md    # Cầu nối tự động cho GitHub Copilot
└── GEMINI.md                          # Đồng bộ trọn vẹn cho Google Antigravity / Gemini CLI
```

### 🛡️ Chuẩn Hóa Hợp Đồng Gọi Tool & Tương Thích Mọi Dòng LLM

Framework áp dụng bộ chuẩn hóa 3 tầng theo [docs/architecture/MODEL_AND_TOOLCALL_CONTRACT.md](docs/architecture/MODEL_AND_TOOLCALL_CONTRACT.md):

- **Tương thích 100% LLMs**: Hoạt động mượt mà từ Frontier Models (Claude 3.7 Sonnet/Opus, GPT-4o, Gemini 2.0/3.7) đến các Open-Source / Local LLMs (Qwen 2.5 Coder, GLM-4, DeepSeek-V3/R1).
- **Quyền hạn Tools rõ ràng**: Khai báo minh bạch `tools:` (Read-only vs Read-write) ở từng agent để ngăn chặn triệt để tình trạng subagent báo hoàn thành ảo mà không tạo file.
- **Two-Strike Dispatch Fallback**: Tự động chuyển sang thực thi inline an toàn nếu việc điều phối subagent gặp lỗi cú pháp 2 lần, chặn đứng nguy cơ deadlock/retry loop.
- **Đồng bộ Hooks Đa Nền Tảng**: Tự động nhận diện và chuyển đổi hooks tương thích cả **Google Antigravity** (`.agents/hooks.json`) và **Claude Code** (`.claude/settings.json`).

---

## 🧩 Chuẩn Agent Skills Mở & Khôi Phục Phiên (`/resume`)

UAW vận hành như một workflow engine trung lập theo chuẩn [agentskills.io](https://agentskills.io) (chi tiết tại [.agents/docs/harness-compatibility.md](.agents/docs/harness-compatibility.md)):

1. **Hot skills phẳng 1 cấp** (`.agents/skills/<name>/SKILL.md`): Antigravity, Codex CLI và Gemini CLI tự quét native không cần cấu hình phụ; 3 template boundary linter (`dependency-cruiser`, `import-linter`, `depguard`) đi kèm ngay trong `codebase-design/assets/`.
2. **Quota-safe `/resume`**: hook `checkpoint-recorder.js` (0-LLM) tự lưu dấu vết tại `.agents/.cache/checkpoint.json` trên `PostToolUse` và `Stop`; khi mở phiên mới, `/command-resume` (`/resume`) ghép 5 nguồn đĩa qua `checkpoint.mjs` để làm tiếp đúng bước đang dở.

---

## 🔄 Vòng Đời Phát Triển Chuẩn 7 Bước (End-to-End Pipeline)

Mọi yêu cầu triển khai có checkpoint nghiệp vụ: mục tiêu, hành vi, scope, bằng chứng,
điểm chưa rõ và AC. Dùng lại câu trả lời đã xác nhận, chỉ hỏi phần trọng yếu còn thiếu.
**2 làn**: Fast cho hành vi hiện có đã rõ; Full khi chạm T1–T7, gồm nghiệp vụ mới/chưa rõ.
Roadmap S/M không bỏ qua auth/PII hay trigger khác. Research chỉ đọc không cần lặp BA.
Luật lane nằm trong `AGENTS.md` §2. Full lane giữ nguyên 7 bước và 4 cổng dưới đây:

```mermaid
flowchart TD
    S1["1. BA checkpoint<br/>(Bằng chứng, hành vi, scope, AC & câu hỏi còn thiếu)"] --> L{"Có trigger T1–T7?"}
    L -->|Không| F["⚡ Fast lane: Đọc → Plan 5 dòng → Red → Green → Verify → Self-check"]
    L -->|Có| S2["2. Phase 1: BA Pipeline<br/>(Phỏng vấn 6 Trụ cột & Ký duyệt Baseline)"]
    S2 -->|🛑 Gate 1: Baseline Signed-Off| S3["3. Phase 2-4: UAW Native Planning<br/>(spec.md, plan.md, tasks.md)"]
    S3 -->|🛑 Gate 2: Tech Plan Approved| S4["4. Phase 5: TDD Implementation<br/>(Red -> Green -> Refactor theo Slice)"]
    S4 --> S5["5. Phase 6A: Tri-Pass Review<br/>(Bảo mật, Spec & Tối giản hoá Anti-Overengineering)"]
    S5 --> S6["6. Docs (Full); User Guide khi cần<br/>(Hướng dẫn văn bản từ hành vi đã xác nhận)"]
    S6 --> S7["7. /command-git-push<br/>(Modular Commits chuẩn Conventional)"]
    F --> S7
```

| Bước  | Tên Giai Đoạn                    | Kỹ Năng / Subagent Đảm Nhiệm                               | Đầu Ra Bắt Buộc (Artifacts)                                                                |
| :---: | :------------------------------- | :--------------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| **1** | **Onboarding Dự Án**             | `/skill-setup`                          | `CONTEXT.md`, `adr/adr-template.md`, và chế độ theo dõi Git.                              |
| **2** | **Nghiệp Vụ (Full lane)**        | `intake-classifier`, `domain-baseline`, `grilling`         | `.specify/features/<slug>/baseline.md` (**Ký duyệt v1.0**).                                |
| **3** | **Đặc Tả & Thiết Kế (Full lane)**| `technical-planning` (gồm scaffold greenfield nếu cần)     | `spec.md`, `plan.md`, `tasks.md` (+ `ADR-ARCH-001` khi greenfield).                        |
| **4** | **Lập Trình TDD**                | `code-explorer`, `slice-implementer` (+ `design-taste`)    | Fast: không file thủ tục. Full: `test-plan.md` + Unit Tests đỏ → xanh.                     |
| **5** | **Phản Biện (Full lane)**        | `code-reviewer` (gồm Pass D UI khi chạm UI), `ponytail-review` | Báo cáo phản biện: Bảo mật, Spec fidelity, Tối giản hoá & UI Anti-Slop.                |
| **6** | **Tài Liệu Hóa (Full lane)**     | `technical-documentation` (gồm user guide văn bản khi cần) | `docs/features/<slug>/README.md` + index; user guide chỉ khi được yêu cầu hoặc cần cho release. |
| **7** | **Đóng Gói & Đẩy Mã**            | `/command-git-push`                                        | Tự động chia Modular Commits theo tầng và push an toàn.                                    |

### Từ dev tới production

Trong dự án **đã cài UAW**, bắt đầu từ Product Backlog như sau. Các lệnh dưới đây
là yêu cầu gửi trong chat AI; khả năng hiển thị slash command tùy harness.

| Bước | Lệnh hoặc yêu cầu bạn gửi | Điểm cần bạn duyệt |
| --- | --- | --- |
| 1. Thiết lập | `/skill-setup` | `CONTEXT.md`, `adr/`, chế độ Git và lựa chọn còn thiếu; tái sử dụng lựa chọn đã xác nhận. |
| 2. Rà backlog | “Rà Product Backlog, chỉ hỏi phần còn thiếu.” Dùng `/generate-backlog` nếu cần tạo/cập nhật. | Mục tiêu, phạm vi, rule và AC mới/thay đổi trước khi ghi backlog. Không viết lại backlog đã rõ. |
| 3. Làm từng story | `/continue` | Fast không có bộ tài liệu duyệt riêng. Full cần **Gate 1: baseline**, rồi **Gate 2: plan + tasks** trước khi code. |
| 4. Kiểm tra và đẩy mã | Sau khi AI kiểm thử/review đạt, gọi `/command-git-push`. | Lệnh cho phép commit/push, không cho phép deploy hoặc tự merge PR. |
| 5. Chuẩn bị release | “Chuẩn bị release v1.0.0, lập OPERATIONS và hồ sơ release; chưa deploy.” | Xác nhận hosting, môi trường, thủ tục, người phụ trách và quyết định còn thiếu. Nghiệm thu nghiệp vụ theo AC đã thống nhất. |
| 6. Deploy và kiểm tra | “Triển khai release v1.0.0, candidate `<commit/artifact>`, lên `<môi trường production>` theo hồ sơ đã duyệt.” | Chỉ thực hiện khi RELEASE_READY; yêu cầu này cấp quyền deploy đúng candidate/môi trường/thao tác, hoặc tái sử dụng quyền tương ứng đã có. |

Gate 3 (review) và Gate 4 (tài liệu Full) là kiểm tra do AI thực hiện, không phải
hai lần xin bạn duyệt thêm. Điểm chưa rõ trọng yếu vẫn cần bạn xác nhận; không
được bỏ qua kiểm tra bắt buộc hoặc chấp nhận lỗi Critical để phát hành.

Task hoàn thành là **DEV_COMPLETE**. Release đạt các kiểm tra áp dụng là
**RELEASE_READY**; chỉ sau deploy được ủy quyền và kiểm tra thật mới là
**PRODUCTION_VERIFIED**. Push code không đồng nghĩa đã deploy.

Hiện chưa có lệnh `/release` hoặc `/deploy`; dùng yêu cầu bằng lời ở bảng trên.
AI kiểm tra CI/build/test, staging hoặc phương án đã thống nhất, UAT và
migration/backup/phục hồi khi áp dụng. Thiếu hoặc bỏ qua kiểm tra bắt buộc là
BLOCKED; deploy/kiểm tra sau deploy thất bại là FAILED. Chỉ ghi ROLLED_BACK sau
phục hồi và xác minh; nếu thao tác vượt quyền đã cấp, cần bạn duyệt thêm.

Luồng release dùng skill hiện có, đọc theo nhu cầu trong
[production lifecycle](.agents/docs/production-lifecycle.md). Chỉ cần hai loại hồ sơ:
`docs/OPERATIONS.md` ổn định và `docs/releases/<version>.md` cho release đã chọn,
từ [operations template](.specify/templates/operations-template.md) và
[release template](.specify/templates/release-template.md). Giữ nội dung tùy chỉnh;
không lưu giá trị secrets hoặc giả định nền tảng triển khai. CI/CD cụ thể được
thiết lập theo stack và hosting thật của sản phẩm, không phải tự động từ framework.

Bắt đầu với Product Backlog là đủ nếu đã có mục tiêu, người dùng, phạm vi và AC.
Khi có code, README ghi cách chạy/kiểm tra; CONTEXT bổ sung thuật ngữ cần thiết.
Requirements/spec/plan/tasks chỉ theo Full lane; ADR chỉ cho quyết định quan trọng.
Không cần viết thêm BRD/PRD/SRS trùng nội dung nếu không có người nhận cụ thể.

> 📖 **Xem chi tiết hai làn Fast/Full và các cổng duyệt tại**: [📘 .agents/docs/pipeline-detail.md](.agents/docs/pipeline-detail.md)

---

## ✂️ Tối Giản Hóa Mã Nguồn & The Ladder (Anti-Overengineering)

> _"The best code is the code you never wrote."_ — Triết lý tích hợp từ [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)

Để giải quyết triệt để căn bệnh cố hữu của AI: **thích sinh thêm abstraction, wrapper nông, và kéo thêm thư viện ngoài không cần thiết**, Universal Agents Workflow áp dụng nguyên tắc **The Ladder (Chiếc thang 7 bậc)** xuyên suốt từ khâu thiết kế đến review:

```
1. Có cần tồn tại không?          → YAGNI (Bỏ qua nếu chỉ là suy đoán tương lai)
2. Codebase đã có chưa?           → Tái sử dụng helper/util sẵn có
3. Thư viện chuẩn (Stdlib)?       → Dùng stdlib (lru_cache, DateTimeFormat, os.path...)
4. Nền tảng Native (Browser/DB)?  → Dùng <input type="date">, <dialog>, DB constraints...
5. Dependency đã cài đặt?         → Tận dụng, tuyệt đối không cài package mới bừa bãi
6. Có thể viết trong 1 dòng?      → Viết 1 dòng
7. Sau cùng mới viết code tối thiểu vừa đủ để pass test.
```

### 🎯 Các Kỹ Năng & Công Cụ Đi Kèm

- **`ponytail`**: Kích hoạt tư duy tối giản xuyên suốt toàn bộ phiên làm việc (`/ponytail lite|full|ultra`).
- **`ponytail-review`**: Rà git diff (`/ponytail-review diff`) hoặc toàn repository (`/ponytail-review repo`) với 5 thẻ `delete:`, `stdlib:`, `native:`, `yagni:`, `shrink:`; chỉ báo cáo đề xuất, không tự xóa.
- **`ponytail-review debt`**: Quét và lập bảng theo dõi vi nợ kỹ thuật từ các comment `// ponytail: <ceiling>, <upgrade-trigger>`.
Không suy ra mức tiết kiệm của dự án từ benchmark bên ngoài.

---

## ⚡ Các Lệnh Tự Động Hóa Hay Dùng (Essential Commands)

| Lệnh / Trigger            | Bí Danh           | Mục Đích Sử Dụng                                                         |
| :------------------------ | :---------------- | :----------------------------------------------------------------------- |
| **`/skill-setup`**        | `/setup`          | Quét manifest dự án, chuẩn bị `CONTEXT.md` + `adr/` và cấu hình chế độ Git. |
| **`/generate-backlog`**   | `/create-roadmap` | Phỏng vấn nghiệp vụ theo scope và tự sinh roadmap chuẩn chống hallucination.            |
| **`/continue`**           | `/next`           | Quét roadmap, phỏng vấn gỡ blocker `[!]` và kích hoạt làm story kế tiếp. |
| **`/command-resume`**     | `/resume`         | Khôi phục phiên làm việc bị ngắt đột ngột (hết quota / crash) qua auto-checkpoint 0-LLM. |
| **`/command-git-push`**   | `/push`, `/ship`  | Kiểm tra cổng tài liệu, phân tách Modular Commits và push an toàn.       |
| **`technical-documentation`** | `viết user guide` | Viết tài liệu kỹ thuật hoặc hướng dẫn văn bản theo yêu cầu, không có bước chụp ảnh. |
| **`/update`**             | `/upgrade`        | Cập nhật framework an toàn với động cơ 3-Way Hash.                       |
| **`/ponytail`**           | `/be-lazy`        | Kích hoạt tư duy tối giản Senior Dev (chế độ: lite / full / ultra).      |
| **`/ponytail-review diff`** | `review diff` | Rà soát code thừa trong thay đổi hiện tại. |
| **`/ponytail-review debt`**      | `/debt-ledger`    | Thu hoạch vi nợ kỹ thuật từ các comment ponytail trong codebase.         |
| **`/ponytail-review repo`** | `audit repository` | Quét toàn bộ repository tìm mã over-engineering cần loại bỏ. |
| **`skills-index`** | `bước tiếp theo?` | Đọc catalog, chọn đúng skill và chỉ dẫn bước tiếp theo. |
| **`/wait-what`**          | `nói dễ hiểu hơn` | Yêu cầu AI giải thích lại thuật ngữ bằng ngôn ngữ đời thường.            |

> 📑 **Mục lục kỹ năng (nguồn chuẩn)**: [`.agents/SKILLS.md`](.agents/SKILLS.md) — sinh tự động từ frontmatter, có `--check` chống lệch.
> Trên các harness đọc Agent Skills native (Antigravity, Codex CLI), menu `/` hiện tên chính thức (`/command-git-push`), còn các bí danh (`/git-push`, `/push`, `/ship`) được định tuyến qua `description`.

Bộ nguồn hiện có **24 skill (9 hot / 15 cold)** và **3 subagents cốt lõi (`code-explorer`, `slice-implementer`, `code-reviewer`)**. Quy trình Full lane hợp nhất gọn qua `domain-baseline` (Gate 1), `technical-planning` (Gate 2 + scaffold greenfield), `design-taste` (UI/motion/review), `codebase-design` (deep modules + boundary linter), `grilling` (phỏng vấn + bảng hỏi bất đồng bộ) và `technical-documentation` (tài liệu kỹ thuật + hướng dẫn văn bản). Các tên lệnh/skill cũ và kho `optional-stack-skills` đã loại bỏ không còn được cung cấp ở bản cài mới; khi cập nhật, động cơ 3-Way Hash vẫn giữ nguyên bản cũ đã cài và dữ liệu tùy chỉnh (Zero Deletion Policy).


---

## 🔒 Khóa Bảo Vệ Git (Guardrails)

Framework tích hợp các script hook kiểm soát cơ học tại [.agents/scripts/hooks/](.agents/scripts/hooks/), bảo vệ dự án khỏi các thao tác nguy hiểm của AI:

- ❌ **Chặn đứng `git push --force` & `git push -f`**: Không thể ghi đè lịch sử nhánh từ xa.
- ❌ **Chặn đứng `git reset --hard` & `git clean -fd`**: Không thể xóa sạch mã nguồn ngoài ý muốn.
- ❌ **Chặn commit trực tiếp vào `main`/`master`**: Bắt buộc tạo nhánh tính năng (`feat/*`, `chore/*`).
- ❌ **Chặn commit chứa mã độc/Secret**: Quét tự động private keys, `.env`, tokens trước khi commit.
- ❌ **Bảo vệ Lockfile đa ngôn ngữ**: Ngăn chặn AI cài nhầm package manager làm lệch lockfile.

---

## 🔄 Cập Nhật & Nâng Cấp Thông Minh (Smart Update & 3-Way Hash Engine)

Cài mới/cài lại/cập nhật dùng chung cơ chế hash cho core và pack đã chọn. File
tùy chỉnh hoặc thiếu bằng chứng sở hữu được giữ; update không tự thêm pack hay
xóa file nguồn cũ ở dự án của bạn. Index, adapter copy/symlink và hooks được đồng
bộ sau pack với cùng quy tắc bảo vệ dữ liệu. Báo cáo phân biệt xung đột, pack
thiếu nguồn và bước chưa chạy; cần đọc kết quả trước khi coi cập nhật hoàn tất.

### 3 Cách Kích Hoạt Cập Nhật Nhanh Chóng:

1. **Trực tiếp trong AI Editor (Khuyên dùng)**: Gõ `/update` trong ô chat.
2. **Terminal One-Liner (macOS / Linux / Git Bash)**:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.sh | bash -s -- --update
   ```
3. **PowerShell (Windows)**:
   ```powershell
   irm https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.ps1 | iex -ArgumentList "-Update"
   ```

> 🛡️ **Xem sơ đồ chi tiết động cơ 3-Way Hash & bảng phân định bảo vệ dữ liệu tại**: [🔄 .agents/docs/smart-update-guide.md](.agents/docs/smart-update-guide.md)

---

## 📁 Cấu Trúc Thư Mục Chuẩn

```text
Thư mục dự án:
├── docs/                               # 🟢 100% TÀI LIỆU HỆ THỐNG DỰ ÁN CỦA BẠN (Diataxis)
│   ├── architecture/                   # Kiến trúc hệ thống, ERD & Model/Tool-Call Contract
│   ├── features/                       # Tài liệu kỹ thuật từng tính năng sản phẩm
│   ├── user-guides/                    # Hướng dẫn sử dụng bằng văn bản
│   └── PRODUCT_BACKLOG_ROADMAP.md      # Roadmap phát triển sản phẩm (dự án cá nhân)
│
├── .agents/                            # 🤖 BỘ NÃO & ĐỘNG CƠ CỦA AI FRAMEWORK
│   ├── docs/                           # 📚 4 tài liệu vận hành cốt lõi của AI Framework
│   │   ├── pipeline-detail.md          # Chi tiết 2 làn Fast/Full và 4 cổng duyệt
│   │   ├── production-lifecycle.md     # Ranh giới release và kiểm chứng production
│   │   ├── smart-update-guide.md       # Cơ chế nâng cấp an toàn 3-Way Hash
│   │   └── harness-compatibility.md    # Adapter đa harness, token budget & hook latency
│   ├── SKILLS.md                       # 📑 Mục lục toàn bộ 24 kỹ năng (sinh tự động)
│   ├── skills/                         # Hot set (9): entry point + slash command (gồm /command-resume)
│   ├── skill-library/                  # Cold set (15): đọc theo nhu cầu qua SKILLS.md
│   ├── agents/                         # 3 subagents cốt lõi (code-explorer, slice-implementer, code-reviewer)
│   ├── hooks.json                      # Cấu hình khóa bảo vệ Git, secret & auto-checkpoint
│   └── scripts/                        # Bộ công cụ validation, checkpoint, harness adapter & hooks
│       ├── checkpoint.mjs              # Khôi phục trạng thái phiên bị gián đoạn (5 nguồn đĩa)
│       ├── validate-agents.py          # Kiểm định chuẩn hóa tool-call & model contract
│       ├── install-hooks.js            # Tự động đăng ký hooks cho Antigravity & Claude Code
│       ├── update-engine.py            # Động cơ nâng cấp an toàn 3-Way Hash
│       └── hooks/                      # Các khóa bảo vệ cơ học & checkpoint-recorder.js
│
├── .specify/                           # Thư mục chứa đặc tả & hồ sơ BA của các tính năng
├── adr/                                # Hồ sơ lưu vết các quyết định kiến trúc bất biến
├── CONTEXT.md                          # Từ điển thuật ngữ chung (Ubiquitous Language)
├── AGENTS.md                           # ⭐️ Single Source of Truth cho AI Agents
├── GEMINI.md / CLAUDE.md               # Cầu nối đồng bộ cho các AI Editor
├── version.json                        # Nguồn sự thật duy nhất về phiên bản (v1.2.0)
└── install.sh / install.ps1            # Bộ cài đặt & cập nhật tự động (Registry-Driven)
```

---

## 🤝 Đóng Góp & Giấy Phép

Framework được thiết kế theo triết lý mở, trung lập với mọi nền tảng và ngôn ngữ. Mọi đóng góp cải tiến kỹ năng, luật kiểm tra ranh giới kiến trúc hay tối ưu hóa prompt đều được hoan nghênh qua Pull Request!

Phát triển với ❤️ bởi cộng đồng AI Engineer Việt Nam. Giấy phép **MIT License**.
