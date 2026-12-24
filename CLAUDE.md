# JetBot Lab — ghi chú cho Claude

Trang web (không build) dạy lập trình JetBot ROS AI Kit: notebook Python kiểu Jupyter bên trái, sa bàn 3D mô phỏng
robot bên phải, cộng trang Giáo viên (lớp tự quản kiểu Classroom: mã lớp, giao bài, tiến độ, chấm và trả bài, bảng tin; ảnh bài làm lưu trên Google Drive của giáo viên).
Không dùng Google Classroom API nữa (quyền nhạy cảm, giới hạn 100 tài khoản). Chỉ dùng scope không nhạy cảm: openid email profile + drive.file (giáo viên).
Người dùng: giáo viên STEM-Robotics THPT FPT Cần Thơ và học sinh. Triển khai: Vercel tự deploy khi push `main`.
Giao tiếp với chủ dự án bằng tiếng Việt. Góp ý của học sinh thu riêng bên ngoài (không có trong app).

## Cấu trúc
- `index.html` – markup trang học. Chữ hiển thị gắn `data-i18n`, `data-i18n-title`, `data-i18n-aria`, `data-i18n-html`.
- `app.css` – style trang học. Màu là token trên `:root` + 2 khối dark (`prefers-color-scheme` và `[data-theme=dark]`) – sửa token phải sửa cả 3 chỗ.
- `app.js` – lab ảo, các phần theo thứ tự:
  1. Sa bàn `MAPS` (mét, hệ ROS: x tiến, y trái) 2. Mô phỏng `SIM` 3. Thư viện Python `jetbot` (`JETBOT_PY`, `SIM_JS`, `TIME_JS`)
  4. (bài mẫu nằm ở `lessons.js`) 5. Notebook 6. Kernel Skulpt 7. Three.js 8. Khởi động
  9. Nội dung admin (`applyRemote`, mã có tiền tố `c-`, sa bàn ảnh `MAP.px` để cảm biến đọc màu, `FIELD` đổi theo `useField`)
  10. Tiêu chí hoàn thành: đo mỗi lượt chạy (`runStart/runTrack/runEnd`, `evaluateRun`), phát sự kiện `jbl:run`; `BUILTIN_META` = cấp độ + tiêu chí bài có sẵn.
- `lessons.js` – nạp trước `app.js` (cả `index.html` lẫn `admin.html`): bài mẫu gốc `LESSONS`, `LESSONS_EN`, `BUILTIN_META` (cấp độ + tiêu chí). Mã bài mẫu (`l0`…) không đổi.
  Giáo viên sửa / ẩn / sắp xếp / thay notebook bài mẫu ở tab Bài học → `content.json` lưu `builtin` (bản sửa theo mã) + `order` (thứ tự, gồm cả `c-<mã>`);
  `applyRemote` dựng lại bài mẫu từ `BUILTIN_ORIG` rồi áp bản sửa (giữ nguyên đối tượng). Bài mẫu mới thêm: thêm cả `LESSONS_EN` và `BUILTIN_META`.
- `storage.js` – nạp đầu tiên: **kho** (`createKho`, trong app là `KHO`), bài trên máy tách theo chủ (`guest` / `u:<id>`) trong IndexedDB, đọc/ghi đồng bộ qua bản sao bộ nhớ.
  Khoá: `nb` (notebook), `f:<đường dẫn>` (ổ đĩa ảo), `ds:<tên>` (bộ ảnh), `model:<tệp>`. Dữ liệu của học sinh **không** ghi thẳng vào localStorage (chỉ lựa chọn giao diện, qua `store`).
  Đổi người dùng chỉ qua `useOwner()` (app.js): ghi nốt, đổi kho, khởi động lại kernel, khôi phục notebook. Đăng nhập có bài khách → `offerAdopt()` hỏi rồi mới chuyển.
- `session.js` – nạp trước `app.js`: **phiên chạy** (`createSession`, trong app là `RUN`). Mọi đoạn Python chạy qua `RUN.exec` (ô, hàm camera, nút bấm) –
  không gọi thẳng `Sk.misceval.asyncToPromise`, nếu không Dừng sẽ không chặn được. `RUN.busy` = có ô đang chạy (`K.running`), `RUN.active` = cả khi camera.observe đang điều khiển.
  Thêm/bớt hàm camera phải gọi `RUN.update()`. Lượt chạy (`runStart/runEnd`) bám theo phiên.
