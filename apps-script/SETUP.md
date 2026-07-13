# Apps Script setup

Đây là endpoint bound vào một Google Spreadsheet. Demo không dùng `openById()`, không có endpoint đọc/sửa/xóa và chỉ append vào một trong ba tab raw.

## Cấu hình

1. Tạo một Google Spreadsheet mới.
2. Tạo ba tab đúng tên: `ESMS_Raw`, `GPAS_Raw`, `TCCS_Raw`.
3. Dán nội dung `header-row-raw.txt` vào ô A1 của cả ba tab.
4. Mở Extensions → Apps Script trong chính Spreadsheet đó.
5. Tạo hai file script và dán lần lượt `Code.gs` và `InstrumentManifest.gs`.
6. Đổi `CONFIG.TOKEN` trong `Code.gs` thành token demo do Shiba chọn. Token frontend là giá trị public, không phải cơ chế xác thực production.
7. Deploy → New deployment → Web app, chọn execute as tài khoản sở hữu script và quyền truy cập theo chính sách của Spreadsheet.
8. Điền URL web app vào biến build `VITE_SCRIPT_URL` và token vào `VITE_SCRIPT_TOKEN` khi build frontend.

Frontend gửi một POST `text/plain;charset=utf-8`. Apps Script validate toàn payload, tính lại điểm từ manifest và ghi một lần bằng `setValues()` dưới `LockService`.

## Kiểm tra không ghi dữ liệu

Để giữ demo mode, để trống `VITE_SCRIPT_URL`. Frontend sẽ không gọi mạng, hiển thị `Demo mode – data not saved` và log payload trong console.

## Smoke test có ghi dữ liệu

Chỉ thực hiện sau khi Shiba duyệt riêng. Dùng dữ liệu giả không nhạy cảm, gửi một round hoàn chỉnh cho từng instrument, kiểm tra lần lượt 53/30/31 dòng và 16 cột, sau đó gửi lại cùng `submission_id` để kiểm tra response duplicate và không phát sinh dòng mới. Nếu đổi manifest hoặc header, phải redeploy Apps Script và kiểm tra lại cả ba tab.
