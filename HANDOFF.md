# Handoff – TCIT assessment demo

## Ý định

Một URL tĩnh chứa ba route assessment độc lập, dùng lại shell, điều hướng section, rubric, draft localStorage, kết quả và submission contract. Mỗi instrument giữ nguyên logic workbook nguồn; không tạo methodology tích hợp.

## Trạng thái hiện tại

- Frontend Vite/React/TypeScript đã scaffold.
- JSON question config và `apps-script/InstrumentManifest.gs` đã sinh từ workbook bằng extractor.
- Apps Script append-only và tài liệu setup đã có, nhưng chưa deploy.
- `SCRIPT_URL` mặc định rỗng, demo mode không ghi dữ liệu.
- GitHub Pages workflow chỉ chạy thủ công.
- Đã chạy `npm run validate:data`, `npm run test:run` và `npm run build` thành công.
- Chưa chạy smoke test có ghi Google Sheet.

## Map chính

| Nhóm | File | Vai trò |
|---|---|---|
| App shell | `src/App.tsx`, `src/components/AppShell.tsx`, `src/components/Sidebar.tsx` | Hash routes và navigation |
| Assessment UI | `src/components/AssessmentPage.tsx`, `QuestionCard.tsx`, `ReviewPage.tsx`, `ResultsPage.tsx` | Luồng câu hỏi, review, kết quả |
| Logic | `src/lib/scoring.ts`, `validation.ts`, `draft.ts`, `submit.ts` | Điểm, validation, draft, payload |
| Generated data | `src/data/instruments/*.json` | Nguồn runtime từ workbook |
| Extractor | `scripts/extract-instruments.py` | Read-only extraction và invariant gate |
| Apps Script | `apps-script/Code.gs`, `InstrumentManifest.gs` | Validate, recalculate, append batch |

## Số liệu instrument từ workbook

| Instrument | Section | Câu | Thang | Tab raw |
|---|---:|---:|---|---|
| ESMS | 9 | 53 | 0–5 | `ESMS_Raw` |
| GPAS | 9 | 30 | 1–5 | `GPAS_Raw` |
| TCCS | 10 | 31 | 1–5 | `TCCS_Raw` |

Spec ghi GPAS 29 và TCCS 30, nhưng workbook canonical thực tế có thêm một câu ở mỗi instrument và cả hai câu đều có score validation/rubric. Implementation giữ dữ liệu workbook; nếu muốn đổi số liệu phải có quyết định mới và chạy lại extractor/test.

## Data contract

Frontend gửi `submit_assessment` với `submission_id`, `instrument_id`, `schema_version`, `completed_rounds` và một answer cho mỗi question. Backend kiểm tra exact question set, score bounds, round completeness, evidence limits, URL protocol, honeypot, payload ceiling và duplicate submission ID. Mỗi round ghi một row cho mỗi câu với common 16-column header.

## Ranh giới an toàn

Demo không có authentication, authorization, SSO, RLS, upload file, Drive storage, audit trail production, backup hoặc approval workflow. Không đưa evidence bí mật của TCIT vào demo. Token frontend public và chỉ là demo hygiene.

## Bước thủ công tiếp theo

Sau khi Shiba duyệt: tạo ba raw tabs, triển khai bound Apps Script theo `apps-script/SETUP.md`, đặt URL/token ở build environment, gửi một payload dummy hoàn chỉnh cho từng instrument, kiểm tra đúng 53/30/31 rows và 16 columns, rồi gửi lại cùng `submission_id` để kiểm tra duplicate không ghi thêm.
