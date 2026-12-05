# Gói 3 thử thách "Đi theo đường dẫn"

## Cách dùng: một tệp, tải lên là xong

1. Mở **Trang Giáo viên** → tab **Bài học** (hoặc **Sa bàn**) → bấm **Nhập gói…**
2. Chọn tệp **`goi-thu-thach-duong-dan.json`** → bấm **OK** khi được hỏi.
3. Xong. Có ngay 3 sa bàn và 3 thử thách. Học sinh thấy trong danh sách bài; giáo viên giao bài như các bài khác (tab Lớp học → Giao bài).

Nhập lại gói lần nữa thì các mục cùng mã được **thay bằng bản trong gói**, không bị nhân đôi.

## Trong gói có gì

| Thử thách | Sa bàn | Kiểu đường | Thời gian tối đa |
|---|---|---|---|
| 1 · Khúc cua phải | 3,0 × 2,0 m: đường thẳng → cua phải quay đầu → đường thẳng | đường nhựa đen, vạch mép trắng, không vạch giữa, nền cát | 60 giây |
| 2 · Đường uốn lượn | 3,2 × 1,8 m: cua trái → cua phải gắt → cua trái | đường xám sáng, vạch mép xanh đậm, vạch giữa vàng đứt | 45 giây |
| 3 · Đường đua về đích | 4,0 × 2,8 m: đường dài ~8 m, nhiều khúc cua, các đoạn đường nằm sát nhau | nền tối, đường xám, vạch mép trắng, vạch giữa vàng liền | 100 giây |

- Cấp độ 5 (Ứng dụng AI), loại **Thử thách**, chấm tự động: robot tới **ô ĐÍCH xanh lá** trong thời gian cho phép là **★ đạt tiêu chí**.
- Mỗi sa bàn có **kiểu đường khác hẳn** đường cam–xám của Bài 14–16, nên mô hình học sinh đã huấn luyện ở Bài 15 **không nhận ra đường mới**: học sinh **bắt buộc** thu ảnh trên sa bàn thử thách rồi huấn luyện lại. (Nếu đường vẽ cùng kiểu cũ, mô hình cũ vẫn chạy được vì Bài 15 có lật ngang ảnh khi huấn luyện, nên biết cả cua trái lẫn cua phải.)
- Điểm xuất phát đã đặt sẵn ở vạch **XUẤT PHÁT**; bấm **Về xuất phát** là robot về đúng chỗ.

## Học sinh làm thế nào

Học sinh làm **sau Bài 14–16**:

1. Mở **Bài 14**, chọn sa bàn thử thách ở ô chọn sa bàn, **thu khoảng 60–100 ảnh** trải đều cả đường, thêm nhiều ở khúc cua (ảnh mới cộng thêm vào `dataset_xy`).
2. Mở **Bài 15** huấn luyện lại, quay lại thử thách chạy.
3. Robot sai ở đâu thì thu thêm ảnh đúng chỗ đó, huấn luyện lại.
4. Khi robot đi đúng, tăng **speed gain lên 0.15–0.20** để kịp giờ (ở 0.10 robot quá chậm).

## Đã kiểm tra

- Nhập gói trên trang Giáo viên: tạo đúng 3 sa bàn (có ảnh, điểm xuất phát) và 3 thử thách (notebook, sa bàn, tiêu chí); học sinh mở được, camera robot thấy đường.
- Robot lái đúng theo điểm trên tim đường (như học sinh bấm ở Bài 14), kể cả khi mô hình đoán lệch: về đích cả 3 sa bàn, lệch khỏi tim đường tối đa ~6 cm.

| Thử thách | speed gain 0.15 | speed gain 0.20 |
|---|---|---|
| 1 | ~49 giây | ~37 giây |
| 2 | ~38 giây | ~29 giây |
| 3 | ~89 giây | ~68 giây |

- Ô **"6. Về đích thì tự dừng"**: robot tới ô xanh thì gỡ hàm lái, dừng động cơ, in "Về đích! Robot đã dừng."; lượt chạy được chấm **đạt** (tới ô xanh, đúng giờ).
- **Chưa kiểm chứng được** trên máy kiểm thử: (1) mô hình chỉ học đường cũ có thật sự không đi được đường mới; (2) vòng thu ảnh → huấn luyện → chạy trên sa bàn mới. Giáo viên nên thử một lượt: chạy thử thách bằng mô hình cũ trước (robot nên lạc đường), rồi thu ảnh trên sa bàn mới, huấn luyện lại và chạy.
- Huấn luyện trong trình duyệt chậm khi nhiều ảnh: khoảng **100–150 ảnh**, tập trung ở chỗ robot hay sai, là vừa.

## Các tệp khác trong thư mục

`tt-*.png` (ảnh sa bàn) và `tt-*.ipynb` (notebook) là bản rời, chỉ cần khi muốn sửa riêng từng mục bằng form **+ Thêm sa bàn / + Thêm bài học**. Dùng tệp gói thì không cần đến.
