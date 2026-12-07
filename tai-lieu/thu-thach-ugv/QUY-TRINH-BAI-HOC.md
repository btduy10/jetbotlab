# Thử thách 4 · UGV: đi theo đường + tránh vật cản — Quy trình thực hiện bài học

Dựa trên notebook NVIDIA JetBot V2.0 `path_following/path_following_collision_avoidance.ipynb`, gom cùng `path_following/data_collection`, `train_model` và `collision_avoidance/data_collection`, `train_model` thành **một bài duy nhất, 5 phần + 1 phần mở rộng**. Học sinh làm từ trên xuống, **không phải mở lại bài khác**.

## 1. Đưa bài lên hệ thống (giáo viên, 1 phút)

1. **Trang Giáo viên** → tab **Bài học** → **Nhập gói…** → chọn tệp **`goi-thu-thach-ugv.json`** → **OK**.
   Có ngay sa bàn **"Thử thách · UGV tránh vật cản"** (đường vòng đen, nhánh nối chéo, 4 xe trên đường, ô ĐÍCH) và bài **"Thử thách 4 · UGV: đi theo đường + tránh vật cản"**.
2. Tab **Lớp học** → chọn lớp → **Giao bài** → chọn Thử thách 4. Nên chọn **Kiểu chấm: Xếp loại** (hoặc **Điểm số** nếu dùng làm bài kiểm tra).
3. Bấm **Xem ↗** để thử một lượt trước khi giao.

**Chấm tự động:** robot tới **ô ĐÍCH xanh lá** với **0 va chạm** là **★ đạt tiêu chí**. Không giới hạn thời gian, vì thời gian học sinh nhấc xe được tính vào lượt chạy.

## 2. Cấu trúc bài (5 phần + mở rộng)

| Phần | Nội dung | Học sinh làm | Kết quả |
|---|---|---|---|
| 1 | Thu dữ liệu **đi theo đường** | Kéo robot tới nhiều chỗ, bấm vào vạch giữa đường trên ảnh camera (60–100 ảnh) | `dataset_xy_ugv` |
| 2 | Huấn luyện **đi theo đường** (hồi quy x, y) | Chạy các ô, đọc loss | `path_following_model_optimized.pth` |
| 3 | Thu dữ liệu **tránh vật cản** | Nút **add blocked** (~40, đầu robot cách xe 10–30 cm), **add free** (~40, đường trống) | `dataset_ugv/blocked`, `dataset_ugv/free` |
| 4 | Huấn luyện **tránh vật cản** (phân loại free / blocked) | Chạy các ô, đọc độ chính xác | `collision_model_optimized.pth` |
| 5 | **Chạy kết hợp** hai mô hình | Kéo speed gain; robot dừng trước xe → **bấm vào xe** (Sửa vật cản) để nhấc ra → robot chạy tiếp; tự dừng ở ĐÍCH | Lượt chạy ★ |
| 6 *(mở rộng)* | **Vượt xe** không cần nhấc xe | Chạy 6.1, 6.2: bị chặn → Lidar tiếp cận tới 33 cm → lách trái 45° → đi song song → về làn (IMU đo góc, encoder đo quãng đường); chỉnh `SIDE_DIST`, `PASS_DIST`… | Lượt chạy ★ không cần nhấc xe |

## 3. Mục tiêu bài học

| | Sau bài học, học sinh |
|---|---|
| Kiến thức | Phân biệt **hồi quy** (đoán toạ độ x, y để đi theo đường) và **phân loại** (free / blocked để tránh vật cản); hiểu `softmax` biến đầu ra thành xác suất; hiểu vì sao xe tự hành cần nhiều mô hình chạy cùng lúc. |
| Kỹ năng | Thu dữ liệu có chủ đích (đủ lớp, cân bằng, đúng chỗ khó); huấn luyện và đọc loss / độ chính xác; ghép hai mô hình trong một vòng điều khiển; tinh chỉnh **blocked threshold** và bộ điều khiển PD. |
| Phẩm chất | Kiên nhẫn sửa lỗi dựa trên quan sát ("robot sai ở đâu thì thu thêm dữ liệu ở đó"), làm việc nhóm, ý thức an toàn khi robot thật di chuyển. |

**Điều kiện trước:** đã học Bài 14–16 (đi theo đường) và Bài 11–13 (tránh vật cản) để quen 3 bước *thu dữ liệu → huấn luyện → chạy*. Mỗi nhóm 2–3 em, một máy tính, đăng nhập để bài làm được lưu.

## 4. Tiến trình (3 tiết × 45 phút)

### Tiết 1 · Phần 1–2: mô hình đi theo đường

