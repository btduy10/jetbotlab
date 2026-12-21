# Đề ôn tập cuối kỳ 1 (công khai)

Gói `goi-de-on-tap.json` có 1 bài: **Đề ôn tập cuối kỳ 1 · Đi theo đường dẫn** (mã `on-tap-hk1`) và sa bàn **Thử thách 1 · Khúc cua phải**.

- Bài **không ẩn**: ai mở jetbot.robolab.io.vn cũng thấy trong **Bài mẫu → nhóm Thử thách**, không cần đăng nhập hay vào lớp.
- Cùng dạng với đề kiểm tra thật (thu dữ liệu → huấn luyện → chạy mô hình, thang điểm 2 / 1,5 / 1,5 / 4 / 1) nhưng khác sa bàn và tên thư mục (`on_tap_xy`, `on_tap_model_optimized.pth`), không lộ đề thật.
- Tiêu chí tự đo trên sa bàn: về ô ĐÍCH xanh lá, trong 60 giây.

## Đưa lên hệ thống
1. Đăng nhập trang Giáo viên (/admin) → tab **Bài học** → **Nhập gói…** → chọn `goi-de-on-tap.json`.
2. Hộp xác nhận báo "Sẽ thay bản đang có: sa bàn Thử thách 1 · Khúc cua phải": bấm OK (sa bàn trong gói giống hệt bản đang có).
3. Muốn chấm điểm thì giao bài như bình thường, chọn "Điểm theo từng câu /10" với `2; 1,5; 1,5; 4; 1`. Không giao thì học sinh vẫn tự luyện được.

Tạo lại gói: `pack-ontap.js` (lấy Bài 14, Bài 15 trong `lessons.js` và phần chạy của Thử thách 1).
