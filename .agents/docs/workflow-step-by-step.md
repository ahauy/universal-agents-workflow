# Quy Trình Làm Việc Từng Bước (Practical Workflow)

> Cẩm nang thao tác thực tế: gõ lệnh gì, AI làm gì, cổng kiểm soát ở đâu.
> Luật gốc là [`AGENTS.md`](../../AGENTS.md); chi tiết từng stage ở
> [`pipeline-detail.md`](pipeline-detail.md).

**Checkpoint nghiệp vụ trước triển khai · Fast cho hành vi hiện có đã rõ · Full khi có trigger.**
Chỉ hỏi khoảng trống trọng yếu; khi chạm trigger thì escalate một lần rồi đi tiếp.

---

## Bước 0 — Từ dự án chỉ có Product Backlog

Trong dự án đã cài UAW, nhập `/skill-setup` để AI đọc stack thực tế và đề xuất
thiết lập. **Bạn duyệt** skill/rules, chế độ Git và lựa chọn còn thiếu; lựa chọn
đã xác nhận được dùng lại. Không tự suy đoán stack nếu dự án chưa có code.

Tiếp theo gửi: **“Rà Product Backlog hiện có, chỉ hỏi yêu cầu còn thiếu.”**
Nếu cần tạo/cập nhật, dùng `/generate-backlog`. **Bạn xác nhận** mục tiêu, người
dùng, phạm vi, rule và AC mới/thay đổi trước khi AI ghi backlog. Backlog đã đủ
thì tái sử dụng; không bắt buộc viết thêm BRD/PRD/SRS.

Khi có code, README ghi cách chạy/kiểm tra; CONTEXT bổ sung thuật ngữ cần thiết.
Requirements/spec/plan/tasks chỉ theo Full lane; ADR chỉ khi có quyết định quan trọng.
Các slash command trong tài liệu là yêu cầu gửi trong chat AI, không phải lệnh
shell; nếu harness không hiển thị, yêu cầu AI áp dụng skill tương ứng.

## Bước 1 — Chọn làn

- **Bạn làm**: đưa yêu cầu (ticket, mô tả, hoặc `/continue`).
- **AI chạy**: `intake-classifier` — checkpoint: mục tiêu, hành vi, scope, bằng chứng, điểm chưa rõ và AC; dùng lại câu trả lời đã xác nhận.
- **Mặc định**: Fast cho hành vi hiện có đã rõ, phạm vi gọn, không có trigger. Checkpoint giữ trong chat; research chỉ đọc không cần lặp pipeline BA.

### Trigger escalate (chỉ cần 1)

| # | Trigger |
| --- | --- |
| T1 | Diff dự kiến > 250 dòng hoặc > 8 file |
| T2 | Đổi schema breaking, hoặc migration có rủi ro mất dữ liệu |
| T3 | Auth, phân quyền/RBAC, billing/payment, PII |
| T4 | Entity/service/public API contract mới |
| T5 | Story roadmap đánh dấu `[!]` |
| T6 | Bạn gõ `/full` hoặc yêu cầu enterprise/audit-grade |
| T7 | Hành vi nghiệp vụ mới/chưa rõ, rule/default/AC trọng yếu chưa xác nhận |

AI phải nói rõ làn + trigger trước khi làm. Nếu bạn ép ngược lại, AI làm theo bạn
và ghi override, không tự đổi.

## Fast lane (mặc định)

Một context duy nhất, không feature folder, không subagent.

1. **Đọc trước khi viết**: file liên quan, test hiện có, thuật ngữ trong `CONTEXT.md`.
2. **Plan ≤ 5 dòng** ngay trong chat: file, cách làm, test, rủi ro.
3. 🔴 **Red**: viết test fail (hoặc reproduce bug) và chạy.
4. 🟢 **Green**: code tối thiểu, chạy test vừa viết.
5. **Verify**: test/lint/typecheck của vùng vừa chạm.
6. **Self-check**: `SECURITY` · `SPEC_FIDELITY` · `RELIABILITY`. Không mở context
   reviewer riêng.
