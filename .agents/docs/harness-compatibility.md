# Dùng một template cho mọi coding agent

> Nguyên tắc: **một nguồn, nhiều spokes**. Nội dung luật chỉ tồn tại ở `AGENTS.md`
> và `.agents/`. Mọi file mà từng harness đọc chỉ là **con trỏ 3–6 dòng**.
>
> Vì sao không copy nội dung: bản sao sẽ lệch nhau, và model sẽ làm theo bản nó
> đọc sau cùng. Đây chính là lỗi lớn nhất từng có trong repo này (5 file cầu nối
> chép tay, mỗi file một phiên bản luật).

## Chạy

```bash
# Sinh adapter cho mọi harness vào project hiện tại
node .agents/scripts/sync-harnesses.mjs

# Chỉ một vài harness, xem trước, hoặc copy thay vì symlink
node .agents/scripts/sync-harnesses.mjs --harnesses claude,cursor
node .agents/scripts/sync-harnesses.mjs --dry-run
node .agents/scripts/sync-harnesses.mjs --mode copy

# Gỡ sạch những gì đã sinh (dựa trên manifest)
node .agents/scripts/sync-harnesses.mjs --clean
```

`install.sh` gọi bước này tự động sau khi copy `.agents/`.

## Harness nào đọc gì

| Harness | File nó thực sự quét | Script sinh ra | Mức hỗ trợ |
| --- | --- | --- | --- |
| **Antigravity** | `AGENTS.md` + `.agents/skills/<name>/SKILL.md` (phẳng 1 cấp), `.agents/hooks.json`, `.agents/agents/` | không cần — native | **Đầy đủ** (gốc của framework) |
| **Claude Code** | `CLAUDE.md` (+ `@import`), `.claude/skills/`, `.claude/agents/`, `.claude/settings.json` | `CLAUDE.md`, fan-out skills, convert agents | **Đầy đủ** (hooks đã chuẩn hoá) |
| **WorkBuddy** | `AGENTS.md` (project guidance), `.workbuddy-ai/skills/`, `~/.workbuddy-ai/mcp.json` | fan-out skills + note | **Cao** (MCP tuỳ chọn) |
| **OpenCode** | `AGENTS.md`, `.opencode/opencode.json` (permissions), `.opencode/plugins/` | `AGENTS.md` (native), `.opencode/opencode.json` | **Cao** (permissions thay hooks) |
| **Cursor** | `.cursor/rules/*.mdc` (`alwaysApply`), `.cursorrules` (legacy), `AGENTS.md` | `.cursor/rules/00-uaw.mdc` + `.cursorrules` | **Cao** (không có hooks) |
| **Windsurf** | `.windsurf/rules/*.md` (`trigger`), `.windsurfrules` (legacy) | `.windsurf/rules/uaw.md` + `.windsurfrules` | **Cao** (không có hooks) |
| **GitHub Copilot** | `.github/copilot-instructions.md`, `.github/instructions/*.md` | `copilot-instructions.md` | **Trung bình** (không chạy skill, không hook) |
| **Gemini CLI** | `GEMINI.md` (root + `~/.gemini/`) + `.agents/skills/<name>/SKILL.md` (alias native) | `GEMINI.md` + `.gemini/commands/*.toml` | **Cao** |
| **Codex CLI** | `AGENTS.md` + `.agents/skills/<name>/SKILL.md` (native, gọi `$skill-name`) | không cần — native | **Cao** (không có hooks) |
| **Aider / Cline / Roo** | `AGENTS.md` hoặc file riêng | thêm adapter vào `adapters` trong script | **Một phần** |

## Command surface (slash commands)

Một skill `invocation: user` **không tự thành** slash command. Harness chỉ hiện `/x`
khi thấy file trong thư mục command **của nó**. `sync-harnesses` sinh các wrapper
5 dòng trỏ về skill, nên vẫn chỉ có một nguồn.

| Harness | Thư mục | Định dạng | Placeholder | Alias |
| --- | --- | --- | --- | --- |
| Claude Code | `.claude/commands/` | `.md` | `$ARGUMENTS` | có |
| Cursor | `.cursor/commands/` | `.md` | — | có |
| Windsurf | `.windsurf/workflows/` | `.md` (workflow) | — | có |
| GitHub Copilot | `.github/prompts/` | `.prompt.md` | — | có |
| Gemini CLI | `.gemini/commands/` | `.toml` | `{{args}}` | có |
| **Antigravity** | `.agents/skills/<name>/SKILL.md` (native) | `SKILL.md` | — | **không** (định tuyến qua `description`) |
| **Codex CLI** | `.agents/skills/<name>/SKILL.md` (native, `$name`) | `SKILL.md` | — | **không** (định tuyến qua `description`) |
| **WorkBuddy** | `.workbuddy-ai/skills/` | `SKILL.md` | — | **không** |

