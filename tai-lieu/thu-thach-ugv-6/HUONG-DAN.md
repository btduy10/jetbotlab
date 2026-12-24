# Thử thách 6 · UGV Challenge (2 khúc cua): hướng dẫn giáo viên

Bài dạy 45 phút theo outline *UGV Challenge_Outline 45 phut_EN-VI_v2*. **Mô hình bám đường có sẵn**, học sinh chỉ làm 3 bước cho **mô hình tránh vật cản**: **Thu thập dữ liệu → Đào tạo → Chạy**.

## 1. Đưa bài lên hệ thống (1 phút)

1. **Trang Giáo viên** → tab **Bài học** → **Nhập gói…** → chọn **`goi-thu-thach-6-ugv.json`** → **OK**.
   Có ngay sa bàn **"Thử thách 6 · UGV Challenge (2 khúc cua)"** và bài **"Thử thách 6 · UGV Challenge: bám đường + tránh vật cản"** (nhóm **Thử thách** ở đầu danh sách Bài mẫu, ai cũng mở được).
2. Muốn chấm theo lớp: tab **Lớp học** → chọn lớp → **Giao bài** → Thử thách 6.
3. Bấm **Xem ↗**, chạy thử trọn 3 bước trên một máy học sinh và bấm giờ phần đào tạo (outline: *Chuẩn bị trước giờ học*).

**Chấm tự động:** robot tới **ô ĐÍCH xanh lá** với **0 va chạm** → ★ đạt tiêu chí. Không giới hạn thời gian.

**Cách robot tránh vật cản (ô 3.5): chạy vòng qua.** Mô hình tránh vật cản báo *blocked* và vật cản gần hơn `START_DIST` → **lidar** đo vị trí vật cản một lần → robot chạy theo **vòng tròn** quanh vật cản (dùng encoder + IMU), về phía ngược với vật cản → quay về phía đường đủ `RETURN_ANGLE` độ thì **nhập lại đường và chạy tiếp về phía trước**. Không cần lấy vật cản ra. Ba hằng số để học sinh tinh chỉnh: `START_DIST` (bắt đầu vòng khi cách bao xa), `RADIUS` (vòng rộng bao nhiêu), `RETURN_ANGLE` (quay về bao nhiêu độ mới nhập đường).

> **Đã nhập gói bản cũ (trước 24/12/2026)?** Bản cũ có lỗi robot quay đầu chạy về vạch xuất phát. Nhập lại gói mới, rồi học sinh mở lại bài và **chạy lại Bước 0** (mô hình bám đường cũng được thay).
>
> Ô ĐÍCH nằm ngay sau vạch xuất phát, nên robot quay đầu chạy ngược về vẫn được chấm tới đích. Khi chấm, nhìn vệt chạy: phải đủ một vòng, qua cả 4 vật cản.

**Điều kiện chạy:** ô 3.5 đếm ảnh trong `dataset_ugv6`. Chưa đủ **20 ảnh free và 20 ảnh blocked** thì robot **không chạy** và ô báo còn thiếu bao nhiêu (áp dụng cả khi dùng mô hình dự phòng). Muốn đổi mức: sửa `MIN_IMAGES` ở cuối ô 3.5.

**Ảnh mẫu blocked / free** (chụp từ camera robot, có sẵn trong bài ở Bước 1):

![Ảnh mẫu](anh-mau-blocked-free.jpg)

## 2. Sa bàn

![Sa bàn](tt6-ugv.png)

- Sa bàn 4,0 × 2,4 m, đường kín dài khoảng 8,0 m nằm **chéo** sa bàn: **khúc cua rộng** bên trái (bán kính 0,6 m), **khúc cua gấp** bên phải (0,42 m), và một **đoạn cong vào – ra** (chữ S, lệch 28 cm) trên đoạn đường phía dưới. Khác sa bàn Thử thách 4 (không có nhánh nối).
- **XUẤT PHÁT** ở đoạn thẳng trên, chạy **theo chiều kim đồng hồ**. **Ô ĐÍCH** nằm ngay sau vạch xuất phát: robot phải chạy **trọn một vòng** mới tới.
- **4 vật cản** (hộp cam): đoạn thẳng trên, cuối khúc cua gấp, sau đoạn cong vào – ra, đầu khúc cua rộng.

## 3. Cấu trúc bài (theo tiến trình 45 phút)