7. **Đóng**: cập nhật checkbox roadmap và chạy
   `node .agents/scripts/metrics.mjs end`. Commit chỉ khi bạn yêu cầu.

`test-plan.md` chỉ xuất hiện khi task cần > 3 test case. Không tạo `baseline.md`,
`00-intake.md`, `CHANGELOG.md`, `context-pack.md`.

Giữa task nếu chạm trigger: announce `Escalating to Full lane: <T#>`, tạo folder,
ghi trigger vào `00-intake.md`, đi tiếp từ Bước 2. **Một chiều**, không hạ cấp lại.

## Bước 2 — Domain Baseline (Full lane)

Sáu stage; chỉ hỏi phần nghiệp vụ còn thiếu, không hỏi lại bằng chứng đã duyệt. Không giới hạn tổng số câu hỏi.

1. **`elicitation-interview`** — 🛑 **AI dừng lại phỏng vấn bạn**, 2–3 câu mỗi đợt,
   phủ 6 trụ cột: RBAC, state machine, luật nghiệp vụ/công thức, workflow & edge
   case, dữ liệu & riêng tư, UX/NFR. Neo vào AC trong roadmap, không hỏi lại cái
   AC đã trả lời.
2. **`domain-modeling`** — gộp cả gap analysis (AS-IS/TO-BE). Sinh ma trận RBAC,
   state diagram Mermaid, `BR-<SLUG>-###`, ERD. Cập nhật `CONTEXT.md` + `adr/`.
3. **`risk-contradiction-scanner`** — kiểm tính nhất quán nghiệp vụ trước baseline; chưa phân tích spec/plan/tasks chưa tồn tại.
   Quét mâu thuẫn logic, deadlock trạng thái, phá vỡ tương thích; lập `RISK-`;
   khoá scope MoSCoW kèm danh sách **Won't-Have**.
4. **`spec-writer`** — **một** file `requirements.md` 4 section (bối cảnh KD · hành vi
   SP · `REQ-###` · `US-###` Given-When-Then). Bản BRD/PRD/SRS/user-stories chỉ được
   **render** ra `exports/` khi có khán giả thật.
5. **`spec-validator`** — kiểm IEEE 29148, 8 tiêu chí mỗi REQ/US, dựng ma trận
   truy vết. Tối đa 2 vòng lặp sửa.
6. **`handover`** — duyệt cổng, đánh dấu `baseline.md` = `SIGNED-OFF v1.0`, thêm
   section Dev Handover Brief ngay trong file đó.

- 🛑 **Gate 1 — bạn duyệt baseline nghiệp vụ**: sau khi xem phạm vi, rule, AC và
  rủi ro, có thể trả lời “Mình duyệt baseline.” AI chỉ ghi SIGNED-OFF sau xác nhận
  này; chưa duyệt thì không có spec kỹ thuật, không có code.

## Bước 3 — Spec kỹ thuật & Kế hoạch (Full lane)

- **AI chạy**: `technical-spec` → `implementation-plan` (kèm `codebase-design`) →
  `task-breakdown` → `technical-consistency-review` sau khi có đủ spec/plan/tasks.
- **Kết quả**: `spec.md`, `plan.md`, `tasks.md`; data-model/contracts chỉ khi cần.
- 🛑 **Gate 2**: bạn duyệt `plan.md` + `tasks.md`.
  Ví dụ: “Mình duyệt plan và tasks ở Gate 2, bạn triển khai.” Gate 1 không thay
  thế Gate 2; dùng lại xác nhận phù hợp đã có, không hỏi lại cùng quyết định.

## Bước 3.5 — Scaffold (Full lane, chỉ greenfield)

- **AI chạy**: `scaffold-architecture` — **chỉ khi repo chưa có cấu trúc**. Repo đã
  có layout thì bỏ qua.