> **Antigravity, Codex CLI và Gemini CLI chỉ quét phẳng đúng 1 cấp**
> (`.agents/skills/<name>/SKILL.md`). Không đặt skill trong thư mục phân nhóm
> lồng nhau như `.agents/skills/engineering/<name>/`. Antigravity đã bỏ
> `.agents/workflows/` từ 10/2026 và chuyển hẳn sang Agent Skills: slash menu
> hiện tên chính thức (`/command-git-push`), còn các bí danh (`/git-push`,
> `/push`, `/ship`) được định tuyến tự động qua `description`. Các harness có
> thư mục command riêng (Claude Code, Cursor, Windsurf, Copilot, Gemini CLI) vẫn
> nhận wrapper cho mọi bí danh từ `metadata.aliases` qua `sync-harnesses.mjs`.

Số command/alias được lấy từ `metadata.aliases` (và `triggers` cũ nếu còn) trong
frontmatter hiện có khi chạy script; không duy trì danh sách đếm tay. Wrapper
được sinh tự động, không viết tay. Chỉ hot entry points được fan-out; cold skills
vẫn được đọc theo đường dẫn trong `.agents/SKILLS.md`.

Nội dung một wrapper:

```markdown
---
description: <lấy từ frontmatter của skill>
---
Read `.agents/skills/command-git-push/SKILL.md` and follow it exactly.
User arguments: $ARGUMENTS
```

Không chép nội dung skill vào wrapper — chép là tạo nguồn thứ hai để lệch.

## Chuẩn Agent Skills mở (`agentskills.io`)

Mọi hot skill trong `.agents/skills/` phải tuân chuẩn mở để mọi harness quét
native không cần file cấu hình phụ:

- **Bố cục phẳng 1 cấp:** `.agents/skills/<name>/SKILL.md`, với `name` trùng tên
  thư mục (`^[a-z0-9]+(-[a-z0-9]+)*$`, ≤ 64 ký tự).
- **Frontmatter chuẩn:** chỉ dùng các khoá cấp 1 được phép (`name`,
  `description`, `license`, `compatibility`, `metadata`, `allowed-tools`).
- **Siêu dữ liệu riêng của framework:** đặt `invocation` và `aliases` (chuỗi
  cách nhau bởi dấu cách, ví dụ `"/git-push /push /ship"`) bên trong `metadata:`.
- **Cổng kiểm soát:** `check-framework.mjs` chạy kiểm tra `skill-discovery` để
  chặn thư mục lồng nhau hoặc khoá frontmatter ngoài chuẩn, và `hook-matchers`
  để bảo đảm các hook ghi file khớp với tool hiện tại (`write_file`, `edit_file`).

## Ba tầng khả chuyển

Chỉ tầng 1 là bắt buộc. Tầng 2–3 quyết định trải nghiệm, không quyết định tính đúng.

| Tầng | Nội dung | Cơ chế | Ghi chú |
| --- | --- | --- | --- |
| **1. Luật** | pipeline, gates, lane, standards | `AGENTS.md` + con trỏ | Chạy được ở **mọi** harness, kể cả harness chỉ đọc 1 file |
| **2. Skills** | hot/cold catalog trong `.agents/SKILLS.md` | fan-out hot skills; cold đọc theo đường dẫn | Claude Code, WorkBuddy, Antigravity đọc native; Cursor/Windsurf phải mở file tay |
| **3. Subagents & hooks** | 3 subagent cốt lõi (`code-explorer`, `slice-implementer`, `code-reviewer`), 10+ hook | convert frontmatter, chuẩn hoá payload | Antigravity + Claude Code có hook; OpenCode dùng permissions (sinh qua `sync-harnesses.mjs`) |

## OpenCode: guardrails bằng permissions, không phải hooks

OpenCode V2 không đọc `.agents/hooks.json`. Port 16 hook thành plugin sẽ thêm
300–400 ms cho **mỗi** tool call — đúng thứ lane split đang cố bỏ. Vì vậy repo
dùng permission rules native trong `.opencode/opencode.json`:

| Guardrail | Rule |
| --- | --- |
| Không tự commit/push | `shell: git commit *` / `git push *` → `ask` |
| Không bỏ qua hook git | `shell: git commit *--no-verify*` → `deny` |
| Không force-push | `shell: git push *--force*`, `git push -f *` → `deny` |
| Không ghi private key | `edit: *.pem`, `*.key` → `deny` |
| Cẩn trọng với `.env` | `edit: *.env`, `*.env.*` → `ask` (trừ `*.env.example`) |
| Không sửa `.git/` | `edit: .git/*` → `deny` |
| Cài dependency có kiểm soát | `shell: npm install *`, `pnpm add *`, `yarn add *` → `ask` |

Ưu: 0 ms, chặn ở tầng tool, không phụ thuộc model. Nhược: chỉ diễn đạt được luật
theo action + resource (path/command prefix), không thay được hook đọc nội dung
file như `secret-leak-blocker`. Với nội dung file, dựa vào `AGENTS.md` + review.

Muốn đủ bộ hook? Chạy trên Antigravity hoặc Claude Code — đừng port sang OpenCode.

## Điều gì suy giảm ở harness yếu