| Thời gian | Hoạt động | Sản phẩm |
|---|---|---|
| 5' | **Khởi động:** chiếu sa bàn UGV. Hỏi: xe tự hành cần biết gì? (làn đường ở đâu, phía trước có xe không) → hai mô hình. | Học sinh nêu được 2 nhiệm vụ. |
| 5' | Mở Thử thách 4, đọc ô đầu (bảng 2 mô hình, yêu cầu, bảng 5 phần). | |
| 22' | **Phần 1:** chạy 1.1, 1.2. Kéo robot tới nhiều chỗ: lệch trái / phải, chéo, đoạn thẳng, khúc cua, **chỗ nhánh nối (luôn bấm vào đường vòng)**. Mỗi chỗ bấm vào vạch trắng giữa đường. Đủ **60–100 ảnh**. | `dataset_xy_ugv` |
| 8' | **Phần 2:** chạy 2.1 → 2.5. Quan sát loss giảm dần. | `path_following_model_optimized.pth` |
| 5' | **Tổng kết:** loss là gì, vì sao bấm vào vạch giữa (ảnh được lật ngang khi huấn luyện). | |

### Tiết 2 · Phần 3–4: mô hình tránh vật cản

| Thời gian | Hoạt động | Sản phẩm |
|---|---|---|
| 5' | GV giải thích **free / blocked** và `ImageFolder`: tên thư mục là nhãn (`blocked` = 0, `free` = 1). | |
| 20' | **Phần 3:** chạy 3.1, 3.2. **add blocked ~40 ảnh:** robot trước mỗi xe, **đầu robot cách xe 10–30 cm**, thẳng và hơi chéo (không để sát chạm xe). **add free ~40 ảnh:** đường trống, khúc cua, nhánh nối, xe ở xa. Hai lớp gần bằng nhau. | `dataset_ugv/free`, `dataset_ugv/blocked` |
| 12' | **Phần 4:** chạy 4.1 → 4.5. Đọc độ chính xác từng vòng (dòng `epoch: accuracy`). | `collision_model_optimized.pth` |
| 8' | **Thảo luận:** độ chính xác bao nhiêu? Ảnh nào dễ nhầm? Vì sao chụp *blocked* ở cự ly nào thì robot dừng ở cự ly đó? | |

### Tiết 3 · Phần 5: chạy kết hợp, tinh chỉnh, nộp bài

| Thời gian | Hoạt động | Sản phẩm |
|---|---|---|
| 5' | **Về xuất phát**, **Khôi phục** (trả 4 xe về chỗ cũ). Chạy 5.1 → 5.6 (5.6: tự dừng khi về ĐÍCH). | |
| 15' | Kéo **speed gain = 0.10**. Robot dừng trước xe → bật **Sửa vật cản**, **bấm vào xe** để nhấc ra → robot tự chạy tiếp. Lặp tới khi về ĐÍCH. | Lượt chạy ★ (0 va chạm, tới đích). |
| 15' | **Tinh chỉnh** theo bảng lỗi bên dưới: chụp thêm ảnh đúng chỗ sai, huấn luyện lại phần tương ứng, chỉnh **blocked threshold**. | Bảng "lỗi → cách sửa" của nhóm. |
| 10' | **Nộp bài** (thanh bài được giao → Nộp bài). Trả lời 4 câu "Em rút ra được gì?" cuối notebook. GV mở **Tiến độ & chấm bài**: xem ★, số lượt chạy, số ô đã chạy, chấm. | Bài nộp, xếp loại. |

### Tiết 4 (mở rộng, tuỳ chọn) · Phần 6: vượt xe

| Thời gian | Hoạt động | Sản phẩm |
|---|---|---|
| 5' | GV giới thiệu **máy trạng thái** và **hợp nhất cảm biến**: camera nhận ra có xe, Lidar đo khoảng cách, IMU đo góc quay, encoder đo quãng đường. | |
| 20' | **Khôi phục** 4 xe, **Về xuất phát**, chạy 5.1 → 5.6 rồi 6.1, 6.2, kéo speed gain 0.10. Quan sát robot tự lách qua từng xe. | Lượt chạy ★ không nhấc xe. |
| 15' | **Tinh chỉnh**: quệt xe → tăng `SIDE_DIST` / `APPROACH_DIST`; về làn sớm → tăng `PASS_DIST`; ra khỏi đường xa → giảm `SIDE_DIST`. | Bộ thông số của nhóm. |
| 5' | Thảo luận: vì sao cần thêm Lidar? Robot thật có thể lách sang làn ngược chiều không? (an toàn giao thông) | |

## 5. Gợi ý xếp loại