- Khi chạy: hỏi bạn chọn blueprint (C4 Layered / Hexagonal / Feature-Based), ghi
  `adr/ADR-ARCH-001`, cập nhật Module Map trong `CONTEXT.md`.

## Bước 4 — TDD theo lát cắt (Full lane)

- **AI chạy**: `implementation-orchestrator` → dev agent → `build-resolver`.
- Chia slice theo tầng phụ thuộc; **slice độc lập chạy song song**, chỉ serialize
  khi slice này ăn output của slice kia.
- Một dev cho một slice liền mạch (Data+Logic+API), UI tách riêng. Không chia thành
  4 micro-subagent.
- Trước mỗi lần dispatch: ghi `context-pack.md` (≤ 150 dòng) để subagent đọc pack
  thay vì cả chuỗi spec.
- Vòng TDD: `test-plan.md` (`US-` → `TC-###`) → 🔴 Red → 🟢 Green → 🔵 Refactor.
- Lỗi build → `build-resolver`; bug khó/flaky → `diagnosing-bugs`.

## Bước 5 — Review đối kháng (Full lane)

- **AI chạy**: `code-reviewer` với **2 pass**:
  - Pass A: chuẩn & bảo mật (injection, secret, authz, type safety, async).
  - Pass B: độ khớp spec (`REQ-`/`BR-`, chuyển trạng thái, từ vựng `CONTEXT.md`).
  - Pass C (chống over-engineering) **chỉ khi diff > 300 dòng**.
- `ui-ux-reviewer` **chỉ chạy khi diff chạm file UI**.
- **4 quy tắc dừng**: tối đa 3 vòng · vòng 2–3 chỉ xem diff mới · gom bug theo 5
  nhóm · ID cố định, không báo lại bug đã `[RESOLVED]`/`[ACCEPTED]`.
- 🛑 **Gate 3**: không còn lỗi `Critical`.

## Bước 6 — Tài liệu (Full lane)

- `tech-doc-architect`: `docs/features/<slug>/README.md` + cập nhật index. Chỉ tạo
  ADR khi kiến trúc thay đổi thật.
- `user-guide`: **khi được yêu cầu hoặc được chọn cho tài liệu release**; viết hướng dẫn văn bản, không có bước chụp ảnh hay chạy ứng dụng bắt buộc.
- `agent-evaluator`: không nằm trong đường giao mặc định; chỉ gọi khi cần đánh giá lại workflow.

## Bước 7 — Đẩy mã (cả 2 làn, chỉ khi bạn gõ lệnh)

- `/command-git-push` → chia modular commit theo tầng: `docs(spec)` →
  `feat(shared-types)` → `feat(api)` → `feat(ui)` → `docs`, xuất PR brief tiếng Anh.
- **Không auto-rebase.** Nếu branch phân kỳ hoặc có conflict, AI dừng và báo bạn.
- Không bao giờ `--force` khi chưa được lệnh.
- Đóng task bằng `node .agents/scripts/metrics.mjs end`; xem lại bằng
  `node .agents/scripts/metrics.mjs report` sau mỗi 10 task.

Bạn gọi `/command-git-push` là cho phép commit/push; không đồng nghĩa cho phép
merge PR hay deploy. Trước đó, Gate 3 (review) và Gate 4 (tài liệu Full) do AI
kiểm tra, không thêm hai lượt duyệt thủ công. Fast không có Gate 1/2 hay bộ hồ
sơ Full; câu hỏi trọng yếu vẫn phải được làm rõ trước khi triển khai.

---

## Hộp cứu hộ

| Tình huống | Gõ gì | Skill |
| --- | --- | --- |
| Không biết bước tiếp theo | `bước tiếp theo?` | `skills-index` |
| AI nói khó hiểu | `/wait-what` | `wait-what` |
| Cần hỏi stakeholder | `tạo khảo sát` | `to-questionnaire` |
| Bài toán quá lớn, mờ mịt | `lập bản đồ quyết định` | `wayfinder` |
| Sắp đầy context window | `/handoff` | `handoff` |