- **Không có hooks** (Cursor, Windsurf, Copilot; OpenCode chỉ có permissions):
  mất lớp ép luật bằng code — chặn `--no-verify`, chặn commit lên `main`, chặn
  secret trong nội dung file. Luật vẫn còn trong `AGENTS.md` nhưng chỉ ở mức "model
  nên tuân theo". Bù lại bằng CI hoặc git hook native của repo.
- **Không có subagent** (Copilot, Cursor tuỳ phiên bản): pipeline chạy tuần tự
  trong một context. Vẫn đúng, chỉ tốn token hơn.
- **Không tự nạp skill**: model phải được bảo đọc một file cụ thể. Mở
  `.agents/SKILLS.md`, chọn một dòng, rồi đọc đúng `SKILL.md` đó. Con trỏ
  trong adapter đã ghi đường dẫn nên vẫn hoạt động.

## Thêm một harness mới

Mở `.agents/scripts/sync-harnesses.mjs`, thêm một entry vào object `adapters`:

```js
myTool() {
  writeGenerated("PATH_TOOL_READS", `${MARKER}\n# ...\nRead \`AGENTS.md\` ...`);
}
```

Rồi thêm tên vào `ALL`. Không cần sửa chỗ nào khác — đó là toàn bộ chi phí mở rộng.

## Kỹ năng mở rộng & bảo toàn pack cũ

UAW vận hành như một workflow engine thuần, không còn duy trì kho
`optional-stack-skills` hay `.agents/catalog.json`. Các dự án cũ đã cài pack
trước đây vẫn được giữ nguyên toàn bộ file trên đĩa theo chính sách Zero
Deletion và được báo `unavailable` ở nguồn khi cập nhật. Khi cần kỹ năng chuyên
biệt theo stack, cài theo chuẩn Agent Skills mở (`agentskills.io`) vào
`.agents/skill-library/` (cold) hoặc `.agents/skills/<name>/` (hot) và chạy lại
`build-skill-index.mjs`.

## Auto-checkpoint khi đứt phiên (`/command-resume`)

`checkpoint-recorder.js` chạy trên sự kiện `PostToolUse` (ghi file / chạy lệnh)
và `Stop` (gồm cả `ERROR` / `MAX_TOKEN_BUDGET_EXCEEDED`), được `install-hooks.js`
ánh xạ sang `PostToolUse` và `Stop` trên Claude Code. Trên harness không có
hook, `node .agents/scripts/checkpoint.mjs status` vẫn tự ghép trạng thái từ
`.specify/metrics/active.json`, `.specify/features/*/tasks.md`, `.agents/handoffs/`
và `git status`.

## Bảo trì

- Sửa luật → sửa **`AGENTS.md`**, không sửa file adapter.
- Sửa xong chạy lại `sync-harnesses` (hoặc `install.sh`) để đồng bộ spokes.
- `.agents/harness-manifest.json` cùng metadata sinh lại ghi bằng chứng sở hữu
  và hash/đích link thực sự đã ghi. `--clean` cũng phải kiểm tra bằng chứng này.
- Marker không chứng minh file chưa sửa. Copy được cập nhật theo từng file; file
  tùy chỉnh, link user đổi và file chưa xác minh được giữ và báo rõ.
- Cài/cập nhật pack trước khi dựng index → adapter → hooks. Lỗi hoặc thiếu Node
  phải được báo là chưa hoàn thành; xem [hướng dẫn cập nhật](smart-update-guide.md).

## Token Budget & Hook Latency

Every harness injects the hot skill index (`name` + `description` from
`.agents/skills/`) and `AGENTS.md` on every request. Keep the hot set ≤ 12
skills (`--check` fails above that); all specialized workflows live cold in
`.agents/skill-library/` and cost zero discovery tokens until read via
`.agents/SKILLS.md`.

- **Text-size estimate only:** `measure-skill-index.mjs` and `eval-context.mjs`
  estimate size via `chars ÷ 4`, not actual model tokens, cache behavior, billed
  usage, or guaranteed monetary savings.
- **MCP schema cost:** Enable MCP servers per project, never globally. Keep
  `inheritMcp: false` on read-only subagents (`code-explorer`, `code-reviewer`)
  so tool schemas are not inherited unnecessarily.
- **Hook latency:** On `run_command`, `run-command-dispatcher.js` consolidates
  the `PreToolUse` `run_command` guardrails into one Node.js process instead of
  spawning six/seven separate processes per command. Never let hooks reach the
  network (`auto-format-on-edit.js` uses local `prettier` or `npx --no-install`).

```bash
node .agents/scripts/build-skill-index.mjs          # regenerate .agents/SKILLS.md
node .agents/scripts/build-skill-index.mjs --check  # fail on drift or hot-set bloat
node .agents/scripts/measure-skill-index.mjs        # print estimated index cost
node .agents/scripts/check-framework.mjs            # static schema, link, orphan & syntax gate
node .agents/scripts/eval-context.mjs --fail-on-trim # T1-T7 routing & Context ROI audit
node .agents/scripts/verify-fast.mjs                # parallel verification loop
```