- `pfsim.js` – nạp sau `app.js`: mô phỏng thư viện của notebook path following (torch, ipywidgets, cv2…), ổ đĩa ảo (trên `KHO`) và bảng Tệp.
- `student.js` – nạp sau `app.js`, dùng chung biến toàn cục: tài khoản (`ACC`), bài được giao (`AS`, tự lưu 20 s / sau lượt chạy / khi ẩn tab),
  gửi lượt chạy + nhịp thời gian, chế độ chấm `/?review=<submission>` (`RV`), dải tiết học (`LIVE`).
  Sự kiện: `jbl:auth` (đăng nhập xong), `jbl:save` (notebook đổi, từ `save()`), `jbl:run` (kết thúc lượt chạy).
- `admin.html`/`admin.css`/`admin.js` – trang Giáo viên `/admin` (+ rewrite `/teacher`), chỉ tiếng Việt: bài học, sa bàn, giáo viên.
  `teacher.js` – lớp học (tab Học sinh, Giao bài, Tiến độ & chấm bài, Bảng tin, Tiết học) + mã lớp, kết nối Drive, thư mục Drive cho admin (`loadAdminExtras`); hook vào admin qua `TEACHER_TABS`, `CLASS_SUBTABS`, `VIEWS`.
- `api/` – Vercel Functions Node CommonJS. **Gói Hobby tối đa 12 function**: gom endpoint mới vào function có sẵn, định tuyến bằng `?a=`.
  - `_lib.js` lưu trữ nội dung GitHub (`GITHUB_TOKEN`, `GITHUB_DATA_REPO`) hoặc `JBL_DATA_DIR`; phiên `jbl_s` ký HMAC (`AUTH_SECRET`);
    `currentUser` đọc lại vai trò từ CSDL; `requireRole`; mã hoá token (`TOKEN_ENC_KEY`).
  - `_db.js` Neon (`DATABASE_URL`, `@neondatabase/serverless`) hoặc PGlite (`JBL_PGLITE`) khi thử; `_schema.js` lược đồ idempotent –
    **thêm thay đổi bằng lệnh mới ở cuối (`ALTER TABLE … ADD COLUMN IF NOT EXISTS`), không sửa lệnh cũ**; sau deploy admin bấm "Khởi tạo / cập nhật CSDL".
  - `auth.js` Google OAuth (PKCE, state cookie `jbl_oa`), mật khẩu admin dự phòng, `me`, `logout`, `dev` (chỉ localhost + `JBL_DEV_LOGIN=1`).
  - `content.js` content.json (bài học: `level`, `kind`, `criteria`; sa bàn) – admin + giáo viên ghi. `asset.js` ảnh.
  - `_ai.js` AI chấm thử qua Groq (GPT-OSS + Qwen, `ai_grade` / `ai_guide` trong `class.js`): che họ tên, email trước khi gửi; chỉ đề xuất (`submissions.ai`), giáo viên duyệt; `ai_guide` và `ai` không bao giờ trả cho học sinh. Đổi dữ liệu gửi đi thì sửa `privacy.html`.
  - `class.js` mọi thứ lớp học: teachers, classes, members, assignments, my/sub/save/submit, run/beat, progress, review/grade, verify,
    live/my_live, class_code/join (mã lớp), return (trả bài), announcements, drive_overview/config (admin). Phân công dạy: bảng `class_teachers` (class_id, email); `class_teachers` POST/DELETE chỉ admin; `ownClass(u, id, owner)` cho giáo viên được gán làm mọi việc trên lớp trừ xoá lớp (owner=true). `api/file.js`: ảnh bài làm (upload base64 ≤3.5 MB, view qua máy chủ, delete); `api/_drive.js`: token, thư mục `JetBot Lab – GV / Lớp / Bài`, chia sẻ cho ADMIN_EMAILS. Giáo viên chỉ thao tác lớp của mình (`ownClass`), học sinh chỉ bài lớp mình (`myAssignment`).
- Kiểu chấm của bài giao (`assignments.grading`): `rating` xếp loại T/K/D/C; `score` 3 phần 4 + 3 + 3; `questions` điểm từng câu: `q_max` = điểm tối đa mỗi câu (cộng đủ 10), `grades.scores = { q: [...] }` bước 0,25. Học sinh chỉ thấy `scores` sau khi trả bài.
- Vai trò: `admin` = email trong `ADMIN_EMAILS` (không lưu CSDL), `teacher` do admin cấp, `student` mặc định.
- `vendor/` – Three.js 0.128.0, OrbitControls, Skulpt 1.2.0. `vercel.json` – CSP, cache, rewrite `/teacher`.

