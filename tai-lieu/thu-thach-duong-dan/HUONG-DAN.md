# Gói 3 thử thách "Đi theo đường dẫn"

## Cách dùng: một tệp, tải lên là xong

1. Mở **Trang Giáo viên** → tab **Bài học** (hoặc **Sa bàn**) → bấm **Nhập gói…**
2. Chọn tệp **`goi-thu-thach-duong-dan.json`** → bấm **OK** khi được hỏi.
3. Xong. Có ngay 3 sa bàn và 3 thử thách. Học sinh thấy trong danh sách bài; giáo viên giao bài như các bài khác (tab Lớp học → Giao bài).

Nhập lại gói lần nữa thì các mục cùng mã được **thay bằng bản trong gói**, không bị nhân đôi.

## Trong gói có gì

| Thử thách | Sa bàn | Đích | Thời gian tối đa |
|---|---|---|---|
| 1 · Khúc cua phải | 3,0 × 2,0 m: đường thẳng → cua phải quay đầu → đường thẳng | ô xanh lá | 60 giây |
| 2 · Đường uốn lượn | 3,2 × 1,8 m: cua trái → cua phải gắt → cua trái | ô xanh lá | 45 giây |
| 3 · Đường đua về đích | 4,0 × 2,8 m: đường dài ~8 m, nhiều khúc cua, các đoạn đường nằm sát nhau | ô xanh lá | 100 giây |

- Cấp độ 5 (Ứng dụng AI), loại **Thử thách**, chấm tự động: robot tới **ô ĐÍCH xanh lá** trong thời gian cho phép là **★ đạt tiêu chí**.
- Đường vẽ cùng kiểu sa bàn "Đường dẫn" của Bài 14–16 (nền xám, 2 vạch cam ở mép, vạch trắng đứt ở tim đường), nên camera và mô hình nhận ra giống bài gốc.
- Điểm xuất phát đã đặt sẵn ở vạch **XUẤT PHÁT**; bấm **Về xuất phát** là robot về đúng chỗ.

## Học sinh làm thế nào

Học sinh làm **sau Bài 14–16**. Mô hình học trên đường vòng cũ chỉ quen **cua trái**, nên phải:

1. Chạy thử mô hình ở thử thách, xem robot sai ở đâu.
2. Mở **Bài 14**, chọn sa bàn thử thách trong danh sách sa bàn, **thu thêm ảnh** ở đúng chỗ robot sai (ảnh mới cộng thêm vào `dataset_xy`).
3. Mở **Bài 15** huấn luyện lại, quay lại thử thách chạy.
4. Khi robot đi đúng, tăng **speed gain lên 0.15–0.20** để kịp giờ (ở 0.10 robot quá chậm).

## Đã kiểm tra

- Nhập gói trên trang Giáo viên: tạo đúng 3 sa bàn (có ảnh, điểm xuất phát) và 3 thử thách (notebook, sa bàn, tiêu chí); học sinh mở được, camera robot thấy đường.
- Robot lái đúng theo điểm trên tim đường (như học sinh bấm ở Bài 14), kể cả khi mô hình đoán lệch: về đích cả 3 sa bàn, lệch khỏi tim đường tối đa ~6 cm.

| Thử thách | speed gain 0.15 | speed gain 0.20 |
|---|---|---|
| 1 | ~49 giây | ~37 giây |
| 2 | ~38 giây | ~29 giây |
| 3 | ~89 giây | ~68 giây |

- **Chưa chạy trọn vòng thu ảnh → huấn luyện → chạy** trên máy kiểm thử (máy thiếu bộ nhớ, trình duyệt kiểm thử bị tắt giữa chừng). Giáo viên nên thử một lượt trước khi giao.
- Huấn luyện trong trình duyệt chậm khi nhiều ảnh: khoảng **100–150 ảnh**, tập trung ở chỗ robot hay sai, là vừa.

## Các tệp khác trong thư mục

`tt-*.png` (ảnh sa bàn) và `tt-*.ipynb` (notebook) là bản rời, chỉ cần khi muốn sửa riêng từng mục bằng form **+ Thêm sa bàn / + Thêm bài học**. Dùng tệp gói thì không cần đến.