## Phát hành và xác nhận production — khi có release

Task/story xong là **DEV_COMPLETE**, không đồng nghĩa đã deploy. Các bước sau
chạy theo release, không lặp cho từng `/continue`. Luật chi tiết nằm trong
[production lifecycle](production-lifecycle.md); chỉ đọc phần đang cần.

### 1. Chuẩn bị — chưa deploy

Gửi: **“Chuẩn bị release v1.0.0: kiểm tra readiness, lập OPERATIONS và hồ sơ
release; chưa deploy.”** Hiện không có lệnh `/release` hay `/deploy`.

AI tái sử dụng bằng chứng đúng candidate/môi trường/cấu hình, kiểm tra CI/build/
test, staging hoặc phương án đã thống nhất, UAT theo AC, cấu hình/secret reference
và migration/backup/phục hồi khi áp dụng. **Bạn xác nhận** hosting, môi trường,
thủ tục, người phụ trách và quyết định còn thiếu; không phải duyệt lại điều đã rõ.
Nghiệm thu nghiệp vụ theo cách đã thống nhất. Không lưu giá trị secrets vào tài liệu.

Hai hồ sơ dùng lại: `docs/OPERATIONS.md` ghi quy trình vận hành ổn định, còn
`docs/releases/<version>.md` ghi bằng chứng của từng release. Tạo từ
[operations template](../../.specify/templates/operations-template.md) và
[release template](../../.specify/templates/release-template.md) chỉ khi thiếu;
nếu đã có thì sửa đúng phần liên quan, giữ nội dung tùy chỉnh và các lần thử trước.

Chỉ ghi **RELEASE_READY** khi kiểm tra bắt buộc đã đạt. Thiếu/fail/skipped thì
BLOCKED; N/A cần lý do áp dụng thật. Không được chấp nhận lỗi Critical; High phải
được sửa hoặc bạn chấp nhận rủi ro cụ thể, không thay thế một kiểm tra bắt buộc.

### 2. Bạn cho phép triển khai đúng phiên bản và môi trường

Khi RELEASE_READY còn hiệu lực, gửi: **“Triển khai release v1.0.0, candidate
`<commit/artifact>`, lên `<môi trường production>` theo hồ sơ đã duyệt.”**
Thay các phần trong ngoặc bằng thông tin thật. AI kiểm tra quyền khớp candidate,
môi trường và thao tác; dùng lại ủy quyền tương ứng đã có. Nếu phạm vi thay đổi
hoặc chưa đủ quyền thì hỏi đúng phần thiếu. Duyệt backlog, plan, push hoặc bản
cập nhật framework không phải quyền deploy; thay đổi làm mất hiệu lực bằng chứng
readiness phải được kiểm tra lại trước khi triển khai.

### 3. Xác nhận hoặc phục hồi

Sau deploy, AI chạy smoke/health, xem log/cảnh báo và kiểm tra dữ liệu/cấu hình
bắt buộc của candidate thật. Đạt đủ mới ghi **PRODUCTION_VERIFIED**; lệnh deploy
thành công một mình chưa đủ. Thiếu/skipped bằng chứng là BLOCKED; deploy hoặc
kiểm tra thất bại là FAILED, phải ghi trạng thái hệ thống thực tế.

Phục hồi theo thủ tục phù hợp đã xác nhận; không giả định migration đảo ngược
được hoặc revert code sẽ khôi phục dữ liệu. **Bạn duyệt thêm nếu thao tác phục hồi
vượt quyền đã cấp**. Chỉ ghi ROLLED_BACK khi trạng thái trước đã được khôi phục
và kiểm tra đạt; candidate thất bại không trở thành PRODUCTION_VERIFIED.

Nếu cần hướng dẫn người dùng, dùng skill `user-guide` (cold, on demand) để viết văn bản vào `docs/user-guides/<slug>.md`;
không bắt buộc sau mỗi story và không có quy trình screenshot. Không tự deploy
từ `/continue` hoặc git push.