| Phút | Hoạt động | Trong notebook |
|---|---|---|
| 0–8 | Khởi động, giới thiệu thử thách (CP1–CP3) | Ô đầu: hai mô hình, nhiệm vụ, ba bước, vai trò |
| — | (1 lần, vài giây) | **Bước 0:** ghi sẵn `path_following_model_optimized.pth` |
| 8–17 | **Bước 1 · Thu thập dữ liệu** (CP4) | 1.1 thư mục `dataset_ugv6`, nút **add blocked / add free**; 1.2 hiện camera, **bảng ví dụ ảnh đúng** cho từng nhãn. **≥ 20 ảnh free và ≥ 20 ảnh blocked**, bằng nhau |
| 17–25 | **Bước 2 · Đào tạo** (CP5 trong lúc chờ) | 2.1–2.5 → `collision_model_optimized.pth`; **2.6 mô hình dự phòng** |
| 25–33 | **Bước 3 · Chạy** (CP6) | 3.1–3.7: nạp hai mô hình, thanh trượt, bảng *hiện tượng → cách sửa*, chạy vòng qua vật cản, tự dừng ở ĐÍCH, bảng ghi lượt chạy |
| 33–41 | **Lượt chạy thử thách** | Luật chạy + rubric 20 điểm |
| 41–45 | **Suy ngẫm và mở rộng** (CP7) | Mẫu câu chia sẻ, 2 câu mở rộng |

## 4. Mô hình có sẵn và mô hình dự phòng

- **Bước 0** ghi mô hình bám đường đã đào tạo sẵn trên sa bàn này (1000 ảnh, 80 epoch, có cả ảnh khi robot lệch xa và đang quay về đường).
- **Ô 2.6 (dự phòng)**: mô hình tránh vật cản của giáo viên. Chỉ cho nhóm chạy khi **đến phút 25 chưa đào tạo xong** (outline, Hoạt động 4); nhóm ghi rõ vào handout. Mô hình dự phòng đạt độ chính xác khoảng 0,9; nếu robot tránh nhầm khi đường trống, tăng **blocked threshold** lên 0,6.
- Ô 3.5 dùng `Lidar`, `IMU`, `Encoder` của JetBot Lab. Trên JetBot thật cần có lidar và thư viện tương ứng.
- Tệp `.pth` trên JetBot ảo là mô hình của mô phỏng, **không dùng được trên JetBot thật** (và tệp `.pth` của JetBot thật cũng không chạy được trên JetBot ảo). Trên JetBot thật dùng tệp `path_following_model_optimized.pth` có sẵn, bỏ qua Bước 0.
- Bước 0 và ô 2.6 cần bản JetBot Lab có sửa lỗi ngày 22/12/2026 (nhận tệp mô hình ghi bằng `open(...)`). Nếu trang chưa cập nhật mà Bước 0 báo lỗi: mở bảng **Tệp** → **Tải lên** → chọn tệp **`path_following_model_optimized.pth`** trong thư mục này.

## 5. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| 3.5 báo **CHƯA ĐỦ ẢNH, robot không chạy** | Quay lại 1.2 chụp cho đủ 20 free + 20 blocked, đào tạo lại (Bước 2), chạy lại 3.5 và 3.6. |
| 2.1 báo 0 ảnh | Chưa chạy 1.1, 1.2 hoặc chưa bấm **add blocked / add free**. |
| 3.1 báo không có `path_following_model_optimized.pth` | Chưa chạy **Bước 0**. |
| Robot **vòng ra ngay ở vạch xuất phát** | Mô hình báo *blocked* nhầm: nhìn thanh **blocked**; thu thêm ảnh **free** ở chỗ đó (và vật cản ở xa), đào tạo lại; hoặc tăng nhẹ **blocked threshold**. |
| Robot **vòng ra ở khúc cua** khi đường trống | Thiếu ảnh **free** ở khúc cua, nhất là khi robot hơi lệch về mép đường. |
| Đã lấy vật cản ra mà robot tới **đúng chỗ đó vẫn vòng tránh** | Ảnh *blocked* chỉ chụp ở 4 chỗ cố định nên mô hình học thuộc khung cảnh. Dùng **Sửa vật cản** dời vật cản đi nhiều chỗ khi chụp *blocked*; chụp thêm *free* ngay tại chỗ vật cản đã lấy ra. |
| Robot **đâm thẳng vào vật cản** (không tránh) | Ảnh *blocked* chụp quá sát hoặc quá ít; chụp lại khi đầu robot cách vật cản 10–30 cm; giảm **blocked threshold**. |
| Robot **quệt vật cản khi vòng** | Tăng nhẹ `RADIUS` ở ô 3.5 (0.25 → 0.27; lớn hơn nữa thì đụng thành sa bàn). |
| Qua vật cản mà robot **không nhập lại đường** | Kiểm tra đã chạy lại **Bước 0** của bản mới; tăng `RETURN_ANGLE` (40 → 50). Băng ngang qua đường thì giảm. |
| Robot **lệch khỏi đường ở khúc cua gấp** | Giảm **speed gain**, tăng nhẹ **steering gain**. |
| Robot **dao động** qua lại vạch giữa | Giảm **steering gain**. |
| Đã dời / lấy vật cản khi chụp ảnh, lượt chạy thiếu vật cản | Bấm **Khôi phục** (thanh trên sa bàn), rồi **Về xuất phát**. |
