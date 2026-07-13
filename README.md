# TCIT ESG assessment demo

Demo tĩnh Vite/React cho ba công cụ đánh giá standalone của TCIT:

- `#/esms` – TCIT ESMS Assessment, 9 phần, 53 câu, thang 0–5.
- `#/gpas` – TCIT GPAS Readiness, 9 phần, 30 câu, thang 1–5.
- `#/green-port-tccs` – TCIT Green Port Assessment, 10 phần, 31 câu, thang 1–5.

Ba công cụ không cộng điểm chéo. Câu hỏi và rubric được sinh từ ba workbook canonical bởi `scripts/extract-instruments.py`; runtime chỉ đọc JSON đã commit. Workbook nguồn không bị sửa.

## Chạy local

```text
npm install
npm run validate:data
npm run test:run
npm run dev
```

Trên Windows nếu PowerShell chặn `npm.ps1`, dùng cùng các lệnh với `npm.cmd`.

Build production:

```text
npm run build
```

Mặc định `VITE_SCRIPT_URL` để trống, nên app chạy demo mode. Bản nháp lưu trong localStorage theo instrument và schema version. Khi gửi demo, payload được log trong browser console và không có request mạng.

## Dữ liệu và kết quả

Mỗi câu có rubric đầy đủ, một score tự đánh giá, một score đánh giá độc lập và ghi chú/URL bằng chứng dùng chung. Có thể hoàn thành một hoặc cả hai vòng; vòng đã bắt đầu nhưng chưa hoàn tất sẽ chặn gửi. ESMS chỉ hiển thị điểm 9 section vì workbook không định nghĩa điểm/phân loại tổng thể. GPAS và TCCS tính trung bình section và áp dụng band liên tục theo ngưỡng nguồn.

## Kết nối Google Sheet

Chỉ cấu hình sau khi duyệt smoke test. Xem `apps-script/SETUP.md` để tạo ba tab raw, dán header 16 cột, triển khai bound Apps Script và đặt `VITE_SCRIPT_URL`/`VITE_SCRIPT_TOKEN`. Token frontend là public demo token, không phải authentication production.

## GitHub Pages

Workflow `.github/workflows/deploy.yml` chỉ có `workflow_dispatch` cho đến khi Shiba duyệt lần deploy đầu tiên. Workflow chạy data validation, test và build trước khi upload `dist`.

## Lệch số lượng so với Spec

Khi chạy extractor ngày 13-07-2026, workbook canonical có 30 câu GPAS và 31 câu TCCS, trong khi Spec ghi lần lượt 29 và 30. Không bỏ câu để khớp Spec: mọi câu có data-validation và rubric đầy đủ đều được giữ. Config, Apps Script manifest, test và handoff dùng số liệu workbook thực tế.