## Thông số robot (theo robot thật)
Hai bánh chủ động ở giữa, cách nhau 17 cm, bánh Ø 6.5 cm, động cơ DCGM-370 có encoder (giả định 1320 xung/vòng),
2 bánh xoay tự do trước/sau, Lidar RPLIDAR A1 quét ở độ cao 16 cm, camera góc rộng phía trước, OLED 128×32, đế nhôm xanh Ø 20 cm.
Hằng số ở `RB` trong `app.js`; mô hình 3D ở `buildRobot()`.

## Quy ước
- Song ngữ trang học: mọi chữ mới thêm key vào cả `I18N.vi` và `I18N.en`, dùng `t("key")`. Bài mẫu mới (trong `lessons.js`) thêm cả `LESSONS_EN`. Trang Giáo viên chỉ tiếng Việt.
- Không chèn HTML chưa qua `esc()` vào `innerHTML`. **Không dùng thuộc tính `style="..."` trong HTML** (CSP chặn) – dùng class,
  hoặc `data-css` rồi `applyCss()`, hoặc gán `element.style` bằng JS.
- Tên class dễ trùng giữa `app.css` và phần mới: `.lbl` (nhãn linh kiện, position absolute), `.hint`, `.bar`, `.meta` – đặt tên khác (`.bar-lbl`, `.a-hint`…).
- `app.js` và `student.js` (cũng như `admin.js` + `teacher.js`) chung phạm vi toàn cục: kiểm tra trùng tên bằng `cat app.js student.js > tmp.js && node --check tmp.js`.
- Không thêm thư viện CDN; frontend tải bản cố định vào `vendor/`. Backend được dùng gói npm (ghim phiên bản, có `package-lock.json`).
- Bài mẫu đã chạy thử; đổi thông số vật lý (`RB`) thì chạy lại bài 2, 4, 5, 7, 8, 9.

## Bảo mật (không được nới lỏng)
- Sandbox Python: đã gỡ `jseval`, `open`, `file`, `execfile` khỏi `Sk.builtins`; `pyRead()` chỉ cho thư viện trong `PY_ALLOWED`.
- Tệp `.ipynb` mở vào: tối đa 20 MB, 300 ô, 100.000 ký tự/ô (`sanitizeCells`); bài làm lưu server ≤ 400 KB (`cleanNotebook`).
- CSP cần `'unsafe-eval'` cho Skulpt – không thêm `'unsafe-inline'`.
- API ghi: kiểm `Origin` (`sameOrigin`), cookie `SameSite=Strict`; luôn kiểm quyền sở hữu lớp/bài trong `class.js`.

## Chạy thử
- `npm test` (cần Chrome; máy chỉ có Edge thì đặt `PW_CHANNEL=msedge`): `tests/static` (cú pháp, trùng tên, song ngữ, danh sách bài), `tests/session`, `tests/api` (lớp học, phân quyền),
  `tests/browser` (Dừng, lượt chạy, kho lưu trữ, bài 1–9, bài 14→16, tràn ngang). Chạy một bài: `node --test --test-name-pattern="Dừng" tests/browser.test.js`.
- `npm run dev` → http://127.0.0.1:5175, CSP như Vercel, CSDL trong bộ nhớ, Google/Drive giả lập (`tests/server.js`). Đăng nhập thử: `POST /api/auth?a=dev {email,name,role}`.
- Sửa lỗi thì viết kiểm thử trước và **xác nhận nó báo đỏ trên code cũ**. Kiểm thử gắn `todo` là lỗi đã biết, chưa sửa.
- Ngoài ra xem bằng mắt: sáng/tối, VI/EN, điện thoại (~400 px).
- GitHub Actions chạy `npm test` khi push. `tests/` và `CLAUDE.md` không đưa lên web (`.vercelignore`).

## Việc đang chờ
- Phần lắp ráp robot ảo (chủ dự án sẽ yêu cầu sau).
- Số xung encoder thật của DCGM-370 bản 333 RPM (đang giả định 1320).
- Điểm chỉ hiện cho học sinh sau khi giáo viên Trả bài (`grades.returned_at`).