| Xếp loại | Mô tả |
|---|---|
| **Tốt** | Đạt ★ (về đích, 0 va chạm); giải thích được vai trò hai mô hình và ngưỡng *blocked*; có chỉnh sửa dựa trên quan sát. |
| **Khá** | Về đích, có 1–2 lần chạm xe hoặc phải dừng tay vài lần; trả lời được phần lớn câu hỏi. |
| **Đạt** | Có đủ 2 tệp mô hình; robot bám đường và dừng trước ít nhất một xe. |
| **Chưa đạt** | Thiếu một trong hai mô hình, hoặc robot không bám đường / không dừng trước xe nào. |

## 6. Lỗi thường gặp

| Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| 2.1 báo 0 ảnh | Chưa bấm vào ảnh camera ở Phần 1 | Chạy 1.2 và bấm vào vạch giữa đường. |
| 4.1 báo "Không có ảnh nào trong dataset" | Chưa bấm nút ở Phần 3 | Chạy 3.1, 3.2, bấm **add free / add blocked**. |
| Robot **chạm xe rồi mới dừng** | Ảnh *blocked* chụp quá sát xe; ngưỡng cao | Chụp lại *blocked* khi đầu robot cách xe 10–30 cm; giảm **blocked threshold** (mặc định 0.5, thử 0.4). Nhìn thanh **blocked** khi robot đứng trước xe và khi đường trống, chọn ngưỡng ở giữa. |
| Robot dừng giữa đường trống | Thiếu ảnh *free* ở chỗ đó (khúc cua, nhánh nối) | Thu thêm *free* đúng chỗ đó, huấn luyện lại Phần 4; tăng ngưỡng một chút. |
| Robot rẽ vào nhánh nối | Ít ảnh ở chỗ nhánh, hoặc bấm nhầm vào nhánh | Phần 1: thu thêm ở chỗ nhánh, luôn bấm vào đường vòng; chạy lại Phần 2. |
| Robot lắc qua lại | Hệ số lái lớn | Giảm **steering gain**, tăng nhẹ **steering kd**. |
| Thanh **blocked** luôn gần 0 hoặc gần 1 | Hai lớp chênh lệch số ảnh | Thu cho hai lớp gần bằng nhau, huấn luyện lại Phần 4. |

## 7. Ghi chú

- Trình duyệt không có GPU nên JetBot Lab thay `resnet18` bằng mạng tích chập nhỏ (ảnh 24×24); code giữ như bản gốc NVIDIA. Thời gian huấn luyện đo trên máy kiểm thử: Phần 2 (70 ảnh, 70 vòng) khoảng **5 phút**; Phần 4 (~95 ảnh, 15 vòng) khoảng **2 phút**. Máy học sinh có thể nhanh hoặc chậm hơn.
- So với notebook gốc: ảnh đi theo đường lưu ở `dataset_xy_ugv` (không lẫn ảnh Bài 14); bỏ phần nén zip và xoá `.ipynb_checkpoints` (chỉ có trên Jupyter thật); tập kiểm tra tránh vật cản là 20% số ảnh (bản gốc cố định 50 ảnh); 15 vòng huấn luyện tránh vật cản (bản gốc 30); lớp cuối 2 đầu ra (free / blocked); thêm ô **5.6 tự dừng khi về ĐÍCH**.
- Ảnh camera (`camera.value`) là BGR, còn mô hình tránh vật cản học từ ảnh `.jpg` RGB: Phần 5 dùng `preprocess_collision` (`cv2.cvtColor(..., cv2.COLOR_BGR2RGB)`) để mô hình thấy đúng màu xe. Ngưỡng **blocked threshold** mặc định 0.5 (như `collision_avoidance/run_model.ipynb` của NVIDIA; notebook gộp gốc để 0.8, mạng nhỏ trên sa bàn ảo ít khi tự tin tới mức đó).
- Đã chạy thử trọn 5 phần trên sa bàn ảo (bỏ xe khi thu ảnh đường, đặt xe khi thu free/blocked): robot dừng trước cả 4 xe, cách 19–30 cm, 0 va chạm, về ĐÍCH, đạt tiêu chí.
- **Phần 6 (mở rộng)** dùng thêm Lidar, IMU, encoder của bộ ROS AI Kit (notebook gốc NVIDIA không có phần này). Đã chạy thử trên sa bàn ảo: robot tự vượt cả 4 xe, cách xe 4–16 cm, 0 va chạm, về ĐÍCH, đạt tiêu chí. Sa bàn rộng 4,0 × 2,2 m để phía ngoài đường đủ chỗ lách; 4 xe đặt trên đoạn thẳng, xa khúc cua.
- Phần 2 ghi đè `path_following_model_optimized.pth` của Bài 15 (cùng tên tệp như bản gốc). Muốn chạy lại Bài 16 trên đường cũ thì chạy lại Bài 15.
- Trên JetBot thật: dùng lại nguyên notebook, thay "nhấc xe" bằng đặt / lấy xe đồ chơi trên đường.
