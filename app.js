"use strict";
const $ = s => document.querySelector(s);
const store = {
  get(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};

/* ---------- ngôn ngữ / language ---------- */
const I18N = {"vi": {"brandSub": "ROS AI Kit · mô phỏng", "nbAria": "Tên notebook", "kLoad": "Đang tải Python…", "kFail": "Không tải được Python", "kIdle": "Python 3 · Sẵn sàng", "kBusy": "Đang chạy…", "map": "Sa bàn", "speed": "Tốc độ", "langAria": "Ngôn ngữ", "rail": "Thanh bên", "rNb": "Bài mẫu", "rlNb": "Bài mẫu", "rlOpen": "Mở tệp", "rlSave": "Lưu", "rlNew": "Tạo mới", "rlAs": "Bài giao", "rlApi": "Tra cứu", "rlFiles": "Tệp", "rApi": "Tra cứu API", "jdBtn": "Vào lớp", "myClass": "Lớp", "myClassT": "Bài được giao của lớp", "jdTitle": "Vào lớp", "jdCancel": "Huỷ", "jdHintIn": "Nhập mã lớp 6 ký tự giáo viên đưa.", "jdHintOut": "Nhập mã lớp 6 ký tự giáo viên đưa, rồi đăng nhập bằng tài khoản Google của em. Đăng nhập xong em được đưa vào lớp.", "jdGoIn": "Vào lớp", "jdGoOut": "Đăng nhập Google và vào lớp", "jdBad": "Mã lớp gồm 6 chữ hoặc số.", "jdNoGoogle": "Trang chưa bật đăng nhập Google, hãy báo giáo viên.", "saveFail": "Trình duyệt không ghi được: bài trên máy CHƯA được lưu. Hãy bấm Lưu tệp (Ctrl+S) để giữ bài.", "saveOff": "Trình duyệt này không cho lưu bài trên máy (chế độ ẩn danh?). Hãy bấm Lưu tệp (Ctrl+S) trước khi đóng trang.", "diskFull": "Ổ đĩa ảo đã đầy. Hãy xoá bớt tệp trong bảng Tệp rồi thử lại.", "adoptQ": "Trên máy này có bài làm khi chưa đăng nhập. Chuyển vào tài khoản của em?", "adoptYes": "Chuyển vào", "adoptNo": "Không phải của em", "adoptDone": "Đã chuyển bài vào tài khoản", "adoptName": "bai-chua-dang-nhap", "hintX": "Ẩn hướng dẫn", "hintBtn": "Hướng dẫn điều khiển", "dGrip": "Kéo để đổi độ rộng · bấm đúp để về mặc định", "rFiles": "Tệp (ổ đĩa ảo): ảnh, mô hình, zip", "rOpen": "Mở tệp .ipynb / .py", "aiNoScene": "Sa bàn 3D chưa sẵn sàng.", "pubFiles": "Tài liệu chung", "pubFilesT": "Tải về máy để dùng cho robot thật", "asFiles": "Tài liệu", "asFileDl": "Tải về máy (để chép sang robot thật)", "asJoin": "Vào lớp", "asJoinPh": "Mã lớp (6 ký tự)", "asJoinLogin": "Hãy đăng nhập Google rồi nhập mã lớp", "asJoined": "Đã vào lớp {c}", "asJoinedAlready": "Em đã ở trong lớp {c}", "asMyClasses": "Lớp của em", "asNoClass": "Em chưa ở lớp nào. Nhập mã lớp giáo viên đưa để vào lớp.", "asInstr": "Hướng dẫn", "asPhotoAdd": "Thêm ảnh", "asPhotoUploading": "Đang tải ảnh…", "asPhotoDone": "Đã tải ảnh lên", "asPhotoDel": "Xoá ảnh", "asPhotoDelQ": "Xoá ảnh này?", "asPhotoNeed": "Bài này cần nộp kèm ít nhất 1 ảnh", "asPhotoOff": "Giáo viên chưa bật lưu ảnh (chưa kết nối Google Drive)", "asPhotoBig": "Ảnh quá lớn, hãy chụp lại với độ phân giải thấp hơn", "rvReturn": "Trả bài", "rvReturned": "Đã trả bài {t}", "rvNotReturned": "Chưa trả bài: học sinh chưa thấy điểm", "rvReturnedToast": "Đã trả bài: học sinh thấy điểm và nhận xét", "rvPhotos": "Ảnh học sinh nộp", "rvSaveFirst": "Hãy lưu điểm trước khi trả bài", "rvReasonPh": "Lý do điều chỉnh điểm (phúc khảo), bắt buộc khi đổi điểm bài đã trả", "privacy": "Quyền riêng tư", "terms": "Điều khoản", "lvLive": "Tiết học đang diễn ra", "lvAtRobot": "{g} đang dùng robot thật · còn {t}", "lvMine": "Nhóm của em: {g}", "lvNext": "tiếp theo: {g}", "lvYourTurn": "Đến lượt {g} kiểm chứng trên robot thật!", "lvYouNow": "Đến lượt nhóm em!", "asRobot": "Tải .ipynb cho robot thật", "rvVerified": "Đã kiểm chứng trên robot thật", "rvLabel": "Chấm bài", "rvStats": "{n} lần chạy · {m} phút làm bài", "rvBest": "Tốt nhất: {t} s, {d} m, {k} va chạm", "rvTask": "Hoàn thành nhiệm vụ", "rvOptim": "Tối ưu quãng đường & thời gian", "rvCode": "Chất lượng code", "rvQ": "Câu {n}", "asQ": "C{n}", "rvSug": "gợi ý", "rvTotal": "Tổng {n}/10", "rvCommentPh": "Nhận xét cho học sinh…", "rvGraded": "Đã chấm {t}", "rvSave": "Lưu điểm", "rvRuns": "Các lượt chạy gần đây", "rvSaved": "Đã lưu điểm {n}/10", "rvNoRight": "Chỉ giáo viên của lớp mới xem được bài làm này", "rAs": "Bài được giao", "asTitle": "Bài được giao", "asEmpty": "Chưa có bài nào được giao cho em.", "asDue": "Hạn", "asOverdue": "Quá hạn", "asSubmit": "Nộp bài", "asResubmit": "Nộp lại", "asSubmitted": "Đã nộp", "asStarted": "Đang làm", "asNew": "Chưa làm", "asCompleted": "Đạt tiêu chí", "asSavedAt": "Đã lưu {t}", "asSaving": "Đang lưu…", "asSaveFail": "Chưa lưu được lên máy chủ, sẽ thử lại", "asNeedLogin": "Hãy đăng nhập Google để mở bài được giao", "asNoLesson": "Không tìm thấy nội dung bài học này", "asSubmitConfirm": "Nộp bài cho giáo viên? Em vẫn có thể sửa và nộp lại trước hạn.", "asSubmittedToast": "Đã nộp bài", "asExit": "Thoát", "asUpd": "Bài có {n} ô mới · Thêm vào bài", "asUpdT": "Giáo viên đã cập nhật bài sau khi em bắt đầu làm. Bấm để chèn các ô mới vào đúng chỗ; code em đã viết vẫn giữ nguyên.", "asUpdDone": "Đã thêm {n} ô mới vào bài", "asScore": "Điểm", "asRating": "Xếp loại", "rateT": "Tốt", "rateK": "Khá", "rateD": "Đạt", "rateC": "Chưa đạt", "rvRating": "Xếp loại", "rvSavedR": "Đã lưu xếp loại: {r}", "asComment": "Nhận xét của giáo viên", "asLabel": "Bài được giao", "asNoWeek": "Khác", "critTitle": "Tiêu chí hoàn thành", "critHide": "Thu gọn bảng tiêu chí", "critShow": "Mở bảng tiêu chí", "pipMin": "Thu nhỏ khung camera", "pipResize": "Kéo để phóng to / thu nhỏ khung camera (bấm đúp: cỡ mặc định)", "pipShow": "Mở lại khung camera", "critPass": "✓ Đạt", "critFail": "✗ Chưa đạt", "critWait": "Chạy code để kiểm tra", "critGoal": "Tới ô {c}", "critTime": "Trong ≤ {n} giây", "critColl": "Va chạm ≤ {n} lần", "critInside": "Không ra khỏi vạch biên", "critStats": "Thời gian {t} s · Quãng đường {d} m · Va chạm {k}", "critErr": "Code bị lỗi, hãy sửa rồi chạy lại", "c_green": "xanh lá", "c_red": "đỏ", "c_blue": "xanh dương", "c_yellow": "vàng", "lvl1": "Cấp 1 · Điều khiển cơ bản", "lvl2": "Cấp 2 · Cảm biến", "lvl3": "Cấp 3 · Lidar & vật cản", "lvl4": "Cấp 4 · Camera & dò line", "lvl5": "Cấp 5 · Ứng dụng AI", "lvlChal": "Thử thách", "kindChallenge": "Thử thách", "login": "Đăng nhập Google", "logout": "Đăng xuất", "teacherArea": "Trang Giáo viên", "mapImgFail": "Không tải được ảnh sa bàn.", "k_code": "Lệnh / code Python", "k_cls": "Tên lớp (class)", "k_name": "Tên thư viện / biến / nhãn", "k_file": "Tên tệp / thư mục", "k_ph": "Chỗ thay bằng giá trị thật", "k_val": "Giá trị / số", "k_key": "Phím bấm", "cLock": "Khoá ô: không sửa, không xoá (vẫn chạy được)", "cUnlock": "Mở khoá ô", "cellLocked": "Ô này đã khoá, không sửa được. Bấm biểu tượng ổ khoá ở góc ô để mở.", "cellLockedDel": "Ô này đã khoá, không xoá được.", "sayT": "Nghe đọc", "sayNone": "Trình duyệt này không hỗ trợ đọc thành tiếng.", "hideField": "Ẩn sa bàn", "hideFieldT": "Ẩn sa bàn để xem bài học toàn màn hình", "showField": "Hiện sa bàn", "showFieldT": "Hiện lại sa bàn 3D", "aiPose": "Di chuyển robot:", "aiBump": "Robot vướng vật cản, không dịch được.", "tEdit": "Sửa vật cản", "tEditT": "Đặt / xoá khối vuông: bấm vào nền để đặt, bấm vào khối để xoá", "editToast": "Bấm vào nền để đặt khối, bấm vào khối để xoá", "boxReset": "Khôi phục", "boxResetT": "Khôi phục vật cản gốc của sa bàn này", "boxResetDone": "Đã khôi phục vật cản gốc", "boxOnRobot": "Không đặt khối đè lên robot", "aiOldFrame": "Ảnh này đã cũ, hãy chụp lại bằng camera.value.", "aiEmpty": "Bộ dữ liệu đang trống.", "aiNetSees": "Mạng nơ-ron thấy (16×16)", "aiUndo": "Xoá ảnh vừa thêm", "aiNotTrained": "Mô hình chưa được huấn luyện. Hãy gọi model.train(dataset) hoặc model.load('collision_model.pth').", "aiNeedData": "Cần ít nhất 4 ảnh mỗi loại để huấn luyện", "aiTrainHead": "Ảnh huấn luyện: {tr} · ảnh kiểm tra: {te}", "aiSaved": "Đã lưu mô hình: ", "aiSaveFail": "Không lưu được mô hình (bộ nhớ trình duyệt đầy?).", "aiNoModel": "Chưa có mô hình '{p}'. Hãy chạy bài 12 để huấn luyện và lưu mô hình.", "aiOut": "Robot đã ra ngoài vạch đen!", "rSave": "Lưu notebook về máy (.ipynb) · Ctrl+S", "rNew": "Tạo notebook mới", "saved": "Đã lưu ", "newConfirm": "Tạo notebook mới? Nội dung hiện tại sẽ bị thay thế. Hãy bấm Lưu trước nếu muốn giữ lại.", "newDone": "Đã tạo notebook mới", "stop": "Dừng", "stopT": "Dừng chương trình và động cơ (Esc Esc)", "restart": "Khởi động lại", "restartT": "Khởi động lại kernel: xoá mọi biến, đồng hồ về 0", "addCode": "Code", "addCodeT": "Thêm ô code bên dưới", "addMd": "Ghi chú", "addMdT": "Thêm ô ghi chú bên dưới", "clear": "Xoá kết quả", "clearT": "Xoá kết quả của mọi ô", "copy": "Sao chép code", "copyT": "Sao chép toàn bộ code", "splitAria": "Kéo để đổi kích thước", "vIso": "3D", "vTop": "Trên", "vFront": "Trước", "vSide": "Cạnh", "vFollow": "Theo robot", "tLidar": "Lidar", "tTrail": "Vết", "tCam": "Camera", "tAxis": "Trục Oxyz", "tAxisT": "Hệ trục gắn với robot: x mũi robot, y bên trái, z hướng lên", "tLbl": "Linh kiện", "tKey": "Lái phím", "tKeyT": "Lái bằng phím mũi tên / WASD", "home": "Về xuất phát", "homeT": "Đặt robot về vị trí xuất phát, xoá encoder, IMU và đồng hồ", "sceneLoading": "Đang dựng sa bàn 3D…", "sceneFail": "Không tải được thư viện 3D. Kiểm tra kết nối mạng.", "sceneNoGL": "Máy này không bật được đồ hoạ 3D (WebGL) nên không hiện sa bàn và ảnh camera. Code Python vẫn chạy. Cách sửa: mở Cài đặt của Chrome → Hệ thống → bật \"Sử dụng tăng tốc đồ hoạ\", khởi động lại trình duyệt; hoặc dùng máy khác.", "pip": "CAMERA CSI · GÓC RỘNG", "teleop": "Lái phím: ↑ ↓ ← → hoặc W A S D", "hint": "<kbd>Chuột phải</kbd> xoay 3D · <kbd>Shift</kbd>+<kbd>Chuột phải</kbd> hoặc <kbd>Chuột trái</kbd> vào nền: dời khung nhìn · <kbd>Cuộn</kbd> phóng to<br><kbd>Chuột trái</kbd> kéo robot · kéo <b>vòng cam</b> quanh robot để xoay (giữ <kbd>Shift</kbd>: bước 15°) · thả gần ô START để về vị trí xuất phát", "telePos": "Vị trí x, y (cm)", "teleYaw": "Hướng (yaw)", "teleMot": "Động cơ T / P", "teleEnc": "Encoder T / P", "teleLid": "Lidar 0°", "teleLine": "Camera line", "teleTime": "Thời gian chạy", "noLine": "không thấy", "stopped": " · dừng", "pyLoading": "Python đang tải, chờ một chút…", "restarted": "Đã khởi động lại kernel: biến đã xoá, đồng hồ về 0", "copied": "Đã sao chép code", "opened": "Đã mở ", "openFail": "Không đọc được tệp: cần .ipynb hợp lệ hoặc .py", "teleopToast": "Giữ phím mũi tên hoặc W A S D để lái, nhả ra là dừng", "teleopTook": "Đã dừng code đang lái robot. Giữ phím mũi tên để lái", "teleopOff": "Code đang điều khiển robot, đã tắt Lái phím", "homeToast": "Robot đã về vị trí xuất phát · encoder, IMU và đồng hồ về 0", "drawerLessons": "Bài mẫu", "drawerApi": "Thư viện jetbot", "insert": "Chèn", "cellCode": "Ô code", "cellMd": "Ô ghi chú", "cRun": "Chạy ô (Shift+Enter)", "cStop": "Dừng", "cUp": "Chuyển lên", "cDown": "Chuyển xuống", "cType": "Đổi Code / Ghi chú", "cDel": "Xoá ô", "grip": "Kéo để đổi thứ tự ô", "addRowCode": "+ Ô code", "addRowMd": "+ Ô ghi chú", "mdEmpty": "Nhấp đúp để viết ghi chú…", "trimmed": "…(đã lược bớt)", "interrupted": "chương trình đã được dừng. Động cơ đã tắt.", "line": "dòng", "inputAria": "Nhập dữ liệu", "goal": "ĐÍCH", "editNote": "Sửa ghi chú (hoặc nhấp đúp vào ghi chú)", "doneNote": "Xong, hiển thị ghi chú", "step": "Chạy", "stepT": "Chạy ô kế tiếp: mỗi lần bấm một ô (ô ghi chú thì đánh dấu đã đọc), như Shift+Enter của Jupyter", "stepDone": "Đã chạy hết các ô, lần bấm tới sẽ chạy lại từ ô đầu", "stepBusy": "Ô trước đang chạy, chờ xong hoặc bấm Dừng", "noFiles": "Mô phỏng không cho phép đọc / ghi tệp.", "blockedMod": "Thư viện này bị chặn trong mô phỏng vì lý do an toàn.", "fileTooBig": "Tệp quá lớn (tối đa 20 MB).", "autosaveNoImg": "Ảnh trong notebook quá lớn để tự lưu vào trình duyệt. Hãy bấm Lưu tệp (Ctrl+S) để giữ ảnh.", "badNotebook": "Notebook không hợp lệ hoặc quá nhiều ô (tối đa 300)."}, "en": {"brandSub": "ROS AI Kit · simulator", "nbAria": "Notebook name", "kLoad": "Loading Python…", "kFail": "Python failed to load", "kIdle": "Python 3 · Ready", "kBusy": "Running…", "map": "Field", "speed": "Speed", "langAria": "Language", "rail": "Sidebar", "rNb": "Sample lessons", "rlNb": "Lessons", "rlOpen": "Open", "rlSave": "Save", "rlNew": "New", "rlAs": "Tasks", "rlApi": "API", "rlFiles": "Files", "rApi": "API reference", "jdBtn": "Join class", "myClass": "Class", "myClassT": "Your class assignments", "jdTitle": "Join a class", "jdCancel": "Cancel", "jdHintIn": "Enter the 6-character class code from your teacher.", "jdHintOut": "Enter the 6-character class code from your teacher, then sign in with your Google account. You will be added to the class after signing in.", "jdGoIn": "Join", "jdGoOut": "Sign in with Google and join", "jdBad": "A class code is 6 letters or digits.", "jdNoGoogle": "Google sign-in is not set up on this site; please tell your teacher.", "saveFail": "The browser could not write: your work on this computer is NOT saved. Press Save file (Ctrl+S) to keep it.", "saveOff": "This browser does not allow saving work on this computer (private mode?). Press Save file (Ctrl+S) before closing.", "diskFull": "The virtual disk is full. Delete some files in the Files panel and try again.", "adoptQ": "This computer has work done before signing in. Move it into your account?", "adoptYes": "Move it", "adoptNo": "Not mine", "adoptDone": "Work moved into your account", "adoptName": "work-before-sign-in", "hintX": "Hide controls help", "hintBtn": "Controls help", "dGrip": "Drag to resize · double-click to reset", "rFiles": "Files (virtual disk): images, models, zip", "rOpen": "Open .ipynb / .py file", "aiNoScene": "The 3D field is not ready.", "pubFiles": "Shared files", "pubFilesT": "Download to use on the real robot", "asFiles": "Files", "asFileDl": "Download (to copy to the real robot)", "asJoin": "Join", "asJoinPh": "Class code (6 characters)", "asJoinLogin": "Sign in with Google, then enter the class code", "asJoined": "Joined {c}", "asJoinedAlready": "You are already in {c}", "asMyClasses": "Your classes", "asNoClass": "You are not in a class yet. Enter the code your teacher gave you.", "asInstr": "Instructions", "asPhotoAdd": "Add photo", "asPhotoUploading": "Uploading…", "asPhotoDone": "Photo uploaded", "asPhotoDel": "Delete photo", "asPhotoDelQ": "Delete this photo?", "asPhotoNeed": "This assignment needs at least 1 photo", "asPhotoOff": "Your teacher has not turned on photo storage (Google Drive not connected)", "asPhotoBig": "Photo too large, take it again at a lower resolution", "rvReturn": "Return", "rvReturned": "Returned {t}", "rvNotReturned": "Not returned yet: the student cannot see the grade", "rvReturnedToast": "Returned: the student can now see the grade and comment", "rvPhotos": "Student photos", "rvSaveFirst": "Save the grade before returning", "rvReasonPh": "Reason for changing a returned grade (required, teachers only)", "privacy": "Privacy", "terms": "Terms", "lvLive": "Class in progress", "lvAtRobot": "{g} is on the real robot · {t} left", "lvMine": "Your group: {g}", "lvNext": "next: {g}", "lvYourTurn": "{g}: your turn on the real robot!", "lvYouNow": "Your group's turn!", "asRobot": "Download .ipynb for the real robot", "rvVerified": "Checked on the real robot", "rvLabel": "Grading", "rvStats": "{n} runs · {m} min of work", "rvBest": "Best: {t} s, {d} m, {k} collisions", "rvTask": "Task completion", "rvOptim": "Path & time optimisation", "rvCode": "Code quality", "rvQ": "Question {n}", "asQ": "Q{n}", "rvSug": "suggested", "rvTotal": "Total {n}/10", "rvCommentPh": "Comment for the student…", "rvGraded": "Graded {t}", "rvSave": "Save grade", "rvRuns": "Recent runs", "rvSaved": "Grade saved {n}/10", "rvNoRight": "Only the class teacher can open this submission", "rAs": "Assignments", "asTitle": "Assignments", "asEmpty": "No assignments yet.", "asDue": "Due", "asOverdue": "Overdue", "asSubmit": "Submit", "asResubmit": "Resubmit", "asSubmitted": "Submitted", "asStarted": "In progress", "asNew": "Not started", "asCompleted": "Criteria met", "asSavedAt": "Saved {t}", "asSaving": "Saving…", "asSaveFail": "Not saved to the server yet, will retry", "asNeedLogin": "Sign in with Google to open this assignment", "asNoLesson": "This lesson's content could not be found", "asSubmitConfirm": "Submit to your teacher? You can still edit and resubmit before the deadline.", "asSubmittedToast": "Submitted", "asExit": "Leave", "asUpd": "{n} new cells · Add to my work", "asUpdT": "Your teacher updated this lesson after you started. Click to insert the new cells in place; the code you wrote is kept.", "asUpdDone": "Added {n} new cells", "asScore": "Score", "asRating": "Rating", "rateT": "Good", "rateK": "Fair", "rateD": "Pass", "rateC": "Not yet", "rvRating": "Rating", "rvSavedR": "Rating saved: {r}", "asComment": "Teacher's comment", "asLabel": "Assignment", "asNoWeek": "Other", "critTitle": "Completion criteria", "critHide": "Collapse criteria", "critShow": "Show criteria", "pipMin": "Minimise camera view", "pipResize": "Drag to resize the camera view (double-click: default size)", "pipShow": "Show camera view", "critPass": "✓ Passed", "critFail": "✗ Not yet", "critWait": "Run your code to check", "critGoal": "Reach the {c} zone", "critTime": "Within ≤ {n} s", "critColl": "≤ {n} collisions", "critInside": "Stay inside the boundary line", "critStats": "Time {t} s · Distance {d} m · Collisions {k}", "critErr": "Your code raised an error, fix it and run again", "c_green": "green", "c_red": "red", "c_blue": "blue", "c_yellow": "yellow", "lvl1": "Level 1 · Basic control", "lvl2": "Level 2 · Sensors", "lvl3": "Level 3 · Lidar & obstacles", "lvl4": "Level 4 · Camera & line", "lvl5": "Level 5 · AI applications", "lvlChal": "Challenges", "kindChallenge": "Challenge", "login": "Sign in with Google", "logout": "Sign out", "teacherArea": "Teacher page", "mapImgFail": "Could not load the field image.", "k_code": "Python code / command", "k_cls": "Class name", "k_name": "Library / variable / label name", "k_file": "File / folder name", "k_ph": "Placeholder: replace with a real value", "k_val": "Value / number", "k_key": "Keyboard key", "cLock": "Lock cell: no editing, no deleting (still runs)", "cUnlock": "Unlock cell", "cellLocked": "This cell is locked and cannot be edited. Click the lock icon on the cell to unlock it.", "cellLockedDel": "This cell is locked and cannot be deleted.", "sayT": "Listen", "sayNone": "This browser cannot read text aloud.", "hideField": "Hide field", "hideFieldT": "Hide the field to see the lesson full width", "showField": "Show field", "showFieldT": "Show the 3D field again", "aiPose": "Move robot:", "aiBump": "Blocked by an obstacle, cannot move there.", "tEdit": "Edit obstacles", "tEditT": "Add / remove blocks: click the floor to add, click a block to remove", "editToast": "Click the floor to add a block, click a block to remove it", "boxReset": "Reset", "boxResetT": "Restore this field's original obstacles", "boxResetDone": "Original obstacles restored", "boxOnRobot": "Cannot place a block on the robot", "aiOldFrame": "This image is too old, take a new one with camera.value.", "aiEmpty": "The dataset is empty.", "aiNetSees": "What the network sees (16×16)", "aiUndo": "Remove last image", "aiNotTrained": "The model is not trained. Call model.train(dataset) or model.load('collision_model.pth').", "aiNeedData": "Need at least 4 images of each class to train", "aiTrainHead": "Training images: {tr} · test images: {te}", "aiSaved": "Model saved: ", "aiSaveFail": "Could not save the model (browser storage full?).", "aiNoModel": "No model '{p}' yet. Run lesson 12 to train and save one.", "aiOut": "The robot left the black line!", "rSave": "Save notebook to your computer (.ipynb) · Ctrl+S", "rNew": "New notebook", "saved": "Saved ", "newConfirm": "Create a new notebook? The current one will be replaced. Save it first if you want to keep it.", "newDone": "New notebook created", "stop": "Stop", "stopT": "Stop the program and motors (Esc Esc)", "restart": "Restart", "restartT": "Restart kernel: clear all variables, reset the clock", "addCode": "Code", "addCodeT": "Add a code cell below", "addMd": "Note", "addMdT": "Add a note cell below", "clear": "Clear outputs", "clearT": "Clear the output of every cell", "copy": "Copy code", "copyT": "Copy all code", "splitAria": "Drag to resize", "vIso": "3D", "vTop": "Top", "vFront": "Front", "vSide": "Side", "vFollow": "Follow", "tLidar": "Lidar", "tTrail": "Trail", "tCam": "Camera", "tAxis": "Axes", "tAxisT": "Robot frame: x forward, y left, z up", "tLbl": "Parts", "tKey": "Drive", "tKeyT": "Drive with arrow keys / WASD", "home": "Back to start", "homeT": "Put the robot back at START and reset encoders, IMU and clock", "sceneLoading": "Building the 3D field…", "sceneFail": "The 3D library failed to load. Check your internet connection.", "sceneNoGL": "This computer cannot start 3D graphics (WebGL), so the field and camera image are not shown. Python code still runs. To fix: Chrome Settings → System → turn on \"Use graphics acceleration\" and restart the browser, or use another computer.", "pip": "CSI CAMERA · WIDE ANGLE", "teleop": "Drive: ↑ ↓ ← → or W A S D", "hint": "<kbd>Right-drag</kbd> rotate 3D · <kbd>Shift</kbd>+<kbd>Right-drag</kbd> or <kbd>Left-drag</kbd> on the floor: pan · <kbd>Scroll</kbd> zoom<br><kbd>Left-drag</kbd> the robot to move it · drag the <b>orange ring</b> around it to rotate (hold <kbd>Shift</kbd>: 15° steps) · drop it near START to reset", "telePos": "Position x, y (cm)", "teleYaw": "Heading (yaw)", "teleMot": "Motors L / R", "teleEnc": "Encoder L / R", "teleLid": "Lidar 0°", "teleLine": "Camera line", "teleTime": "Run time", "noLine": "not seen", "stopped": " · idle", "pyLoading": "Python is still loading, one moment…", "restarted": "Kernel restarted: variables cleared, clock reset", "copied": "Code copied", "opened": "Opened ", "openFail": "Could not read the file: use a valid .ipynb or .py", "teleopToast": "Hold the arrow keys or W A S D to drive, release to stop", "teleopTook": "Stopped the code that was driving. Hold the arrow keys to drive", "teleopOff": "Code is driving the robot, keyboard driving is off", "homeToast": "Robot is back at START · encoders, IMU and clock reset", "drawerLessons": "Sample lessons", "drawerApi": "jetbot library", "insert": "Insert", "cellCode": "Code cell", "cellMd": "Note cell", "cRun": "Run cell (Shift+Enter)", "cStop": "Stop", "cUp": "Move up", "cDown": "Move down", "cType": "Switch Code / Note", "cDel": "Delete cell", "grip": "Drag to reorder", "addRowCode": "+ Code cell", "addRowMd": "+ Note cell", "mdEmpty": "Double-click to write a note…", "trimmed": "…(truncated)", "interrupted": "the program was stopped. Motors are off.", "line": "line", "inputAria": "Input", "goal": "GOAL", "editNote": "Edit note (or double-click the note)", "doneNote": "Done, show the note", "step": "Run", "stepT": "Run the next cell: one cell per click (notes are marked as read), like Shift+Enter in Jupyter", "stepDone": "All cells done, the next click starts again from the first cell", "stepBusy": "The previous cell is still running, wait or press Stop", "noFiles": "Reading or writing files is not allowed in the simulator.", "blockedMod": "This library is blocked in the simulator for safety.", "fileTooBig": "File too large (20 MB max).", "autosaveNoImg": "The images in this notebook are too big to auto-save in the browser. Use Save (Ctrl+S) to keep them.", "badNotebook": "Invalid notebook or too many cells (300 max)."}};
let LANG = (() => { const v = store.get("jetbotlab.lang"); return v === "en" || v === "vi" ? v : "vi"; })();
const t = k => (I18N[LANG] && I18N[LANG][k] !== undefined ? I18N[LANG][k] : (I18N.vi[k] !== undefined ? I18N.vi[k] : k));

/* =====================================================================
   1. SA BÀN (đơn vị mét, hệ toạ độ ROS: x tiến, y trái, z lên)
   ===================================================================== */
const FIELD = { w: 2.4, h: 1.6 };
function stadium(L, r){
  const p = [], n = 36;
  for (let i = 0; i <= 10; i++) p.push([-L/2 + L*i/10, -r]);
  for (let i = 1; i < n; i++){ const a = -Math.PI/2 + Math.PI*i/n; p.push([L/2 + r*Math.cos(a), r*Math.sin(a)]); }
  for (let i = 0; i <= 10; i++) p.push([L/2 - L*i/10, r]);
  for (let i = 1; i < n; i++){ const a = Math.PI/2 + Math.PI*i/n; p.push([-L/2 + r*Math.cos(a), r*Math.sin(a)]); }
  return p;
}
function roundRect(hw, hh, r, n = 8){
  const p = [];
  [[hw-r, hh-r], [-hw+r, hh-r], [-hw+r, -hh+r], [hw-r, -hh+r]].forEach(([cx, cy], q) => {
    for (let i = 0; i <= n; i++){ const a = (q + i/n)*Math.PI/2; p.push([cx + r*Math.cos(a), cy + r*Math.sin(a)]); }
  });
  return p;
}
const ZONE = { red:"#d8403a", green:"#3fa34d", blue:"#2f6fd0", yellow:"#e8b923" };
const MAPS = {
  open: { name:"Sân trống · lưới 10 cm", start:{x:0, y:0, th:0}, boxes:[], line:null,
    zones:[{x:-0.95,y:0.55,w:0.3,h:0.3,c:"red"},{x:0.95,y:0.55,w:0.3,h:0.3,c:"green"},{x:-0.95,y:-0.55,w:0.3,h:0.3,c:"blue"},{x:0.95,y:-0.55,w:0.3,h:0.3,c:"yellow"}] },
  line: { name:"Dò line · đường đua", start:{x:-0.2, y:-0.5, th:0}, boxes:[], line:stadium(1.1, 0.5),
    zones:[{x:0.55,y:-0.5,w:0.06,h:0.16,c:"red"}] },
  obst: { name:"Vật cản · Lidar", start:{x:-0.95, y:-0.6, th:0},
    boxes:[{x:-0.42,y:-0.45,w:0.16,d:0.16},{x:0.1,y:-0.12,w:0.32,d:0.12},{x:-0.55,y:0.22,w:0.12,d:0.32},{x:0.5,y:0.32,w:0.16,d:0.16},{x:0.62,y:-0.48,w:0.2,d:0.2},{x:-0.05,y:0.5,w:0.22,d:0.1}],
    line:null, zones:[{x:0.98,y:0.58,w:0.36,h:0.36,c:"green"}] },
  maze: { name:"Mê cung · bám tường", start:{x:-0.92, y:-0.55, th:Math.PI/2},
    boxes:[{x:-0.6,y:-0.25,w:0.03,d:1.1},{x:0,y:0.25,w:0.03,d:1.1},{x:0.6,y:-0.25,w:0.03,d:1.1}],
    line:null, zones:[{x:0.92,y:-0.58,w:0.4,h:0.34,c:"green"}] },
  arena: { name:"Tránh vật cản AI · camera", start:{x:-0.7, y:-0.38, th:0}, fence:true,
    boxes:[{x:-0.2,y:-0.36,w:0.14,d:0.14},{x:0.45,y:0.08,w:0.12,d:0.3},{x:-0.52,y:0.3,w:0.22,d:0.1},{x:0.08,y:0.42,w:0.12,d:0.12},{x:0.74,y:-0.4,w:0.16,d:0.16}],
    line:roundRect(1.02, 0.64, 0.22), zones:[] },
  track: { name:"Đường dẫn · path following", w:4.0, h:2.23, start:{x:0, y:-0.798, th:0}, boxes:[], line:null, zones:[], noAxes:true, draw:drawTrack }
};
// Đường dẫn: nền xám, 2 vạch cam (mép đường) và vạch trắng đứt (tim đường), theo ảnh mẫu của bài path following.
function drawTrack(x, P, S){
  const W1 = FIELD.w*S, H1 = FIELD.h*S, path = pts => { x.beginPath(); pts.forEach((p, i) => { const [px, py] = P(p[0], p[1]); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); };
  x.fillStyle = "#8d9093"; x.fillRect(0, 0, W1, H1);   // tối hơn ảnh mẫu vì đèn sa bàn làm sáng lên
  x.lineJoin = "round"; x.strokeStyle = "#d9841a"; x.lineWidth = 36;
  path(stadium(1.12, 0.954)); x.stroke(); path(stadium(0.866, 0.622)); x.stroke();
  x.strokeStyle = "#f4f4f4"; x.lineWidth = 20; x.setLineDash([100, 80]); path(stadium(0.98, 0.798)); x.stroke(); x.setLineDash([]);
}
// Vật cản người dùng đặt / xoá được lưu theo từng sa bàn; BOX_DEFAULT giữ bố trí gốc để khôi phục.
const BOX_DEFAULT = {}; for (const k in MAPS) BOX_DEFAULT[k] = JSON.stringify(MAPS[k].boxes);
(() => {
  const s = store.get("jetbotlab.boxes.v1"); if (!s || typeof s !== "object") return;
  const ok = b => b && [b.x, b.y, b.w, b.d].every(v => typeof v === "number" && isFinite(v)) && b.w > 0 && b.w < 1.5 && b.d > 0 && b.d < 1.5;
  for (const k in s) if (Object.prototype.hasOwnProperty.call(MAPS, k) && Array.isArray(s[k])) MAPS[k].boxes = s[k].filter(ok).slice(0, 60).map(b => ({ x: b.x, y: b.y, w: b.w, d: b.d }));
})();
function saveBoxes(){ const o = {}; for (const k in MAPS) if (JSON.stringify(MAPS[k].boxes) !== BOX_DEFAULT[k]) o[k] = MAPS[k].boxes; store.set("jetbotlab.boxes.v1", o); }
let MAP = MAPS.open, MAPID = "open";
function allBoxes(){
  const t = 0.04, W = FIELD.w/2, H = FIELD.h/2;
  return MAP.boxes.concat([
    {x:0, y:H+t/2, w:FIELD.w+2*t, d:t, wall:1},{x:0, y:-H-t/2, w:FIELD.w+2*t, d:t, wall:1},
    {x:W+t/2, y:0, w:t, d:FIELD.h, wall:1},{x:-W-t/2, y:0, w:t, d:FIELD.h, wall:1}]);
}
let BOXES = allBoxes();

/* =====================================================================
   2. MÔ PHỎNG VẬT LÝ JETBOT
   ===================================================================== */
const RB = { D:0.065, TRACK:0.17, VMAX:0.6, TAU:0.08, TPR:1320, BODY_OFF:0, RADIUS:0.105, LIDAR_OFF:0.004, LIDAR_H:0.16, CAM_LOOK:0.16 };
const SIM = {
  t:0, t0:0, runT:0, x:0, y:0, th:0, vl:0, vr:0, cmd:[0,0], encL:0, encR:0, yaw:0, gyro:0, ax:0, ay:0, bumpT:0,
  angL:0, angR:0, lidarAng:0, sleepers:[], dragging:false, oled:["JetBot","IP 192.168.1.8","",""], oledDirty:true,
  clamp(v){ v = Number(v); if (!isFinite(v)) v = 0; return Math.max(-1, Math.min(1, v)); },
  setMotors(l, r){ this.cmd[0] = this.clamp(l); this.cmd[1] = this.clamp(r); },
  setMotor(i, v){ this.cmd[i ? 1 : 0] = this.clamp(v); },
  sleep(s){ s = Math.max(0, Number(s) || 0); return new Promise(res => this.sleepers.push({ until: this.t + s, res })); },
  wakeAll(){ const s = this.sleepers; this.sleepers = []; s.forEach(o => o.res()); },
  nextWake(){ let m = Infinity; for (const o of this.sleepers) if (o.until < m) m = o.until; return m; },
  collides(x, y){
    const cx = x + RB.BODY_OFF*Math.cos(this.th), cy = y + RB.BODY_OFF*Math.sin(this.th), r2 = RB.RADIUS*RB.RADIUS;
    for (const b of BOXES){
      const px = Math.max(b.x-b.w/2, Math.min(cx, b.x+b.w/2)), py = Math.max(b.y-b.d/2, Math.min(cy, b.y+b.d/2));
      if ((px-cx)*(px-cx)+(py-cy)*(py-cy) < r2) return true;
    }
    return false;
  },
  step(dt){
    const k = 1 - Math.exp(-dt/RB.TAU);
    if (this.dragging){ this.vl = this.vr = 0; }
    else { this.vl += (this.cmd[0]*RB.VMAX - this.vl)*k; this.vr += (this.cmd[1]*RB.VMAX - this.vr)*k; }
    const vOld = (this.vl + this.vr)/2;
    const v = vOld, w = (this.vr - this.vl)/RB.TRACK, mth = this.th + w*dt/2;
    const nx = this.x + v*Math.cos(mth)*dt, ny = this.y + v*Math.sin(mth)*dt;
    if (!this.dragging){
      if (this.collides(nx, ny)){
        this.bumpT = 0.3;
        if (!this.collides(nx, this.y)) this.x = nx; else if (!this.collides(this.x, ny)) this.y = ny;
      } else { this.x = nx; this.y = ny; }
      this.th += w*dt;
      if (this.th > Math.PI) this.th -= 2*Math.PI; if (this.th < -Math.PI) this.th += 2*Math.PI;
    }
    const circ = Math.PI*RB.D;
    this.encL += this.vl*dt/circ*RB.TPR; this.encR += this.vr*dt/circ*RB.TPR;
    this.angL += this.vl*dt/(RB.D/2); this.angR += this.vr*dt/(RB.D/2);
    this.ax += ((v - (this._vp||0))/dt - this.ax)*0.2; this._vp = v; this.ay = v*w;
    this.yaw += w*dt*180/Math.PI; this.gyro = w*180/Math.PI;
    this.bumpT = Math.max(0, this.bumpT - dt);
    this.lidarAng += dt*2*Math.PI*7;
    if (RUNM.on) runTrack(this, v, dt);
    this.t += dt;
    if (K.running) this.runT += dt;
    if (this.sleepers.length){
      const due = this.sleepers.filter(o => o.until <= this.t + 1e-9);
      if (due.length){ this.sleepers = this.sleepers.filter(o => o.until > this.t + 1e-9); this.woke = true; due.forEach(o => o.res()); }
    }
  },
  ray(ox, oy, dx, dy){
    let best = 12;
    for (const b of BOXES){
      let t0 = 0, t1 = Infinity, ok = true;
      for (let a = 0; a < 2; a++){
        const o = a ? oy : ox, d = a ? dy : dx, mn = a ? b.y-b.d/2 : b.x-b.w/2, mx = a ? b.y+b.d/2 : b.x+b.w/2;
        if (Math.abs(d) < 1e-9){ if (o < mn || o > mx){ ok = false; break; } }
        else { let ta = (mn-o)/d, tb = (mx-o)/d; if (ta > tb){ const s = ta; ta = tb; tb = s; } t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1){ ok = false; break; } }
      }
      if (ok && t0 < best) best = t0;
    }
    return best;
  },
  lidarOrigin(){ return [this.x + RB.LIDAR_OFF*Math.cos(this.th), this.y + RB.LIDAR_OFF*Math.sin(this.th)]; },
  lidarAt(deg){ const [ox, oy] = this.lidarOrigin(), a = this.th + deg*Math.PI/180; return Math.round(this.ray(ox, oy, Math.cos(a), Math.sin(a))*1000)/1000; },
  lidarScan(){ const out = new Array(360); for (let i = 0; i < 360; i++) out[i] = this.lidarAt(i); return out; },
  lidarMin(s, e){ s = Math.round(s); e = Math.round(e); if (e < s){ const t = s; s = e; e = t; } let m = 12; for (let a = s; a <= e; a++){ const d = this.lidarAt(((a%360)+360)%360); if (d < m) m = d; } return m; },
  onLine(px, py){
    if (MAP.px){ const c = mapPixel(px, py); return !!c && pixelIsLine(c, MAP.lineSpec); }
    const p = MAP.line; if (!p) return false;
    const hw = 0.0135; let best = 1e9;
    for (let i = 0; i < p.length; i++){
      const a = p[i], b = p[(i+1)%p.length], vx = b[0]-a[0], vy = b[1]-a[1], L2 = vx*vx+vy*vy;
      let t = L2 ? ((px-a[0])*vx + (py-a[1])*vy)/L2 : 0; t = Math.max(0, Math.min(1, t));
      const dx = a[0]+t*vx-px, dy = a[1]+t*vy-py, d = dx*dx+dy*dy; if (d < best) best = d;
    }
    return best < hw*hw;
  },
  linePos(){
    const c = Math.cos(this.th), s = Math.sin(this.th), fx = this.x + c*RB.CAM_LOOK, fy = this.y + s*RB.CAM_LOOK;
    let sum = 0, n = 0;
    for (let i = -20; i <= 20; i++){ const o = i*0.006; if (this.onLine(fx + s*o, fy - c*o)){ sum += o; n++; } }
    return n ? Math.round(sum/n/0.12*1000)/1000 : null;
  },
  color(){
    const px = this.x + Math.cos(this.th)*0.1, py = this.y + Math.sin(this.th)*0.1;
    for (const z of MAP.zones) if (Math.abs(px-z.x) <= z.w/2 && Math.abs(py-z.y) <= z.h/2) return z.c;
    if (MAP.px){ const c = mapPixel(px, py); return c ? pixelColorName(c) : null; }
    return null;
  },
  resetClock(){ this.t0 = this.t; this.runT = 0; },
  place(pose, resetSensors){
    this.x = pose.x; this.y = pose.y; this.th = pose.th; this.vl = this.vr = 0; this._vp = 0; this.ax = this.ay = 0;
    if (resetSensors){ this.encL = this.encR = 0; this.yaw = 0; this.gyro = 0; }
  },
  oledText(s, line){ line = Math.max(0, Math.min(3, line|0)); this.oled[line] = String(s).slice(0, 21); this.oledDirty = true; },
  oledClear(){ this.oled = ["","","",""]; this.oledDirty = true; }
};
window.SIM = SIM;

/* =====================================================================
   3. THƯ VIỆN PYTHON "jetbot" CHO KERNEL
   ===================================================================== */
const JETBOT_PY = `import _sim
import _pf
import math

class _Motor(object):
    def __init__(self, side):
        self._side = side
    def _get_value(self):
        return _sim.get_motor(self._side)
    def _set_value(self, v):
        _sim.set_motor(self._side, float(v))
    value = property(_get_value, _set_value)

class Robot(object):
    """JetBot: hai động cơ DC có encoder, tốc độ -1.0 .. 1.0"""
    def __init__(self, *args, **kwargs):
        self.left_motor = _Motor(0)
        self.right_motor = _Motor(1)
    def set_motors(self, left_speed, right_speed):
        _sim.set_motors(float(left_speed), float(right_speed))
    def forward(self, speed=1.0, duration=None):
        self.set_motors(speed, speed)
        self._hold(duration)
    def backward(self, speed=1.0, duration=None):
        self.set_motors(-speed, -speed)
        self._hold(duration)
    def left(self, speed=1.0, duration=None):
        self.set_motors(-speed, speed)
        self._hold(duration)
    def right(self, speed=1.0, duration=None):
        self.set_motors(speed, -speed)
        self._hold(duration)
    def stop(self):
        self.set_motors(0, 0)
    def bumped(self):
        return _sim.bumped()
    def _hold(self, duration):
        if duration is not None:
            _sim.sleep(float(duration))
            self.stop()

class Encoder(object):
    TICKS_PER_REV = 1320
    WHEEL_DIAMETER = 0.065
    def __init__(self, *args, **kwargs):
        pass
    def left(self):
        return _sim.encoder(0)
    def right(self):
        return _sim.encoder(1)
    def read(self):
        return (_sim.encoder(0), _sim.encoder(1))
    def reset(self):
        _sim.encoder_reset()
    def distance(self):
        k = math.pi * self.WHEEL_DIAMETER / self.TICKS_PER_REV
        return (_sim.encoder(0) * k, _sim.encoder(1) * k)
    def speed(self):
        v = _sim.wheel_speed()
        return (v[0], v[1])

class IMU(object):
    def __init__(self, *args, **kwargs):
        pass
    def yaw(self):
        return _sim.imu_yaw()
    def heading(self):
        return _sim.imu_yaw() % 360
    def gyro(self):
        return _sim.imu_gyro()
    def accel(self):
        a = _sim.imu_accel()
        return (a[0], a[1], a[2])
    def reset(self):
        _sim.imu_reset()

class Lidar(object):
    def __init__(self, *args, **kwargs):
        pass
    def scan(self):
        return _sim.lidar_scan()
    def distance(self, angle):
        return _sim.lidar_at(int(round(angle)) % 360)
    def min_distance(self, start=-180, end=180):
        return _sim.lidar_min(int(round(start)), int(round(end)))

class Camera(object):
    width = 224
    height = 224
    def __init__(self, *args, **kwargs):
        pass
    @classmethod
    def instance(cls, *args, **kwargs):
        return cls()
    def line_position(self):
        return _sim.line_position()
    def sees_line(self):
        return _sim.line_position() is not None
    def color(self):
        return _sim.color()
    def _get_value(self):
        return CameraImage(_sim.ai_capture())
    value = property(_get_value)
    def show(self):
        _sim.ai_show(_sim.ai_capture())
    def _cam(self):
        if getattr(self, '_cid', None) is None:
            self._cid = _pf.cam_new()
        return self._cid
    def observe(self, handler, names='value'):
        _pf.cam_observe(self._cam(), handler, CameraImage)
    def unobserve(self, handler, names='value'):
        _pf.cam_unobserve(self._cam(), handler)
    def unobserve_all(self):
        _pf.cam_stop(self._cam())
    def stop(self):
        if getattr(self, '_cid', None) is not None:
            _pf.cam_stop(self._cid)
    def start(self):
        pass

class CameraImage(object):
    """Anh 224x224 chup tu camera robot (mang numpy BGR: shape 224 x 224 x 3)"""
    shape = (224, 224, 3)
    _bgr = True
    def __init__(self, fid):
        self._id = fid
    def show(self):
        _sim.ai_show(self._id)
    def copy(self):
        return CameraImage(_pf.frame_copy(self._id))
    def __repr__(self):
        return "<CameraImage 224x224>"

class JpegImage(object):
    """Anh JPEG (bytes) tu bgr8_to_jpeg"""
    _bgr = False
    def __init__(self, fid):
        self._id = fid
    def show(self):
        _sim.ai_show(self._id)
    def __repr__(self):
        return "<JPEG 224x224>"

def bgr8_to_jpeg(value, quality=75):
    return JpegImage(value._id)

class Dataset(object):
    """Bo du lieu anh gom 2 thu muc: free va blocked"""
    def __init__(self, name='dataset'):
        self.name = str(name)
    def add(self, label, image=None):
        if label != 'free' and label != 'blocked':
            raise ValueError("label: 'free' / 'blocked'")
        return _sim.ai_add(self.name, label, -1 if image is None else image._id)
    def add_free(self, image=None):
        return self.add('free', image)
    def add_blocked(self, image=None):
        return self.add('blocked', image)
    def count(self, label=None):
        return _sim.ai_count(self.name, '' if label is None else str(label))
    def __len__(self):
        return self.count()
    def remove_last(self):
        _sim.ai_pop(self.name)
    def clear(self):
        _sim.ai_clear(self.name)
    def show(self, n=12):
        _sim.ai_gallery(self.name, int(n))
    def widget(self):
        _sim.ai_widget(self.name)

class CollisionModel(object):
    """Mang no-ron phan loai anh camera: blocked / free"""
    def __init__(self, hidden=32):
        self._h = _sim.ai_model_new(int(hidden))
    def train(self, dataset, epochs=30, test_size=0.2, lr=0.001):
        return _sim.ai_train(self._h, dataset.name, int(epochs), float(test_size), float(lr))
    def save(self, path='collision_model.pth'):
        _sim.ai_save(self._h, str(path))
    def load(self, path='collision_model.pth'):
        _sim.ai_load(self._h, str(path))
        return self
    def predict(self, image=None):
        return _sim.ai_predict(self._h, -1 if image is None else image._id)
    def __call__(self, image=None):
        return self.predict(image)

class OLED(object):
    def __init__(self, *args, **kwargs):
        pass
    def text(self, s, line=0):
        _sim.oled_text(str(s), int(line))
    def clear(self):
        _sim.oled_clear()
`;
const SIM_JS = `var $builtinmodule = function(name){
  var S = window.SIM, js = Sk.ffi.remapToJs, py = Sk.ffi.remapToPy, N = Sk.builtin.none.none$;
  var m = { __name__: new Sk.builtin.str("_sim") };
  function f(n, fn){ m[n] = new Sk.builtin.func(fn); }
  function fl(v){ return new Sk.builtin.float_(v); }
  f("set_motors", function(l, r){ S.setMotors(js(l), js(r)); codeMotors(); return N; });
  f("set_motor", function(i, v){ S.setMotor(js(i), js(v)); codeMotors(); return N; });
  f("get_motor", function(i){ return fl(S.cmd[js(i) ? 1 : 0]); });
  f("sleep", function(t){ return Sk.misceval.promiseToSuspension(S.sleep(js(t)).then(function(){ return N; })); });
  f("bumped", function(){ return S.bumpT > 0 ? Sk.builtin.bool.true$ : Sk.builtin.bool.false$; });
  f("encoder", function(i){ return new Sk.builtin.int_(Math.round(js(i) ? S.encR : S.encL)); });
  f("encoder_reset", function(){ S.encL = 0; S.encR = 0; return N; });
  f("wheel_speed", function(){ return py([Math.round(S.vl*1000)/1000, Math.round(S.vr*1000)/1000]); });
  f("imu_yaw", function(){ return fl(Math.round(S.yaw*100)/100); });
  f("imu_gyro", function(){ return fl(Math.round(S.gyro*100)/100); });
  f("imu_accel", function(){ return py([Math.round(S.ax*100)/100, Math.round(S.ay*100)/100, 9.81]); });
  f("imu_reset", function(){ S.yaw = 0; return N; });
  f("lidar_scan", function(){ return py(S.lidarScan()); });
  f("lidar_at", function(i){ return fl(S.lidarAt(js(i))); });
  f("lidar_min", function(a, b){ return fl(S.lidarMin(js(a), js(b))); });
  f("line_position", function(){ var v = S.linePos(); return v === null ? N : fl(v); });
  f("color", function(){ var c = S.color(); return c ? new Sk.builtin.str(c) : N; });
  f("oled_text", function(s, l){ S.oledText(js(s), js(l)); return N; });
  f("oled_clear", function(){ S.oledClear(); return N; });
  var A = window.AIJS, I = function(v){ return new Sk.builtin.int_(v); };
  function err(e){ return e instanceof Error ? new Sk.builtin.ValueError(e.message) : e; }
  function g(n, fn){ m[n] = new Sk.builtin.func(function(){ try { return fn.apply(null, arguments); } catch (e) { throw err(e); } }); }
  g("ai_capture", function(){ return I(A.capture()); });
  g("ai_show", function(id){ A.show(js(id)); return N; });
  g("ai_add", function(n, l, id){ return I(A.add(js(n), js(l), js(id))); });
  g("ai_count", function(n, l){ return I(A.count(js(n), js(l))); });
  g("ai_pop", function(n){ A.pop(js(n)); return N; });
  g("ai_clear", function(n){ A.clear(js(n)); return N; });
  g("ai_gallery", function(n, k){ A.gallery(js(n), js(k)); return N; });
  g("ai_widget", function(n){ A.widget(js(n)); return N; });
  g("ai_model_new", function(h){ return I(A.newModel(js(h))); });
  g("ai_train", function(h, n, e, ts, lr){ return Sk.misceval.promiseToSuspension(A.train(js(h), js(n), js(e), js(ts), js(lr)).then(function(v){ return fl(v); }, function(e){ throw err(e); })); });
  g("ai_save", function(h, p){ A.save(js(h), js(p)); return N; });
  g("ai_load", function(h, p){ A.load(js(h), js(p)); return N; });
  g("ai_predict", function(h, id){ return fl(A.predict(js(h), js(id))); });
  return m;
};`;
const TIME_JS = `var $builtinmodule = function(name){
  var S = window.SIM, m = { __name__: new Sk.builtin.str("time") };
  m.sleep = new Sk.builtin.func(function(t){
    if (t === undefined) throw new Sk.builtin.TypeError("sleep() cần 1 tham số: số giây");
    return Sk.misceval.promiseToSuspension(S.sleep(Sk.ffi.remapToJs(t)).then(function(){ return Sk.builtin.none.none$; }));
  });
  m.time = new Sk.builtin.func(function(){ return new Sk.builtin.float_(Math.round((S.t - S.t0)*1000)/1000); });
  m.monotonic = m.time; m.perf_counter = m.time;
  // giờ thật cho datetime.now(), strftime (time.time() là đồng hồ mô phỏng nên số nhỏ: khi đó dùng giờ hiện tại)
  function tm(t, utc){
    var ms = t === undefined || t === Sk.builtin.none.none$ || Sk.ffi.remapToJs(t) < 1e9 ? Date.now() : Sk.ffi.remapToJs(t)*1000, d = new Date(ms), g = function(k){ return d[(utc ? "getUTC" : "get") + k](); };
    var y = g("FullYear"), jan = utc ? Date.UTC(y, 0, 1) : new Date(y, 0, 1).getTime(), yday = Math.floor((ms - jan)/864e5) + 1;
    return new Sk.builtin.tuple([y, g("Month") + 1, g("Date"), g("Hours"), g("Minutes"), g("Seconds"), (g("Day") + 6) % 7, yday, utc ? 0 : -1].map(function(v){ return new Sk.builtin.int_(v); }));
  }
  m.localtime = new Sk.builtin.func(function(t){ return tm(t, false); });
  m.gmtime = new Sk.builtin.func(function(t){ return tm(t, true); });
  m.struct_time = new Sk.builtin.func(function(tp){ return new Sk.builtin.tuple(Sk.ffi.remapToJs(tp).map(function(v){ return new Sk.builtin.int_(v); })); });
  m.strftime = new Sk.builtin.func(function(fmt, tp){
    var a = tp === undefined ? Sk.ffi.remapToJs(tm(undefined, false)) : Sk.ffi.remapToJs(tp), p2 = function(v){ return String(v).padStart(2, "0"); };
    var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], DAY = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
    var map = { Y: a[0], m: p2(a[1]), d: p2(a[2]), H: p2(a[3]), M: p2(a[4]), S: p2(a[5]), y: p2(a[0] % 100), b: MON[a[1]-1], B: MON[a[1]-1], a: DAY[a[6]], A: DAY[a[6]], j: String(a[7]).padStart(3, "0"), p: a[3] < 12 ? "AM" : "PM", I: p2(a[3] % 12 || 12), f: "000000", "%": "%" };
    return new Sk.builtin.str(Sk.ffi.remapToJs(fmt).replace(/%([a-zA-Z%])/g, function(x, c){ return map[c] !== undefined ? String(map[c]) : x; }));
  });
  m.timezone = new Sk.builtin.int_(new Date().getTimezoneOffset()*60); m.altzone = m.timezone; m.daylight = new Sk.builtin.int_(0);
  return m;
};`;
const PYLIB = { "src/lib/jetbot.py": JETBOT_PY, "src/lib/_sim.js": SIM_JS, "src/lib/time.js": TIME_JS };
// Chỉ cho phép thư viện an toàn: không DOM, không mạng, không chạy JavaScript.
const PY_ALLOWED = new Set(["jetbot","_sim","time","math","random","re","string","collections","itertools","functools","operator","copy","bisect","heapq","array","keyword","textwrap","datetime","numbers","abc","types","__future__","fractions","json"]);
function pyRead(x){
  if (PYLIB[x] !== undefined) return PYLIB[x];
  // JetBot Lab có bản .py (VD numpy mô phỏng) thì bỏ qua bản .js có sẵn của Skulpt
  if (/\.js$/.test(x) && PYLIB[x.replace(/\.js$/, ".py")] !== undefined) throw "File not found: '" + x + "'";
  const m = /^src\/lib\/([^\/.]+)/.exec(x);
  if (m && !PY_ALLOWED.has(m[1])) throw "File not found: '" + x + "'";
  if (!Sk.builtinFiles || Sk.builtinFiles.files[x] === undefined) throw "File not found: '" + x + "'";
  return Sk.builtinFiles.files[x];
}

/* 4. BÀI MẪU: LESSONS, LESSONS_EN, BUILTIN_META ở lessons.js (nạp trước app.js, trang Giáo viên dùng chung) */
const lessonIn = (l, lang) => lang === "en" ? Object.assign({}, l, LESSONS_EN[l.id]) : l;
const API_EN = {"robot = Robot()": "Two DCGM-370 motors with encoders, Ø 65 mm wheels, 17 cm apart.", "robot.forward(0.4)": "Drive forward. Optional duration=seconds stops automatically.", "robot.backward(0.4)": "Drive backward.", "robot.left(0.3)": "Spin left in place (left wheel back, right wheel forward).", "robot.right(0.3)": "Spin right in place.", "robot.set_motors(0.4, 0.2)": "Set left and right speeds separately (-1.0 … 1.0).", "robot.left_motor.value = 0.3": "Read / write each motor's speed.", "robot.stop()": "Stop both motors.", "robot.bumped()": "True if the robot just hit something.", "enc = Encoder()": "Optical encoder, 1320 ticks per wheel turn, Ø 65 mm wheel.", "enc.read()": "(left ticks, right ticks).", "enc.distance()": "(left metres, right metres) since the last reset.", "enc.speed()": "Wheel speed (m/s).", "enc.reset()": "Reset the counters to 0.", "imu = IMU()": "9-axis attitude sensor on the driver board.", "imu.yaw()": "Angle turned (degrees), left is positive, does not wrap back to 0.", "imu.heading()": "Heading 0 … 360 degrees.", "imu.gyro()": "Turn rate around the z axis (degrees/s).", "imu.accel()": "Acceleration (ax, ay, az) m/s².", "imu.reset()": "Set yaw to 0.", "lidar = Lidar()": "360° scanning Lidar, 12 m range.", "lidar.scan()": "List of 360 distances (m), index = angle, 0 is the front.", "lidar.distance(90)": "Distance at one angle (90 = left, -90 = right).", "lidar.min_distance(-30, 30)": "Smallest distance within an arc of angles.", "camera = Camera()": "CSI camera at the front of the robot.", "camera.line_position()": "Black line offset: -1 left … +1 right, None if the line is lost.", "camera.sees_line()": "True if the line is visible.", "camera.color()": "Colour of the square under the camera: \"red\", \"green\", \"blue\", \"yellow\" or None.", "oled = OLED()": "4-line OLED screen on the robot.", "oled.text(\"Xin chao\", 0)": "Write text on line 0 … 3.", "oled.clear()": "Clear the screen.", "camera.value": "Take a 224×224 snapshot from the robot camera.", "camera.value.show()": "Show the camera image in the output.", "dataset = Dataset('dataset')": "Image dataset with two folders, free and blocked, kept in the browser.", "dataset.widget()": "Show the live camera and the add free / add blocked buttons.", "dataset.add_free()": "Take a snapshot and label it free.", "dataset.add_blocked()": "Take a snapshot and label it blocked.", "dataset.count('free')": "Number of images with a label (empty: all).", "dataset.show(12)": "Show the newest images.", "dataset.clear()": "Delete every image.", "model = CollisionModel()": "Neural network 768 → 32 → 2 that classifies blocked / free.", "model.train(dataset, epochs=30)": "Train, print accuracy per epoch, return the best accuracy.", "model.save('collision_model.pth')": "Save the model in the browser.", "model.load('collision_model.pth')": "Load a saved model.", "model.predict(camera.value)": "Probability of being blocked, 0 to 1.", "time.sleep(0.5)": "Wait in simulated time (seconds).", "time.time()": "Simulated time (seconds), reset by Restart or Back to start."};
const MAP_EN = {"open": "Open field · 10 cm grid", "line": "Line track", "obst": "Obstacles · Lidar", "maze": "Maze · wall following", "arena": "AI obstacle avoidance · camera", "track": "Road · path following"};
const mapName = id => !MAPS[id] ? id : LANG === "en" ? (MAP_EN[id] || MAPS[id].name) : MAPS[id].name;
const ANCHOR_EN = {"Camera góc rộng": "Wide-angle camera", "trên mạch Waveshare": "on Waveshare board", "Động cơ + encoder": "Motor + encoder", "trái": "left", "phải": "right", "Pin 3×18650": "3×18650 battery", "Bánh tự do": "Caster", "trước": "front", "sau": "rear"};
const tA = s => LANG === "en" ? (ANCHOR_EN[s] || s) : s;
const API = [
 ["Robot", "from jetbot import Robot", [
  ["robot = Robot()", "Hai động cơ DCGM-370 có encoder, bánh Ø 65 mm, cách nhau 17 cm."],
  ["robot.forward(0.4)", "Tiến. Tham số tuỳ chọn duration=giây sẽ tự dừng."],
  ["robot.backward(0.4)", "Lùi."],
  ["robot.left(0.3)", "Quay trái tại chỗ (bánh trái lùi, bánh phải tiến)."],
  ["robot.right(0.3)", "Quay phải tại chỗ."],
  ["robot.set_motors(0.4, 0.2)", "Đặt tốc độ trái, phải riêng (-1.0 … 1.0)."],
  ["robot.left_motor.value = 0.3", "Đọc / ghi tốc độ từng động cơ."],
  ["robot.stop()", "Dừng cả hai động cơ."],
  ["robot.bumped()", "True nếu robot vừa va chạm."]]],
 ["Encoder", "from jetbot import Encoder", [
  ["enc = Encoder()", "Encoder quang 1320 xung/vòng, bánh Ø 65 mm."],
  ["enc.read()", "(xung trái, xung phải)."],
  ["enc.distance()", "(mét trái, mét phải) tính từ lần reset."],
  ["enc.speed()", "Tốc độ bánh (m/s)."],
  ["enc.reset()", "Đưa bộ đếm về 0."]]],
 ["IMU", "from jetbot import IMU", [
  ["imu = IMU()", "Cảm biến tư thế 9 trục trên mạch điều khiển."],
  ["imu.yaw()", "Góc đã quay (độ), quay trái là dương, không bị cuộn về 0."],
  ["imu.heading()", "Hướng 0 … 360 độ."],
  ["imu.gyro()", "Tốc độ quay quanh trục z (độ/s)."],
  ["imu.accel()", "Gia tốc (ax, ay, az) m/s²."],
  ["imu.reset()", "Đặt yaw về 0."]]],
 ["Lidar", "from jetbot import Lidar", [
  ["lidar = Lidar()", "Lidar quét 360°, tầm xa 12 m."],
  ["lidar.scan()", "Danh sách 360 khoảng cách (m), chỉ số = góc, 0 là phía trước."],
  ["lidar.distance(90)", "Khoảng cách tại một góc (90 = trái, -90 = phải)."],
  ["lidar.min_distance(-30, 30)", "Khoảng cách nhỏ nhất trong một cung góc."]]],
 ["Camera", "from jetbot import Camera", [
  ["camera = Camera()", "Camera CSI phía trước robot."],
  ["camera.line_position()", "Độ lệch vạch đen: -1 trái … +1 phải, None nếu mất vạch."],
  ["camera.sees_line()", "True nếu thấy vạch."],
  ["camera.color()", "Màu ô dưới camera: \"red\", \"green\", \"blue\", \"yellow\" hoặc None."]]],
 ["OLED", "from jetbot import OLED", [
  ["oled = OLED()", "Màn hình OLED 4 dòng trên robot."],
  ["oled.text(\"Xin chao\", 0)", "Ghi chữ lên dòng 0 … 3."],
  ["oled.clear()", "Xoá màn hình."]]],
 ["AI", "from jetbot import Dataset, CollisionModel", [["camera.value", "Chụp ảnh 224×224 từ camera robot."], ["camera.value.show()", "Hiện ảnh camera trong ô kết quả."], ["dataset = Dataset('dataset')", "Bộ dữ liệu ảnh gồm 2 thư mục free và blocked, lưu trong trình duyệt."], ["dataset.widget()", "Hiện camera trực tiếp và nút add free / add blocked."], ["dataset.add_free()", "Chụp ảnh hiện tại, gán nhãn free."], ["dataset.add_blocked()", "Chụp ảnh hiện tại, gán nhãn blocked."], ["dataset.count('free')", "Số ảnh của một nhãn (bỏ trống: tất cả)."], ["dataset.show(12)", "Xem các ảnh mới nhất."], ["dataset.clear()", "Xoá toàn bộ ảnh."], ["model = CollisionModel()", "Mạng nơ-ron 768 → 32 → 2 phân loại blocked / free."], ["model.train(dataset, epochs=30)", "Huấn luyện, in độ chính xác mỗi epoch, trả về độ chính xác tốt nhất."], ["model.save('collision_model.pth')", "Lưu mô hình vào trình duyệt."], ["model.load('collision_model.pth')", "Nạp mô hình đã lưu."], ["model.predict(camera.value)", "Xác suất bị chặn, từ 0 đến 1."]]],
 ["time", "import time", [
  ["time.sleep(0.5)", "Chờ theo thời gian mô phỏng (giây)."],
  ["time.time()", "Thời gian mô phỏng (giây), về 0 khi Khởi động lại hoặc Về xuất phát."]]]
];

/* =====================================================================
   5. NOTEBOOK
   ===================================================================== */
let CELLS = [], ACTIVE = null, uid = 0;
const cellsEl = $("#cells");
cellsEl.addEventListener("click", e => { const b = e.target.closest(".say"); if (b) speak(b.dataset.say, b); });
cellsEl.addEventListener("dblclick", e => { if (e.target.closest(".say")) e.stopPropagation(); }, true);
const KW = "and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|True|False|None";
const BI = "print|range|len|abs|min|max|round|int|float|str|list|dict|tuple|set|enumerate|sum|sorted|input|type|isinstance|zip|map";
const TOK = new RegExp(`(#.*$)|([rRbBfF]?(?:"""[\\s\\S]*?(?:"""|$)|'''[\\s\\S]*?(?:'''|$)|"(?:\\\\.|[^"\\\\\\n])*"?|'(?:\\\\.|[^'\\\\\\n])*'?))|\\b(\\d+\\.?\\d*(?:e[+-]?\\d+)?)\\b|\\b(${KW})\\b|\\b(self)\\b|\\b(${BI})\\b(?=\\s*\\()|\\b([A-Za-z_]\\w*)(?=\\s*\\()`, "gm");
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
function highlight(src){
  let out = "", last = 0, m; TOK.lastIndex = 0;
  while ((m = TOK.exec(src))){
    if (m[0] === ""){ TOK.lastIndex++; continue; }
    out += esc(src.slice(last, m.index));
    const cls = m[1] ? "com" : m[2] ? "str" : m[3] ? "num" : m[4] ? "kw" : m[5] ? "self" : m[6] ? "bi" : "fn";
    out += `<span class="t-${cls}">${esc(m[0])}</span>`; last = m.index + m[0].length;
  }
  return out + esc(src.slice(last)) + "\n";
}
// Markdown kiểu Jupyter / Colab: đoạn văn gộp dòng, `code` và ``code``, **đậm**, *nghiêng*, _nghiêng_, [liên kết](https://…),
// tiêu đề #…######, danh sách - / 1., trích dẫn > nhiều dòng, khối ``` có tô màu Python.
// HTML trong ghi chú (như Jupyter): chỉ giữ thẻ / thuộc tính / CSS an toàn, không script, không url(), không sự kiện on*.
const HTML_TAGS = new Set("div span p br hr b strong i em u s sub sup small mark code pre ul ol li table thead tbody tr th td center details summary h1 h2 h3 h4 h5 h6 blockquote img".split(" "));
const HTML_VOID = new Set(["br", "hr", "img"]);
const CSS_OK = /^(color|background|background-color|border(-(left|right|top|bottom))?(-(color|width|style|radius))?|border-radius|padding(-(left|right|top|bottom))?|margin(-(left|right|top|bottom))?|text-align|font-(weight|style|size)|text-decoration|width|max-width|min-width|height|display|gap|align-items|justify-content|line-height|vertical-align|list-style(-type)?)$/;
let MD_ATT = null;
// CSP (style-src không có unsafe-inline) chặn thuộc tính style trong HTML, nhưng cho phép gán qua element.style.
function applyCss(root){ root.querySelectorAll("[data-css]").forEach(el => { el.style.cssText = el.dataset.css; el.removeAttribute("data-css"); }); }
const SPEAKER = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6h2.5l3.5-3v10l-3.5-3H2.5z" fill="currentColor"/><path d="M10.6 5.4a3.6 3.6 0 0 1 0 5.2M12.4 3.6a6.1 6.1 0 0 1 0 8.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
// Đọc từ vựng bằng giọng Anh (en-GB) qua Web Speech API của trình duyệt.
function speak(text, btn){
  const S = window.speechSynthesis;
  if (!S || typeof SpeechSynthesisUtterance === "undefined"){ toast(t("sayNone")); return; }
  S.cancel(); document.querySelectorAll(".say.speaking").forEach(b => b.classList.remove("speaking"));
  const u = new SpeechSynthesisUtterance(text), vs = S.getVoices();
  u.lang = "en-GB"; u.rate = 0.85;
  u.voice = vs.find(v => v.lang === "en-GB" && /natural|google|online/i.test(v.name)) || vs.find(v => v.lang === "en-GB") || vs.find(v => /^en[-_]/i.test(v.lang)) || null;
  if (btn){ btn.classList.add("speaking"); u.onend = u.onerror = () => btn.classList.remove("speaking"); }
  S.speak(u);
}
if (window.speechSynthesis) speechSynthesis.getVoices();
const attr = v => esc(String(v)).replace(/"/g, "&quot;");
function imgSrc(src){
  const m = /^attachment:(.+)$/.exec(src);
  if (m){ const d = MD_ATT && MD_ATT[decodeURIComponent(m[1])]; if (!d) return null; const mime = Object.keys(d)[0]; return `data:${mime};base64,${d[mime]}`; }
  if (/^\/lessons\/[a-z0-9\-\/]+\.(png|jpe?g|webp|gif)$/i.test(src) && !src.includes("..")) return src;
  if (/^\/api\/asset\?p=assets\/[a-f0-9]{16,64}\.(png|jpe?g|webp|gif)$/.test(src)) return src;
  return /^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/]+=*$/.test(src) ? src : null;
}
function cleanTag(tag){
  const m = /^<\s*(\/)?\s*([a-zA-Z][a-zA-Z0-9]*)([^>]*?)\/?\s*>$/.exec(tag); if (!m) return null;
  const name = m[2].toLowerCase(); if (!HTML_TAGS.has(name)) return null;
  if (m[1]) return HTML_VOID.has(name) ? "" : `</${name}>`;
  let out = "<" + name; const re = /([a-zA-Z][a-zA-Z0-9-]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g; let a;
  while ((a = re.exec(m[3]))){
    const k = a[1].toLowerCase(), v = a[3] ?? a[4] ?? a[5] ?? "";
    if (k === "style"){
      const css = v.split(";").map(d => d.split(":")).filter(([p, val]) => p && val !== undefined && CSS_OK.test(p.trim().toLowerCase()) && !/url\s*\(|expression|javascript:|@import|[<>\\]/i.test(val)).map(([p, ...val]) => p.trim().toLowerCase() + ":" + val.join(":").trim()).join(";");
      if (css) out += ` data-css="${attr(css)}"`;
    } else if (["align", "colspan", "rowspan", "width", "height", "alt", "title"].includes(k)) out += ` ${k}="${attr(v)}"`;
    else if (k === "src" && name === "img"){ const s = imgSrc(v); if (s) out += ` src="${attr(s)}"`; else return null; }
  }
  if (name === "img" && !/ src="/.test(out)) return null;
  return out + ">";
}
// Từ khoá `…` trong ghi chú được tô màu theo loại để học sinh dễ phân biệt.
const PY_KW = /^(import|from|def|class|for|while|if|elif|else|return|print|with|try|except|lambda|global|pass|break|continue)\b/;
function codeKind(s){
  const x = s.trim();
  if (/^<[^<>]+>$/.test(x)) return "ph";
  if (!/[()=]/.test(x) && /^(ctrl|control|shift|alt|cmd|command|option|enter|return|esc|escape|tab|space|backspace|delete|del|home|end|f\d{1,2}|↑|↓|←|→)(\s*\+\s*\S+)*$/i.test(x)) return "key";
  if (/^-?\d+(\.\d+)?(e-?\d+)?\s*(%|°|cm|mm|m|s|ms|px|x|×|fps)?$/i.test(x) || /^(True|False|None)$/.test(x) || /^(["']).*\1$/.test(x)) return "val";
  if ((/[\\/]/.test(x) && !/[()=]/.test(x)) || /\.(jpe?g|png|gif|webp|py|ipynb|pth|onnx|zip|csv|json|txt|md|ya?ml)$/i.test(x) || /^(dataset|data|folder|dir)(_\w+)?$/i.test(x)) return "file";
  if (/[()=\[\]{}+*\/:,]/.test(x) || /\w\.\w/.test(x) || PY_KW.test(x) || /\s/.test(x)) return "code";
  if (/^[A-Z][A-Za-z0-9]*$/.test(x)) return "cls";
  return "name";
}
function codeChip(src){
  const k = codeKind(src);
  const inner = k === "ph" ? esc(src) : esc(src).replace(/&lt;[^&<>]{1,40}?&gt;/g, m => `<span class="ph">${m}</span>`);
  return `<code class="k-${k}" title="${attr(t("k_" + k))}">${inner}</code>`;
}
function mdInline(s){
  const keep = [], hold = h => "\u0000" + (keep.push(h) - 1) + "\u0000";
  s = s.replace(/``(.+?)``|`([^`]+)`/g, (_, a, b) => hold(codeChip(a ?? b)));
  // ![alt](src "say:obstacle@24,44.5|collision@46.9,44.5") → ảnh có nút loa nổi tại toạ độ % (x, y) trên ảnh
  s = s.replace(/!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"([^"]*)")?\s*\)/g, (_, alt, src, title) => {
    const u = imgSrc(src);
    if (u && title && title.startsWith("say:")){
      const spots = title.slice(4).split("|").map(p => /^(.{1,200})@(\d{1,3}(?:\.\d+)?),(\d{1,3}(?:\.\d+)?)$/.exec(p.trim())).filter(m => m && +m[2] <= 100 && +m[3] <= 100);
      return hold(`<span class="imgsay"><img src="${attr(u)}" alt="${attr(alt)}">` + spots.map(m => `<button type="button" class="say spot" data-css="left:${+m[2]}%;top:${+m[3]}%" data-say="${attr(m[1].trim())}" title="${attr(t("sayT") + ": " + m[1].trim())}" aria-label="${attr(t("sayT") + ": " + m[1].trim())}">${SPEAKER}</button>`).join("") + "</span>");
    }
    if (u) return hold(`<img src="${attr(u)}" alt="${attr(alt)}">`);
    return /^https?:\/\//.test(src) ? hold(`<a href="${attr(src)}" target="_blank" rel="noopener noreferrer">${esc(alt || src)}</a>`) : hold(esc(alt));
  });
  // [🔊](say:obstacle) → nút loa đọc từ bằng giọng Anh
  s = s.replace(/\[([^\]]*)\]\(say:([^)]{1,300})\)/g, (_, txt, words) => {
    const label = txt.replace(/🔊/g, "").trim();
    return hold(`<button type="button" class="say" data-say="${attr(words.trim())}" title="${attr(t("sayT") + ": " + words.trim())}">${SPEAKER}${label ? `<span>${esc(label)}</span>` : ""}</button>`);
  });
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, txt, url) => hold(`<a href="${attr(url)}" target="_blank" rel="noopener noreferrer">${esc(txt)}</a>`));
  s = s.replace(/&(#\d{1,7}|#x[0-9a-fA-F]{1,6}|[a-zA-Z][a-zA-Z0-9]{1,31});/g, m => hold(m));
  s = s.replace(/<\/?[a-zA-Z][^<>]*>/g, m => { const c = cleanTag(m); return c === null ? m : hold(c); });
  s = esc(s)
    .replace(/\*\*\*([^*]+)\*\*\*/g, "<b><em>$1</em></b>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/__([^_]+)__/g, "<b>$1</b>")
    .replace(/\*([^*\s][^*]*)\*/g, "<em>$1</em>").replace(/(^|[^\w])_([^_\s][^_]*)_(?!\w)/g, "$1<em>$2</em>");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[i]);
}
function mdRender(src, att){
  const prevAtt = MD_ATT; MD_ATT = att || null;
  try { return mdBlocks(src); } finally { MD_ATT = prevAtt; }
}
// Khung màu cho trích dẫn mở đầu bằng nhãn in đậm: > **Kiến thức:** / **Lưu ý:** / **Mẹo:** / **Cảnh báo:** / **Trên sa bàn ảo:**
function calloutKind(line){
  const m = /^\s*(?:\p{Extended_Pictographic}️?\s*)?\*\*([^*]{2,40}?)\*\*/u.exec(line); if (!m) return "";
  const k = m[1].toLowerCase().replace(/[\s:：.!]+$/u, "").trim();
  return /^(kiến thức|lý thuyết|lí thuyết|ghi nhớ|theory|key idea|remember)/.test(k) ? "know"
    : /^(lưu ý|chú ý|note)/.test(k) ? "note"
    : /^(mẹo|gợi ý|tip|hint)/.test(k) ? "tip"
    : /^(cảnh báo|nguy hiểm|warning|caution)/.test(k) ? "warn"
    : /^(trên sa bàn ảo|in the simulator|on the virtual)/.test(k) ? "sim" : "";
}
function mdBlocks(src){
  const lines = src.replace(/\r/g, "").split("\n"); let html = "", i = 0;
  const HTML_LINE = /^\s*(<\/?[a-zA-Z][^<>]*>\s*)+$/;
  const SEP = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;
  const cellsOf = l => { let s = l.trim(); if (s.startsWith("|")) s = s.slice(1); if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1); return s.split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|")); };
  const isTable = j => j + 1 < lines.length && lines[j].includes("|") && SEP.test(lines[j + 1]) && cellsOf(lines[j]).length === cellsOf(lines[j + 1]).length;
  const isBlock = l => /^\s*(#{1,6} |[-*+] |\d+[.)] |>|```)/.test(l) || HTML_LINE.test(l);
  const startsBlock = j => isBlock(lines[j]) || isTable(j);
  while (i < lines.length){
    const l = lines[i];
    if (!l.trim()){ i++; continue; }
    if (HTML_LINE.test(l)){ html += l.match(/<\/?[a-zA-Z][^<>]*>/g).map(tg => cleanTag(tg) ?? esc(tg)).join(""); i++; continue; }
    if (/^\s*```/.test(l)){
      const body = []; i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) body.push(lines[i++]);
      i++; html += `<pre class="mdpre"><code>${highlight(body.join("\n")).replace(/\n$/, "")}</code></pre>`; continue;
    }
    const h = l.match(/^\s*(#{1,6}) (.*)/);
    if (h){ html += `<h${h[1].length}>${mdInline(h[2])}</h${h[1].length}>`; i++; continue; }
    if (/^\s*>/.test(l)){
      const q = []; while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*> ?/, ""));
      const kind = calloutKind(q.find(s => s.trim()) || "");   // "> **Kiến thức:** …" → khung màu
      html += `<blockquote${kind ? ` class="co co-${kind}"` : ""}>` + mdBlocks(q.join("\n")) + "</blockquote>"; continue;
    }
    if (isTable(i)){
      const head = cellsOf(lines[i]), al = cellsOf(lines[i + 1]).map(c => /^:-+:$/.test(c) ? "center" : /-:$/.test(c) ? "right" : ""); i += 2;
      const cell = (c, k, tag) => `<${tag}${al[k] ? ` data-css="text-align:${al[k]}"` : ""}>${mdInline(c)}</${tag}>`;
      let body = "";
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")){ const r = cellsOf(lines[i++]); body += "<tr>" + head.map((_, k) => cell(r[k] ?? "", k, "td")).join("") + "</tr>"; }
      html += `<div class="mdtable"><table><thead><tr>${head.map((c, k) => cell(c, k, "th")).join("")}</tr></thead><tbody>${body}</tbody></table></div>`; continue;
    }
    const li = l.match(/^\s*([-*+]|\d+[.)]) /);
    if (li){
      const ol = /\d/.test(li[1]), re = ol ? /^\s*\d+[.)] / : /^\s*[-*+] /; let items = "";
      while (i < lines.length && re.test(lines[i])){
        let it = lines[i++].replace(re, "");
        while (i < lines.length && lines[i].trim() && !startsBlock(i)) it += " " + lines[i++].trim();
        items += "<li>" + mdInline(it) + "</li>";
      }
      html += ol ? `<ol>${items}</ol>` : `<ul>${items}</ul>`; continue;
    }
    const p = [l.trim()]; i++;
    while (i < lines.length && lines[i].trim() && !startsBlock(i)) p.push(lines[i++].trim());
    html += "<p>" + p.map(mdInline).join(" ") + "</p>";
  }
  return html || '<p class="md-empty">' + esc(t("mdEmpty")) + '</p>';
}
const ICON = {
  run:'<svg width="11" height="11" viewBox="0 0 12 12"><path d="M2.5 1.5l8 4.5-8 4.5z" fill="currentColor"/></svg>',
  stop:'<svg width="10" height="10" viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="9" height="9" rx="1" fill="currentColor"/></svg>',
  up:'<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 8l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  down:'<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  type:'<svg width="13" height="12" viewBox="0 0 13 12"><text x="0" y="10" font-size="10" font-family="monospace" fill="currentColor">M↓</text></svg>',
  del:'<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 3.5h7M5 3.5V2h2v1.5M3.5 3.5l.5 7h4l.5-7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  lock:'<svg width="12" height="12" viewBox="0 0 12 12"><rect x="2.2" y="5.2" width="7.6" height="5.6" rx="1" fill="currentColor"/><path d="M3.9 5.2V3.8a2.1 2.1 0 0 1 4.2 0v1.4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  unlock:'<svg width="12" height="12" viewBox="0 0 12 12"><rect x="2.2" y="5.2" width="7.6" height="5.6" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M3.9 5.2V3.8a2.1 2.1 0 0 1 4.1-.6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'
};
// Khoá ô như Jupyter: metadata "editable": false (không sửa) và "deletable": false (không xoá). Ô khoá vẫn chạy được.
function cellMeta(m){ const o = {}; if (m && m.editable === false) o.editable = false; if (m && m.deletable === false) o.deletable = false; return Object.keys(o).length ? o : null; }
const canEdit = c => !(c.meta && c.meta.editable === false), canDelete = c => !(c.meta && c.meta.deletable === false);
let lockHintT = 0;
function lockHint(key){ const n = Date.now(); if (n - lockHintT > 1500){ lockHintT = n; toast(t(key)); } }
function applyLock(c){
  const ed = canEdit(c), del = canDelete(c);
  c.ta.readOnly = !ed; c.el.classList.toggle("locked", !ed); c.el.classList.toggle("nodel", !del);
  if (!ed) c.el.classList.remove("editing");
  const q = a => c.el.querySelector(`[data-a="${a}"]`);
  q("del").disabled = !del; q("type").disabled = !ed; q("up").disabled = q("down").disabled = !ed;
  const lb = q("lock"); lb.innerHTML = ed && del ? ICON.unlock : ICON.lock; lb.title = t(ed && del ? "cLock" : "cUnlock"); lb.setAttribute("aria-pressed", !(ed && del));
}
function setLock(c, locked){ c.meta = locked ? { editable: false, deletable: false } : null; applyLock(c); gutter(c); save(); }
function makeCell(type, src, att, meta){
  const c = { id: ++uid, type, src: src || "", att: att || null, meta: cellMeta(meta), count: null, state: "", errLine: 0 };
  const el = document.createElement("div");
  el.className = "cell" + (type === "md" ? " mdc" : "");
  el.innerHTML = `<div class="gut"><span class="pr"></span><button class="grip" title="${t("grip")}" aria-label="${t("grip")}"><svg width="10" height="16" viewBox="0 0 10 16"><g fill="currentColor"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></g></svg></button></div><div class="cbody"><div class="ed"><div class="errbar" hidden></div><pre class="hl" aria-hidden="true"></pre><textarea id="cell-${c.id}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${t(type === "md" ? "cellMd" : "cellCode")}"></textarea></div>${type === "md" ? '<div class="md"></div>' : ""}<div class="out" aria-live="polite"></div></div>
  <div class="ctools"><button class="r" data-a="run" title="${t("cRun")}">${ICON.run}</button><button data-a="up" title="${t("cUp")}">${ICON.up}</button><button data-a="down" title="${t("cDown")}">${ICON.down}</button><button data-a="type" title="${t("cType")}">${ICON.type}</button><button data-a="lock">${ICON.unlock}</button><button data-a="del" title="${t("cDel")}">${ICON.del}</button></div>`;
  c.el = el; c.ta = el.querySelector("textarea"); c.hl = el.querySelector("pre"); c.out = el.querySelector(".out");
 c.gut = el.querySelector(".gut .pr"); el._cell = c; bindGrip(c, el.querySelector(".grip"));
  c.md = el.querySelector(".md"); c.errbar = el.querySelector(".errbar");
  c.ta.value = c.src;
  c.ta.addEventListener("input", () => { c.src = c.ta.value; c.ran = ""; paint(c); if (c.errLine){ c.errLine = 0; c.errbar.hidden = true; } save(); });
  c.ta.addEventListener("keydown", e => onKey(e, c));
  c.ta.addEventListener("focus", () => setActive(c));
  el.addEventListener("mousedown", e => {
    setActive(c);
    // chọn ô → nút "Chạy" bắt đầu từ ô này (bấm vào phần kết quả như ảnh camera thì không tính)
    if (!c.out.contains(e.target) && !e.target.closest(".ctools")) markStep(c);
  });
  if (c.md){
    c.md.addEventListener("dblclick", () => { if (!canEdit(c)) return lockHint("cellLocked"); el.classList.add("editing"); c.ta.focus(); });
    c.ta.addEventListener("blur", () => { if (c.src.trim()) el.classList.remove("editing"); gutter(c); });
    c.ta.addEventListener("focus", () => gutter(c));
    // Bấm cây bút ✎ để sửa; bấm lần nữa để xong
    c.gut.setAttribute("role", "button"); c.gut.tabIndex = 0;
    const toggleEdit = () => {
      if (!canEdit(c)) return lockHint("cellLocked");
      if (el.classList.contains("editing")){ el.classList.remove("editing"); c.ta.blur(); }
      else { setActive(c); el.classList.add("editing"); c.ta.focus(); c.ta.setSelectionRange(c.ta.value.length, c.ta.value.length); }
      gutter(c);
    };
    c.gut.addEventListener("mousedown", e => e.preventDefault());
    c.gut.addEventListener("click", toggleEdit);
    c.gut.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); toggleEdit(); } });
  }
  el.querySelector(".ctools").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const a = b.dataset.a, i = CELLS.indexOf(c);
    if (a === "run"){ if (c.state === "running") stopAll(); else { runCells([c]); markStep(CELLS[CELLS.indexOf(c) + 1] || CELLS[0]); } }
    if (a === "lock"){ setLock(c, canEdit(c) && canDelete(c)); return; }
    if (b.disabled) return;
    if (a === "up" && i > 0){ CELLS.splice(i,1); CELLS.splice(i-1,0,c); cellsEl.insertBefore(el, CELLS[i].el); save(); }
    if (a === "down" && i < CELLS.length-1){ CELLS.splice(i,1); CELLS.splice(i+1,0,c); cellsEl.insertBefore(el, CELLS[i+1].el.nextSibling); save(); }
    if (a === "type"){ const n = makeCell(c.type === "md" ? "code" : "md", c.src, c.att, c.meta); replaceCell(c, n); }
    if (a === "del"){ removeCell(c); }
  });
  paint(c); applyLock(c); gutter(c);
  return c;
}
function bindGrip(c, grip){
  grip.addEventListener("pointerdown", e => {
    if (e.button !== 0 || !canEdit(c)) return;
    e.preventDefault(); setActive(c);
    const line = document.createElement("div"); line.className = "dropline";
    const scroller = cellsEl.scrollHeight > cellsEl.clientHeight + 2 ? cellsEl : null;
    let lastY = e.clientY, raf = 0, moved = false;
    grip.setPointerCapture(e.pointerId);
    c.el.classList.add("dragging"); document.body.classList.add("reordering");
    const place = () => {
      const others = CELLS.filter(x => x !== c);
      const tgt = others.find(x => { const r = x.el.getBoundingClientRect(); return lastY < r.top + r.height/2; });
      cellsEl.insertBefore(line, tgt ? tgt.el : addRow);
    };
    const tick = () => {
      const box = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: innerHeight };
      const edge = 48; let dy = 0;
      if (lastY < box.top + edge) dy = -Math.ceil((box.top + edge - lastY)/4);
      else if (lastY > box.bottom - edge) dy = Math.ceil((lastY - box.bottom + edge)/4);
      if (dy){ scroller ? (scroller.scrollTop += dy) : scrollBy(0, dy); place(); }
      raf = requestAnimationFrame(tick);
    };
    const mv = ev => { lastY = ev.clientY; if (!moved && Math.abs(ev.clientY - e.clientY) > 3){ moved = true; raf = requestAnimationFrame(tick); } if (moved) place(); };
    const up = () => {
      cancelAnimationFrame(raf);
      grip.removeEventListener("pointermove", mv); grip.removeEventListener("pointerup", up); grip.removeEventListener("pointercancel", up);
      c.el.classList.remove("dragging"); document.body.classList.remove("reordering");
      if (line.parentNode){ cellsEl.insertBefore(c.el, line); line.remove(); }
      CELLS = [...cellsEl.querySelectorAll(":scope > .cell")].map(x => x._cell);
      save();
    };
    grip.addEventListener("pointermove", mv); grip.addEventListener("pointerup", up); grip.addEventListener("pointercancel", up);
  });
  grip.addEventListener("keydown", e => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault(); c.el.querySelector(`[data-a="${e.key === "ArrowUp" ? "up" : "down"}"]`).click(); grip.focus();
  });
}
function paint(c){
  c.hl.innerHTML = c.type === "md" ? esc(c.src) + "\n" : highlight(c.src);
  if (c.md){ c.md.innerHTML = mdRender(c.src, c.att); applyCss(c.md); }
}
const GUT_PEN = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13l.7-2.9 7-7 2.2 2.2-7 7zM9.4 4.4l2.2 2.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const GUT_LOCK = '<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
function gutter(c){
  c.el.classList.toggle("locked", !canEdit(c));
  if (c.type === "md"){ c.gut.innerHTML = canEdit(c) ? GUT_PEN : GUT_LOCK; const ed = c.el.classList.contains("editing"); c.gut.title = t(ed ? "doneNote" : "editNote"); c.gut.setAttribute("aria-label", c.gut.title); c.gut.setAttribute("aria-pressed", ed); return; }
  c.gut.textContent = c.state === "running" ? "[*]:" : c.state === "queued" ? "[-]:" : `[${c.count ?? " "}]:`;
  c.el.classList.toggle("running", c.state === "running");
  const b = c.el.querySelector('[data-a="run"]'); b.innerHTML = c.state === "running" ? ICON.stop : ICON.run; b.title = t(c.state === "running" ? "cStop" : "cRun");
}
function setActive(c){ if (ACTIVE === c) return; if (ACTIVE) ACTIVE.el.classList.remove("active"); ACTIVE = c; if (c) c.el.classList.add("active"); }
function insertAfter(ref, c){
  const i = ref ? CELLS.indexOf(ref) : CELLS.length - 1;
  CELLS.splice(i + 1, 0, c);
  const next = CELLS[i + 2];
  cellsEl.insertBefore(c.el, next ? next.el : addRow);
  setActive(c); save(); return c;
}
function replaceCell(o, n){ const i = CELLS.indexOf(o); CELLS[i] = n; cellsEl.replaceChild(n.el, o.el); if (ACTIVE === o){ ACTIVE = null; setActive(n); } if (n.type === "md") n.el.classList.add("editing"); save(); }
function removeCell(c){
  if (!canDelete(c)) return lockHint("cellLockedDel");
  if (c.state === "running") stopAll();
  const i = CELLS.indexOf(c); CELLS.splice(i, 1); c.el.remove();
  if (!CELLS.length) insertAfter(null, makeCell("code", ""));
  else setActive(CELLS[Math.min(i, CELLS.length-1)]);
  save();
}
function insertText(ta, text){
  ta.focus();
  if (!document.execCommand("insertText", false, text)){ ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); }
}
function onKey(e, c){
  const ta = c.ta;
  if (e.key === "Enter" && (e.shiftKey || e.ctrlKey || e.metaKey || e.altKey)){
    e.preventDefault();
    if (c.type === "md"){ c.el.classList.remove("editing"); }
    if (c.type === "code") runCells([c]);
    if (e.shiftKey || e.altKey){
      const i = CELLS.indexOf(c);
      let n = CELLS[i+1];
      if (!n || e.altKey) n = insertAfter(c, makeCell("code", ""));
      setActive(n);
      if (n.type === "code") n.ta.focus(); else { ta.blur(); n.el.scrollIntoView({block:"nearest"}); }
    }
    return;
  }
  if (e.key === "Escape"){ ta.blur(); if (c.type === "md") c.el.classList.remove("editing"); return; }
  if (!canEdit(c)){
    if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key.length === 1 || ["Enter", "Backspace", "Delete", "Tab"].includes(e.key))){ e.preventDefault(); lockHint("cellLocked"); }
    return;
  }
  const s = ta.selectionStart, v = ta.value, ls = v.lastIndexOf("\n", s - 1) + 1, line = v.slice(ls, s);
  if (e.key === "Tab"){
    e.preventDefault();
    if (e.shiftKey){ const m = v.slice(ls).match(/^ {1,4}/); if (m){ ta.setSelectionRange(ls, ls + m[0].length); insertText(ta, ""); } }
    else insertText(ta, "    ".slice((line.length) % 4));
    return;
  }
  if (e.key === "Enter" && c.type === "code"){
    e.preventDefault();
    let ind = line.match(/^ */)[0];
    if (/:\s*(#.*)?$/.test(line)) ind += "    ";
    if (/^\s*(return|break|continue|pass)\b/.test(line)) ind = ind.slice(4);
    insertText(ta, "\n" + ind); return;
  }
  if (e.key === "Backspace" && s === ta.selectionEnd && line.length && /^ +$/.test(line)){
    const n = line.length % 4 || 4; e.preventDefault(); ta.setSelectionRange(s - n, s); insertText(ta, "");
  }
}
const addRow = document.createElement("div");
addRow.className = "addrow";
function renderAddRow(){ addRow.innerHTML = `<button data-t="code">${esc(t("addRowCode"))}</button><button data-t="md">${esc(t("addRowMd"))}</button>`; }
renderAddRow();
addRow.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const n = insertAfter(CELLS[CELLS.length-1], makeCell(b.dataset.t, "")); if (b.dataset.t === "md") n.el.classList.add("editing"); n.ta.focus(); });

function loadCells(list, title){
  if (RUN.active) stopAll(); else SIM.setMotors(0, 0);
  CUR_LESSON = null; restoreLesson = restoreMap = null; if (typeof renderCrit === "function") renderCrit();
  cellsEl.innerHTML = ""; CELLS = []; ACTIVE = null;
  list.forEach(([t, s, a, m]) => { const c = makeCell(t, s, a, m); CELLS.push(c); cellsEl.appendChild(c.el); });
  cellsEl.appendChild(addRow);
  if (title) $("#nbTitle").value = title;
  setActive(CELLS.find(c => c.type === "code") || CELLS[0]);
  markStep(CELLS[0]);
  cellsEl.scrollTop = 0; save();
}
let saveT;
// Bài trên máy: tách theo tài khoản (storage.js). useOwner() đổi chủ khi đăng nhập / đăng xuất.
let saveWarned = 0;
const KHO = createKho({
  cap: 50e6,
  onChange(k){ if (k.startsWith("f:")){ if (window.PF) PF.diskChanged(); } else if (k.startsWith("ds:")) delete AI.sets[k.slice(3)]; },
  onError(kind){ if (Date.now() - saveWarned > 8000){ saveWarned = Date.now(); toast(t(kind === "off" ? "saveOff" : "saveFail")); } }
});
function saveNow(){
  if (!saveT) return;
  clearTimeout(saveT); saveT = 0;
  const d = { title: $("#nbTitle").value, map: MAPID, lesson: CUR_LESSON ? CUR_LESSON.id : null, cells: CELLS.map(c => c.meta ? [c.type, c.src, c.att, c.meta] : c.att ? [c.type, c.src, c.att] : [c.type, c.src]) };
  if (!KHO.set("nb", d)) toast(t("saveFail"));
  document.dispatchEvent(new Event("jbl:save"));
}
function save(){ clearTimeout(saveT); saveT = setTimeout(saveNow, 300); }
// Đóng / tải lại trang: IndexedDB có thể không kịp ghi → để bản notebook cuối vào localStorage, lần mở sau chuyển vào đúng kho.
const TAIL = "jetbotlab.tail";
addEventListener("pagehide", () => {
  const busy = !!saveT || KHO.pending; saveNow();
  if (busy && KHO.ns && KHO.get("nb")) store.set(TAIL, { ns: KHO.ns, nb: KHO.get("nb") });
});
async function takeTail(){
  const x = store.get(TAIL); if (!x || typeof x.ns !== "string") return;
  try { await KHO.putAll(x.ns, [["nb", x.nb]]); localStorage.removeItem(TAIL); } catch (e){}
}
// notebook chưa sửa gì so với bài mẫu thì không tính là "bài làm"
function nbIsDefault(d){
  if (!d || !Array.isArray(d.cells)) return true;
  const l = findLesson(d.lesson), js = JSON.stringify(d.cells.map(c => [c[0], c[1]]));
  return !!l && ["vi", "en"].some(g => JSON.stringify(lessonIn(l, g).cells.map(c => [c[0], c[1]])) === js);
}
let restoreLesson = null, restoreMap = null;   // bài, sa bàn của giáo viên (c-…) tải về sau, gắn lại khi có
function restoreNotebook(){
  const d = KHO.get("nb"), cells = d && sanitizeCells(d.cells);
  restoreLesson = null;
  if (!cells || !cells.length){ openLesson(LESSONS[0].id); return; }
  setMap(MAPS[d.map] ? d.map : "open"); loadCells(cells, safeName(d.title)); restoreLesson = d.lesson; restoreMap = MAPS[d.map] ? null : d.map; CUR_LESSON = findLesson(d.lesson); renderCrit();
}
async function useOwner(ns){
  if (KHO.ns === ns) return;
  const first = KHO.ns === null;
  if (RUN.active) stopAll();
  if (first){ await migrateLegacy(); await takeTail(); } else { saveNow(); aiFlush(); }
  clearTimeout(saveT); saveT = 0;
  if (!await KHO.open(ns)) return;
  AI.sets = {}; if (window.PF) PF.diskChanged();
  if (!first){ AI.models.length = 0; restartKernel(true); }   // biến Python của người trước cũng không còn
  restoreNotebook(); cellsEl.inert = false;
  if (first) REMOTE_READY.then(openWanted);
}
// Bản cũ lưu ở localStorage, không biết của ai → chuyển một lần vào kho khách (đăng nhập xong được hỏi có nhận về không).
async function migrateLegacy(){
  const P = "jetbotlab.", pairs = [], old = [], J = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e){ return null; } };
  try {
    for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (/^jetbotlab\.(nb\.v1$|vfs\.|ds\.v1\.|model\.v1\.)/.test(k)) old.push(k); }
    if (!old.length) return;
    const idx = J(P + "vfs.v1") || {};
    for (const p of Object.keys(idx)) pairs.push(["f:" + p, { m: idx[p], d: localStorage.getItem(P + "vfs.f:" + p) || "" }]);
    for (const k of old){
      const v = k.startsWith(P + "vfs.") ? null : J(k); if (!v) continue;
      pairs.push([k === P + "nb.v1" ? "nb" : k.startsWith(P + "ds.v1.") ? "ds:" + k.slice(P.length + 6) : "model:" + k.slice(P.length + 9), v]);
    }
    const have = new Set((await KHO.read("guest")).filter(([k, v]) => k !== "nb" || !nbIsDefault(v)).map(x => x[0]));
    await KHO.putAll("guest", pairs.filter(x => !have.has(x[0])));
    old.forEach(k => localStorage.removeItem(k));
  } catch (e){ console.error("migrate", e); }   // chưa chuyển được thì giữ nguyên bản cũ, lần sau thử lại
}
$("#nbTitle").addEventListener("input", save);

/* ---------- outputs ---------- */
function outText(c, s){
  let pre = c.out.lastElementChild;
  if (!pre || pre.tagName !== "PRE"){ pre = document.createElement("pre"); c.out.appendChild(pre); }
  pre.textContent += s;
  if (pre.textContent.length > 20000) pre.textContent = t("trimmed") + "\n" + pre.textContent.slice(-15000);
}
const HINTS_EN = {"NameError": "This variable or function name is not defined. Check the spelling (Python is case-sensitive) or run the setup cell above first.", "SyntaxError": "Syntax error. Check the colon at the end of if / for / while / def lines, brackets and quotes.", "IndentationError": "Wrong indentation. Lines in the same block must be indented equally (usually 4 spaces, press Tab).", "TypeError": "Wrong data type or wrong number of arguments. Check the call in the API tab.", "AttributeError": "This object has no such attribute or method. Open the API tab on the left to see the correct name.", "ImportError": "Library not found. The simulator supports: jetbot, time, math, random.", "ModuleNotFoundError": "Library not found. The simulator supports: jetbot, time, math, random.", "ZeroDivisionError": "Division by zero.", "IndexError": "Index out of range. lidar.scan() has indexes 0 to 359.", "ValueError": "Invalid value, for example converting text to a number.", "TimeoutError": "The program ran too long."};
const HINTS = {
  NameError:"Tên biến hoặc hàm chưa được định nghĩa. Kiểm tra chính tả (Python phân biệt chữ hoa, chữ thường) hoặc chạy ô khởi tạo phía trên trước.",
  SyntaxError:"Sai cú pháp. Kiểm tra dấu hai chấm ở cuối dòng if / for / while / def, các cặp ngoặc và dấu nháy.",
  IndentationError:"Thụt lề chưa đúng. Các lệnh trong cùng một khối phải thụt vào bằng nhau (thường là 4 dấu cách, nhấn Tab).",
  TypeError:"Sai kiểu dữ liệu hoặc sai số tham số khi gọi hàm. Xem lại cách gọi trong tab API.",
  AttributeError:"Đối tượng không có thuộc tính hay phương thức này. Mở tab API ở thanh bên trái để xem tên đúng.",
  ImportError:"Không tìm thấy thư viện. Mô phỏng hỗ trợ: jetbot, time, math, random.",
  ModuleNotFoundError:"Không tìm thấy thư viện. Mô phỏng hỗ trợ: jetbot, time, math, random.",
  ZeroDivisionError:"Phép chia cho 0.",
  IndexError:"Chỉ số vượt quá độ dài danh sách. Danh sách lidar.scan() có chỉ số từ 0 đến 359.",
  ValueError:"Giá trị không hợp lệ, ví dụ đổi chữ sang số.",
  TimeoutError:"Chương trình chạy quá lâu."
};
function outError(c, e){
  const box = document.createElement("div"); box.className = "err";
  if (e && e.__stop){ box.innerHTML = "<b>KeyboardInterrupt</b>: " + t("interrupted"); c.out.appendChild(box); return; }
  let name = "Error", msg = String(e), line = 0;
  if (e && e.tp$name){
    name = e.tp$name;
    try{ msg = Sk.ffi.remapToJs(e.args).join(", "); }catch(x){ msg = e.toString(); }
    const tb = (e.traceback || []).filter(t => t.filename && t.filename.indexOf("<stdin>") === 0);
    if (tb.length) line = tb[tb.length - 1].lineno;
  }
  msg = String(msg).replace(/ on line \d+$/, "");
  const bm = /^No module named (\w+)/.exec(msg);
  if (bm && Sk.builtinFiles && Object.keys(Sk.builtinFiles.files).some(k => k.indexOf("src/lib/" + bm[1] + ".") === 0 || k.indexOf("src/lib/" + bm[1] + "/") === 0)) msg += " · " + t("blockedMod");
  box.innerHTML = `<b>${esc(name)}</b>: ${esc(msg)}${line ? ` <span class="meta">· ${t("line")} ${line}</span>` : ""}${(LANG === "en" ? HINTS_EN : HINTS)[name] ? `<div class="ehint">${(LANG === "en" ? HINTS_EN : HINTS)[name]}</div>` : ""}`;
  c.out.appendChild(box);
  if (line){ c.errLine = line; c.errbar.hidden = false; c.errbar.style.top = (9 + (line - 1)*20) + "px"; }
}

/* =====================================================================
   6. KERNEL (Skulpt – Python 3 trong trình duyệt)
   ===================================================================== */
const K = { ready:false, queue:[], count:0, cur:null, injected:new Set(), base:null };
let KSTAT = "kLoad";
function kstat(s, key){ KSTAT = key; $("#kpill").dataset.s = s; $("#kstat").textContent = t(key); }
function initKernel(){
  if (!window.Sk){ kstat("load", "kFail"); return; }
  Sk.configure({
    output: s => { const c = K.cb || K.cur; if (c) outText(c, s); },
    read: pyRead,
    fileopen: () => { throw new Sk.builtin.IOError(t("noFiles")); },
    filewrite: () => { throw new Sk.builtin.IOError(t("noFiles")); },
    inputfun: p => new Promise(res => {
      const c = K.cur, row = document.createElement("div"); row.className = "ask";
      row.innerHTML = `<span>${esc(p || "")}</span><input id="ask-${Date.now()}" aria-label="${t("inputAria")}">`;
      c.out.appendChild(row); const inp = row.querySelector("input"); inp.focus();
      inp.addEventListener("keydown", e => { if (e.key === "Enter"){ const v = inp.value; row.remove(); outText(c, (p||"") + v + "\n"); res(v); } });
    }),
    inputfunTakesPrompt: true, __future__: Sk.python3, yieldLimit: 25, killableWhile: true, killableFor: true
  });
  // Gỡ các lối thoát khỏi sandbox: jseval chạy JavaScript tuỳ ý, open/file đọc phần tử trang.
  const deny = msgKey => new Sk.builtin.func(function(){ throw new (Sk.builtin.IOError || Sk.builtin.Exception)(t(msgKey)); });
  for (const k of ["jseval", "execfile"]) { try { delete Sk.builtins[k]; } catch (e) { Sk.builtins[k] = deny("noFiles"); } }
  Sk.builtins.open = deny("noFiles"); Sk.builtins.file = deny("noFiles");
  K.ready = true; kstat("idle", "kIdle");
}
// Robot còn "sống" sau khi ô code chạy xong: hàm camera.observe đang điều khiển, hoặc động cơ còn quay.
function liveRobot(){ return !!(window.PF && [...PF.cams.values()].some(c => c.obs.length)) || SIM.cmd[0] !== 0 || SIM.cmd[1] !== 0; }
// Phiên chạy (session.js): chạy ô, hàm camera, Dừng và lượt chấm đều qua đây.
const RUN = createSession({
  run: (thunk, handlers) => Sk.misceval.asyncToPromise(thunk, handlers),
  enter: cell => { K.cb = cell || null; },
  watching: () => !!(window.PF && PF.watching()),
  halt(){
    if (window.PF) PF.stopAll(K.keepCam);
    SIM.setMotors(0, 0); SIM.byCode = false; SIM.wakeAll();
    K.queue.forEach(q => { q.state = ""; gutter(q); }); K.queue = [];
  },
  onStart: () => runStart(), onEnd: stopped => runEnd(stopped), onChange: () => updStop()
});
Object.defineProperty(K, "running", { get: () => RUN.busy });
function updStop(){
  const on = K.running || liveRobot(), b = $("#bStop");
  if (b.disabled === on) b.disabled = !on;
  const live = on && !K.running; if (b.classList.contains("live") !== live) b.classList.toggle("live", live);
}
function setBusy(b){
  RUN.setBusy(b);
  kstat(b ? "busy" : "idle", b ? "kBusy" : "kIdle");
}
function runCells(list){
  if (!K.ready){ toast(t("pyLoading")); return; }
  list.filter(c => c.type === "code").forEach(c => { if (!K.queue.includes(c) && K.cur !== c){ c.state = "queued"; gutter(c); K.queue.push(c); } });
  if (!K.running) pump();
}
// Chạy tất cả: tự cuộn tới ô đang chạy để học sinh biết đang tới đâu (người dùng tự cuộn thì thôi theo)
const RM = matchMedia("(prefers-reduced-motion: reduce)");
function followCell(c){
  if (!K.follow) return;
  setActive(c);
  const r = c.el.getBoundingClientRect(), b = cellsEl.getBoundingClientRect();
  if (r.top < b.top + 8 || r.top > b.bottom - 80){
    const top = cellsEl.scrollTop + r.top - b.top - 12;
    cellsEl.scrollTo({ top, behavior: RM.matches ? "auto" : "smooth" });
    // máy đang bận (huấn luyện…) có thể làm cuộn mượt bị đứng: sau 0,5 s chưa tới thì nhảy thẳng
    setTimeout(() => { if (K.follow && K.cur === c && Math.abs(cellsEl.scrollTop - top) > 40) cellsEl.scrollTop = top; }, 500);
  }
}
["wheel", "touchmove"].forEach(ev => cellsEl.addEventListener(ev, () => { if (K.running) K.follow = false; }, { passive: true }));
cellsEl.addEventListener("keydown", e => { if (/^(PageUp|PageDown|Home|End)$/.test(e.key)) K.follow = false; });
async function pump(){
  if (!K.queue.length){ setBusy(false); K.cur = null; K.follow = false; return; }
  setBusy(true);
  const c = K.queue.shift(); K.cur = c; K.cb = null;
  const tk = RUN.token();
  c.state = "running"; c.out.innerHTML = ""; c.errLine = 0; c.errbar.hidden = true; gutter(c);
  followCell(c);
  let ok = true, stopped = false;
  try {
    if (window.PF) await PF.preload(c.src);
    const mod = await RUN.exec(() => window.PF ? PF.runMain(PF.preprocess(c.src)) : Sk.importMainWithBody("<stdin>", false, c.src, true), null, tk);
    keepGlobals(mod);
  } catch (e) {
    ok = false;
    if (!RUN.isStop(e)) RUNM.err = true; else stopped = true;
    try { keepGlobals(Sk.sysmodules.mp$subscript(new Sk.builtin.str("__main__"))); } catch (x) {}
    SIM.setMotors(0, 0);
    outError(c, e);
  }
  c.ran = ok ? "ok" : stopped ? "" : "err";   // ô đã chạy được với code hiện tại (giáo viên xem ở bảng Tiến độ)
  c.count = ++K.count; c.state = ""; gutter(c); K.cur = null;
  if (!ok){ K.queue.forEach(q => { q.state = ""; gutter(q); }); K.queue = []; }
  pump();
}
function keepGlobals(mod){
  if (!mod || !mod.$d) return;
  for (const k in mod.$d){ if (k.startsWith("__")) continue; if (!K.base) K.base = new Set(Object.keys(Sk.builtins)); if (K.base.has(k) && !K.injected.has(k)) continue; Sk.builtins[k] = mod.$d[k]; K.injected.add(k); }
}
function stopAll(){ RUN.stop(); }
function restartKernel(quiet){
  stopAll();
  const done = () => {
    K.injected.forEach(k => { delete Sk.builtins[k]; }); K.injected.clear();
    if (window.PF) PF.reset();
    for (const k of ["__main__", "jetbot", "_sim", "time"].concat(window.PF ? PF.modules : [])){ try{ Sk.sysmodules.mp$del_subscript(new Sk.builtin.str(k)); }catch(e){} }
    K.count = 0; CELLS.forEach(c => { c.count = null; gutter(c); });
    SIM.resetClock(); markStep(CELLS[0]);
    if (quiet !== true) toast(t("restarted"));
  };
  if (K.running){ const w = setInterval(() => { if (!K.running){ clearInterval(w); done(); } }, 50); } else done();
}
/* ---------- nút Chạy: mỗi lần bấm chạy một ô, đi tới ô kế tiếp (cả ô ghi chú, như Shift+Enter của Jupyter) ---------- */
let STEP_NEXT = null;
function markStep(c){
  STEP_NEXT = c || null;
  CELLS.forEach(x => x.el.classList.toggle("step-next", x === STEP_NEXT));
}
function nextCodeFrom(i){ for (let k = Math.max(0, i); k < CELLS.length; k++) if (CELLS[k].type === "code") return CELLS[k]; return null; }
function stepPast(c){ const n = CELLS[CELLS.indexOf(c) + 1]; if (n) markStep(n); else { markStep(CELLS[0]); toast(t("stepDone")); } }
$("#bStep").onclick = () => {
  let c = STEP_NEXT && CELLS.includes(STEP_NEXT) ? STEP_NEXT : CELLS[0];
  if (!c) return;
  if (c.type === "code" && K.running){ toast(t("stepBusy")); return; }
  setActive(c); c.el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  if (c.type === "md"){ if (c.el.classList.contains("editing") && c.src.trim()){ c.el.classList.remove("editing"); c.ta.blur(); } }
  else runCells([c]);
  stepPast(c);
};
$("#bStop").onclick = stopAll;
$("#bRestart").onclick = restartKernel;
$("#bAddCode").onclick = () => { const n = insertAfter(ACTIVE, makeCell("code", "")); n.ta.focus(); };
$("#bAddMd").onclick = () => { const n = insertAfter(ACTIVE, makeCell("md", "")); n.el.classList.add("editing"); n.ta.focus(); };
$("#bClear").onclick = () => CELLS.forEach(c => { c.out.innerHTML = ""; c.errbar.hidden = true; });
$("#bCopy").onclick = () => {
  const code = CELLS.filter(c => c.type === "code").map(c => c.src).join("\n\n");
  const fallback = () => { const ta = document.createElement("textarea"); ta.value = code; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); }catch(e){} ta.remove(); toast(t("copied")); };
  try { navigator.clipboard.writeText(code).then(() => toast(t("copied")), fallback); } catch (e) { fallback(); }
};
let escT = 0;
document.addEventListener("keydown", e => {
  if (e.key === "Escape"){ const n = performance.now(); if (n - escT < 500 && (RUN.active || liveRobot())) stopAll(); escT = n; }
});

/* ---------- drawer: lessons + API ---------- */
const drawer = $("#drawer");
const DRAWER_BTN = { nb: "#rNb", api: "#rApi", files: "#rFiles", as: "#rAs" };
function openDrawer(which){
  const on = $(DRAWER_BTN[which]).getAttribute("aria-pressed") !== "true";
  for (const k in DRAWER_BTN) $(DRAWER_BTN[k]).setAttribute("aria-pressed", k === which && on);
  drawer.hidden = !on; DRAWER = on ? which : null; if (!on) return;
  renderDrawer(which);
  const cur = which === "nb" && drawer.querySelector('.lesson[aria-current]'); if (cur) cur.scrollIntoView({ block: "center" }); else drawer.scrollTop = 0;
}
let DRAWER = null;
function closeDrawer(){
  for (const k in DRAWER_BTN) $(DRAWER_BTN[k]).setAttribute("aria-pressed", "false");
  drawer.hidden = true; DRAWER = null;
}
function renderDrawer(which){
  if (which === "as"){ if (window.renderAssignDrawer) renderAssignDrawer(drawer); return; }
  if (which === "files"){ if (window.PF) PF.renderFiles(drawer); return; }
  if (which === "nb"){
    const item = l0 => { const l = lessonIn(l0, LANG); return `<button class="lesson" data-id="${attr(l.id)}"${CUR_LESSON && CUR_LESSON.id === l.id ? ' aria-current="true"' : ""}><em>${l.kind === "challenge" ? `<i class="chal">${esc(t("kindChallenge"))}</i> ` : ""}${esc(l.tag)} · ${esc(mapName(l.map).split(" · ")[0])}</em><b>${esc(l.title)}</b><span>${esc(l.desc)}</span></button>`; };
    // thử thách đứng riêng ở đầu danh sách cho học sinh dễ thấy, rồi tới các bài theo cấp độ
    const chal = LESSONS.filter(l => l.kind === "challenge");
    drawer.innerHTML = `<h3>${esc(t("drawerLessons"))}</h3>` + (chal.length ? `<h4 class="lvl">${esc(t("lvlChal"))}</h4>` + chal.map(item).join("") : "") + [1, 2, 3, 4, 5].map(lv => { const ls = LESSONS.filter(l => (l.level || 1) === lv && l.kind !== "challenge"); return ls.length ? `<h4 class="lvl">${esc(t("lvl" + lv))}</h4>` + ls.map(item).join("") : ""; }).join("");
  } else {
    drawer.innerHTML = `<h3>${esc(t("drawerApi"))}</h3><div class="api">` + API.map(([cls, imp, fns]) =>
      `<h4>${cls}<small>${esc(imp)}</small></h4>` + fns.map(([code, d]) => `<div class="fn"><code>${esc(code)}</code><button class="ins" data-code="${esc(code)}">${esc(t("insert"))}</button><p>${esc(LANG === "en" && API_EN[code] ? API_EN[code] : d)}</p></div>`).join("")).join("") + "</div>";
  }
}
$("#rNb").onclick = () => openDrawer("nb");
// Esc đóng ngăn bên và trả con trỏ về nút đã mở
document.addEventListener("keydown", e => {
  if (e.key !== "Escape" || !DRAWER) return;
  const b = $(DRAWER_BTN[DRAWER]); closeDrawer(); if (b) b.focus();
});
// Hướng dẫn điều khiển sa bàn: ẩn được, nhớ lựa chọn, nút ? để mở lại
(() => {
  const set = (hide, keep) => { $("#hintBox").hidden = hide; $("#hintBtn").hidden = !hide; if (keep) store.set("jetbotlab.hintOff", hide); };
  set(store.get("jetbotlab.hintOff") === true, false);
  $("#hintX").onclick = () => { set(true, true); $("#hintBtn").focus({ preventScroll: true }); };
  $("#hintBtn").onclick = () => set(false, true);
})();
// Kéo mép phải ngăn bên để đổi độ rộng (nhớ theo máy), bấm đúp để về mặc định
(() => {
  const g = $("#dGrip"), K_W = "jetbotlab.drawerW";
  const maxW = () => Math.max(260, Math.min(760, innerWidth*0.6));
  // khung trái đủ rộng: ngăn đẩy notebook (còn ít nhất NBMIN px, thiếu thì nới khung trái tối đa 72%); hẹp: ngăn nằm chồng lên notebook
  const NBMIN = 280, OVER = 860, mainEl = $("#main"), leftEl = $(".left");
  const fit = w => {
    let lw = leftEl.clientWidth;
    if (lw <= OVER) return Math.min(w, lw - 46 - 24);
    const mw = mainEl.getBoundingClientRect().width;
    if (46 + w + NBMIN > lw && lw < mw - 20){ mainEl.style.setProperty("--lw", Math.min(72, (46 + w + NBMIN)/mw*100) + "%"); lw = leftEl.clientWidth; }
    return Math.min(w, lw - 46 - NBMIN);
  };
  const setW = w => { if (w) leftEl.style.setProperty("--dw", Math.round(Math.max(220, Math.min(maxW(), fit(w)))) + "px"); else leftEl.style.removeProperty("--dw"); };
  let savedW = 0; try { savedW = +localStorage.getItem(K_W) || 0; } catch (e){}
  // độ rộng đã nhớ: áp dụng khi ngăn mở lần đầu (lúc đó mới đo được bố cục)
  new MutationObserver(() => { if (savedW && !drawer.hidden){ setW(savedW); savedW = 0; } }).observe(drawer, { attributes: true, attributeFilter: ["hidden"] });
  g.addEventListener("pointerdown", e => {
    if (e.button !== 0) return; e.preventDefault();
    const x0 = drawer.getBoundingClientRect().left; g.setPointerCapture(e.pointerId); g.classList.add("drag"); document.body.classList.add("dresize");
    const mv = ev => setW(ev.clientX - x0);
    const up = () => { g.classList.remove("drag"); document.body.classList.remove("dresize"); g.removeEventListener("pointermove", mv); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up);
      try { localStorage.setItem(K_W, String(drawer.getBoundingClientRect().width | 0)); } catch (e){} if (window.onresize) window.dispatchEvent(new Event("resize")); };
    g.addEventListener("pointermove", mv); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
  });
  g.addEventListener("dblclick", () => { setW(0); try { localStorage.removeItem(K_W); } catch (e){} window.dispatchEvent(new Event("resize")); });
})();
$("#rApi").onclick = () => openDrawer("api");
$("#rFiles").onclick = () => openDrawer("files");
drawer.addEventListener("click", e => {
  const l = e.target.closest(".lesson:not(.asg)");
  if (l){ if (openLesson(l.dataset.id)) closeDrawer(); return; }
  const ins = e.target.closest(".ins");
  if (ins){
    let c = ACTIVE; if (!c || c.type !== "code" || !canEdit(c)) c = insertAfter(ACTIVE, makeCell("code", ""));
    const ta = c.ta, v = ta.value; ta.focus();
    if (ta.selectionStart === ta.selectionEnd && ta.selectionStart === 0 && v) ta.setSelectionRange(v.length, v.length);
    const pre = ta.selectionStart > 0 && v[ta.selectionStart - 1] !== "\n" ? "\n" : "";
    insertText(ta, pre + ins.dataset.code);
  }
});
document.addEventListener("pointerdown", e => {
  if (DRAWER && !drawer.contains(e.target) && !e.target.closest(".rail, .dgrip")) closeDrawer();
});
// Ảnh nhúng của ô ghi chú (chuẩn Jupyter): { "p1.png": { "image/png": "<base64>" } }. Chỉ nhận ảnh raster base64.
function sanitizeAtt(a){
  if (!a || typeof a !== "object" || Array.isArray(a)) return null;
  const out = {}; let n = 0;
  for (const name of Object.keys(a).slice(0, 50)){
    const d = a[name]; if (!d || typeof d !== "object") continue;
    for (const mime of Object.keys(d)){
      if (!/^image\/(png|jpeg|gif|webp)$/.test(mime)) continue;
      const v = (Array.isArray(d[mime]) ? d[mime].join("") : String(d[mime] || "")).replace(/\s+/g, "");
      if (v && v.length < 15e6 && /^[A-Za-z0-9+/]+=*$/.test(v)){ out[String(name).slice(0, 200)] = { [mime]: v }; n++; break; }
    }
  }
  return n ? out : null;
}
function sanitizeCells(list){
  if (!Array.isArray(list) || list.length > 300) return null;
  const out = [];
  for (const c of list){
    if (!Array.isArray(c) || (c[0] !== "code" && c[0] !== "md")) return null;
    const att = c[0] === "md" ? sanitizeAtt(c[2]) : null, meta = cellMeta(c[3]), src = String(c[1] == null ? "" : c[1]).slice(0, 100000);
    out.push(meta ? [c[0], src, att, meta] : att ? [c[0], src, att] : [c[0], src]);
  }
  return out;
}
const safeName = n => String(n || "notebook.ipynb").replace(/[\u0000-\u001f<>]/g, "").slice(0, 120);
$("#rOpen").onclick = () => $("#fileIn").click();
function saveFile(){
  let name = safeName($("#nbTitle").value.trim()).replace(/[\\/:*?"|]/g, "-");
  if (!/\.ipynb$/i.test(name)) name = name.replace(/\.\w+$/, "") + ".ipynb";
  const lines = s => s.split(/(?<=\n)/);
  const nb = {
    cells: CELLS.map(c => c.type === "code"
      ? { cell_type: "code", execution_count: null, metadata: Object.assign({}, c.meta), outputs: [], source: lines(c.src) }
      : Object.assign({ cell_type: "markdown", metadata: Object.assign({}, c.meta), source: lines(c.src) }, c.att ? { attachments: c.att } : {})),
    metadata: { kernelspec: { display_name: "Python 3", language: "python", name: "python3" }, language_info: { name: "python" }, jetbotlab: { map: MAPID } },
    nbformat: 4, nbformat_minor: 5
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(nb, null, 1)], { type: "application/x-ipynb+json" }));
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(t("saved") + name);
}
$("#rSave").onclick = saveFile;
$("#rNew").onclick = () => {
  if (CELLS.some(c => c.src.trim()) && !confirm(t("newConfirm"))) return;
  loadCells([["code", "from jetbot import Robot\nimport time\n\nrobot = Robot()\n"]], "notebook-moi.ipynb");
  toast(t("newDone"));
};
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "s"){ e.preventDefault(); saveFile(); }
});
$("#fileIn").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return;
  if (f.size > 20*1024*1024){ toast(t("fileTooBig")); e.target.value = ""; return; }
  const r = new FileReader();
  r.onload = () => {
    try {
      if (/\.ipynb$/i.test(f.name)){
        const nb = JSON.parse(r.result);
        const list = sanitizeCells((Array.isArray(nb.cells) ? nb.cells : []).filter(x => x && (x.cell_type === "code" || x.cell_type === "markdown"))
          .map(x => [x.cell_type === "code" ? "code" : "md", Array.isArray(x.source) ? x.source.join("") : String(x.source || ""), x.attachments, x.metadata]));
        if (!list){ toast(t("badNotebook")); e.target.value = ""; return; }
        const m = nb.metadata && nb.metadata.jetbotlab && nb.metadata.jetbotlab.map;
        if (typeof m === "string" && Object.prototype.hasOwnProperty.call(MAPS, m)) setMap(m);
        loadCells(list.length ? list : [["code",""]], safeName(f.name));
      } else loadCells([["code", String(r.result).slice(0, 100000)]], safeName(f.name.replace(/\.\w+$/, ".ipynb")));
      toast(t("opened") + safeName(f.name));
    } catch (x){ toast(t("openFail")); }
    e.target.value = "";
  };
  r.readAsText(f);
});

/* ---------- splitter ---------- */
(() => {
  const sp = $("#split"), main = $("#main");
  sp.addEventListener("pointerdown", e => {
    sp.setPointerCapture(e.pointerId); sp.classList.add("drag");
    const mv = ev => { const r = main.getBoundingClientRect(); const p = Math.max(28, Math.min(72, (ev.clientX - r.left)/r.width*100)); main.style.setProperty("--lw", p + "%"); };
    const up = () => { sp.classList.remove("drag"); sp.removeEventListener("pointermove", mv); sp.removeEventListener("pointerup", up); };
    sp.addEventListener("pointermove", mv); sp.addEventListener("pointerup", up);
  });
})();

let toastT;
function toast(t){ const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), Math.min(8000, Math.max(2200, 1200 + String(t).length*45))); }

/* =====================================================================
   7. ĐỒ HOẠ 3D
   ===================================================================== */
const stage = $("#stage");
let renderer, scene, camera, controls, robot3d, fieldGroup, lidarPts, trail, gizmo, robotCam, ground;
const W2T = (x, y, z = 0) => new THREE.Vector3(x, z, -y);   // ROS (x,y,z) → three (x, y=z, z=-y)
const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function std(color, o = {}){ return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6, metalness: 0.1 }, o)); }
function box(w, h, d, mat){ const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function cyl(r, h, mat, seg = 24, r2){ const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2 ?? r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; }

function buildRobot(){
  // JetBot ROS AI Kit dựng theo ảnh thật (đơn vị m). Mũi robot hướng +x, gốc = tâm trục bánh trên mặt đất.
  const g = new THREE.Group(), parts = {};
  const green = std(0x1fa83a, { metalness: 0.45, roughness: 0.42 }), lime = std(0x8cc63f, { metalness: 0.45, roughness: 0.4 });
  const pcbBlack = std(0x15171a, { roughness: 0.55 }), black = std(0x0f1012, { roughness: 0.6 }), matte = std(0x1d1f22, { roughness: 0.75 });
  const brass = std(0xd4a640, { metalness: 0.8, roughness: 0.3 }), steel = std(0xc3c8cd, { metalness: 0.85, roughness: 0.28 });
  const tire = std(0x161616, { roughness: 0.92 }), blue = std(0x2149d6, { metalness: 0.9, roughness: 0.22 }), white = std(0xeeeeea, { roughness: 0.6 });
  const R = RB.D/2, WZ = RB.TRACK/2;
  const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); return m; };

  // --- Đế nhôm xanh: hình tròn Ø200 mm, khoét hai bên cho bánh xe
  const PR = 0.1, NX = 0.045, NZ = 0.066, ay = Math.atan2(Math.sqrt(PR*PR - NX*NX), NX);
  const sh = new THREE.Shape();
  sh.moveTo(NX, NZ); sh.lineTo(NX, PR*Math.sin(ay)); sh.absarc(0, 0, PR, ay, -ay, true);
  sh.lineTo(NX, -NZ); sh.lineTo(-NX, -NZ); sh.lineTo(-NX, -PR*Math.sin(ay)); sh.absarc(0, 0, PR, -(Math.PI - ay), -(Math.PI + ay), true);
  sh.lineTo(-NX, NZ); sh.lineTo(NX, NZ);
  const pg = new THREE.ExtrudeGeometry(sh, { depth: 0.003, bevelEnabled: false, curveSegments: 48 }); pg.rotateX(-Math.PI/2);
  const plate = new THREE.Mesh(pg, green); plate.castShadow = plate.receiveShadow = true; add(plate, 0, 0.046, 0);
  for (const [x, z] of [[0.03, 0.05], [0.03, -0.05], [-0.05, 0.05], [-0.05, -0.05]]) add(cyl(0.0022, 0.001, steel, 10), x, 0.0495, z);

  // --- Hai động cơ DCGM-370 có encoder, nằm ngang dưới đế, trục ra bánh
  parts.wheels = [];
  for (const side of [1, -1]){
    const along = (m, zc) => { m.rotation.x = Math.PI/2; return add(m, 0, R, side*zc); };
    along(cyl(0.012, 0.007, black, 20), 0.012);                       // nắp encoder
    const con = add(box(0.008, 0.006, 0.006, white), 0.006, R + 0.012, side*0.012); // jack encoder
    along(cyl(0.0125, 0.03, steel, 24), 0.031);                      // thân motor
    along(cyl(0.0127, 0.004, std(0x222222), 24), 0.044);             // vòng nhãn
    along(cyl(0.0135, 0.024, steel, 24), 0.058);                     // hộp số
    along(cyl(0.002, 0.02, steel, 8), 0.078);                        // trục
    // giá chữ L màu xanh giữ motor
    add(box(0.032, 0.03, 0.003, green), 0, 0.031, side*0.071);
    // bánh xe Ø65 mm, mâm xanh dương 10 nan
    const spin = new THREE.Group(); spin.position.set(0, R, side*WZ);
    const t = cyl(R, 0.026, tire, 36); t.rotation.x = Math.PI/2; spin.add(t);
    const tread = new THREE.Mesh(new THREE.TorusGeometry(R - 0.001, 0.0025, 6, 40), tire); tread.position.z = side*0.008; spin.add(tread);
    const tread2 = tread.clone(); tread2.position.z = -side*0.008; spin.add(tread2);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.0215, 0.0022, 8, 36), blue); rim.position.z = side*0.0125; spin.add(rim);
    const disc = cyl(0.021, 0.004, std(0x0c1640, { metalness: 0.6, roughness: 0.4 }), 28); disc.rotation.x = Math.PI/2; disc.position.z = side*0.009; spin.add(disc);
    for (let i = 0; i < 10; i++){
      const sp = box(0.017, 0.0032, 0.003, blue), a = i*Math.PI/5;
      sp.position.set(Math.cos(a)*0.0125, Math.sin(a)*0.0125, side*0.0125); sp.rotation.z = a; spin.add(sp);
    }
    const cap = cyl(0.005, 0.004, blue, 16); cap.rotation.x = Math.PI/2; cap.position.z = side*0.013; spin.add(cap);
    g.add(spin); parts.wheels.push(spin);
  }
  // --- Hai bánh xoay tự do ở đầu trước và đầu sau
  parts.casters = [];
  for (const fx of [0.075, -0.075]){
    add(box(0.028, 0.002, 0.028, steel), fx, 0.0455, 0);
    add(cyl(0.011, 0.007, steel, 20), fx, 0.041, 0);
    const sw = new THREE.Group(); sw.position.set(fx, 0, 0);
    for (const s of [1, -1]){ const f = box(0.02, 0.026, 0.0016, steel); f.position.set(-0.006, 0.026, s*0.0085); sw.add(f); }
    const cw = cyl(0.0125, 0.012, std(0x202020, { roughness: 0.8 }), 20); cw.rotation.x = Math.PI/2; cw.position.set(-0.008, 0.0125, 0); sw.add(cw);
    const ch = cyl(0.0055, 0.0135, steel, 12); ch.rotation.x = Math.PI/2; ch.position.set(-0.008, 0.0125, 0); sw.add(ch);
    g.add(sw); parts.casters.push(sw);
  }
  // đầu nối ăng-ten SMA mạ vàng phía sau đế
  for (const s of [1, -1]) add(cyl(0.0035, 0.008, brass, 12), -0.07, 0.053, s*0.055);

  // --- Cột đồng tầng 1 + mạch điều khiển Waveshare (RP2040, IMU, OLED) + hộc pin 3×18650 bên dưới
  for (const [x, z] of [[0.05, 0.04], [0.05, -0.04], [-0.055, 0.04], [-0.055, -0.04]]) add(cyl(0.0025, 0.032, brass, 6), x, 0.065, z);
  const DBY = 0.081;
  add(box(0.128, 0.0016, 0.09, pcbBlack), -0.002, DBY, 0);
  add(box(0.07, 0.02, 0.06, black), -0.005, DBY - 0.011, 0);                     // hộc pin
  for (let i = -1; i <= 1; i++){ const c = cyl(0.009, 0.064, std(0x2a63b8, { roughness: 0.35 })); c.rotation.z = Math.PI/2; add(c, -0.005, DBY - 0.012, i*0.019); }
  for (const s of [1, -1]){ const sp = cyl(0.011, 0.008, black, 20); add(sp, 0.045, DBY - 0.005, s*0.024); }   // loa
  const top = DBY + 0.0008;
  add(box(0.008, 0.0012, 0.008, black), 0.02, top + 0.0006, -0.025);              // RP2040
  add(box(0.004, 0.0012, 0.004, std(0x333438)), 0.0, top + 0.0006, 0.012);         // IMU
  for (let i = 0; i < 6; i++) add(box(0.005, 0.0015, 0.004, black), 0.03 + (i % 2)*0.008, top + 0.0007, 0.02 + Math.floor(i/2)*0.007);
  add(box(0.008, 0.004, 0.009, steel), 0.062, top + 0.002, 0.0);                   // Type-C
  add(box(0.006, 0.004, 0.012, std(0xdddddd)), -0.03, top + 0.002, 0.046);         // công tắc
  for (const z of [0.03, 0.016]) add(box(0.005, 0.003, 0.005, std(0xcccccc)), 0.06, top + 0.0015, z); // reset / boot
  const knob = cyl(0.006, 0.005, black, 18); add(knob, 0.055, top + 0.0025, -0.035);
  // OLED 0.91" ở mép sau
  const oc = document.createElement("canvas"); oc.width = 256; oc.height = 64;
  const otex = new THREE.CanvasTexture(oc);
  add(box(0.012, 0.0014, 0.032, black), -0.05, top + 0.0007, -0.005);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.026, 0.0065), new THREE.MeshBasicMaterial({ map: otex }));
  scr.rotation.set(-Math.PI/2, 0, -Math.PI/2); scr.position.set(-0.05, top + 0.0016, -0.005); g.add(scr);

  // --- Jetson Nano + tản nhiệt đen + quạt
  const JY = DBY + 0.009;
  add(box(0.08, 0.0016, 0.1, std(0x101214)), 0.008, JY, 0);
  for (let i = 0; i < 4; i++) add(box(0.012, 0.007, 0.013, std(0x2c6ee6, { roughness: 0.4 })), -0.01 + (i % 2)*0.016, JY + 0.004 + (i > 1 ? 0.007 : 0), -0.044);
  add(box(0.016, 0.013, 0.016, steel), 0.022, JY + 0.007, -0.042);                // RJ45
  add(box(0.05, 0.004, 0.06, black), 0.008, JY + 0.004, 0);
  for (let i = 0; i < 10; i++) add(box(0.05, 0.016, 0.0016, matte), 0.008, JY + 0.014, -0.027 + i*0.006);
  add(box(0.04, 0.008, 0.04, black), 0.008, JY + 0.026, 0);                        // quạt

  // --- Tầng 2: tấm acrylic đen + cột đồng
  const TY = 0.125;
  for (const [x, z] of [[0.04, 0.035], [0.04, -0.035], [-0.04, 0.035], [-0.04, -0.035]]) add(cyl(0.0025, TY - DBY, brass, 6), x, (TY + DBY)/2, z);
  add(box(0.1, 0.003, 0.085, std(0x111214, { roughness: 0.25 })), 0, TY, 0);

  // --- RPLIDAR A1: 4 cột đen, đế hình giọt nước, motor phía sau, đầu quay Ø70 mm
  const LX = RB.LIDAR_OFF;
  for (const [x, z] of [[0.022, 0.022], [0.022, -0.022], [-0.022, 0.022], [-0.022, -0.022]]) add(box(0.005, 0.016, 0.005, black), LX + x, TY + 0.0095, z);
  add(cyl(0.037, 0.008, black, 40), LX, TY + 0.0215, 0);
  add(cyl(0.016, 0.008, black, 24), LX - 0.036, TY + 0.0215, 0);
  add(box(0.03, 0.008, 0.032, black), LX - 0.024, TY + 0.0215, 0);
  add(cyl(0.011, 0.016, steel, 20), LX - 0.036, TY + 0.01, 0);                     // motor lidar
  const lidarTop = new THREE.Group(); lidarTop.position.set(LX, TY + 0.0255, 0);
  const lt = cyl(0.035, 0.027, std(0x1c1e22, { roughness: 0.45, metalness: 0.25 }), 40); lt.position.y = 0.0135; lidarTop.add(lt);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0352, 0.0012, 6, 40), std(0x090909)); ring.rotation.x = Math.PI/2; ring.position.y = 0.004; lidarTop.add(ring);
  const logo = cyl(0.016, 0.0008, std(0x2a2c30, { metalness: 0.6, roughness: 0.3 }), 32); logo.position.y = 0.0274; lidarTop.add(logo);
  const win = box(0.004, 0.01, 0.018, std(0x220000, { emissive: 0x991100, emissiveIntensity: 0.55 })); win.position.set(0.034, 0.012, 0); lidarTop.add(win);
  g.add(lidarTop);

  // --- Camera góc rộng trên giá chữ L xanh nõn chuối + cáp dẹt trắng
  add(box(0.003, 0.068, 0.026, lime), 0.083, 0.0805, 0);
  add(box(0.012, 0.012, 0.003, lime), 0.089, 0.106, 0.016); add(box(0.012, 0.012, 0.003, lime), 0.089, 0.106, -0.016);
  for (const s of [1, -1]){ const k = cyl(0.003, 0.006, steel, 12); k.rotation.x = Math.PI/2; add(k, 0.089, 0.106, s*0.021); }
  const camG = new THREE.Group(); camG.position.set(0.096, 0.106, 0); camG.rotation.z = -0.26;
  const cpcb = box(0.003, 0.025, 0.024, std(0x111111)); camG.add(cpcb);
  const holderC = box(0.006, 0.009, 0.009, black); holderC.position.x = 0.0045; camG.add(holderC);
  const lens = cyl(0.0072, 0.013, black, 24); lens.rotation.z = Math.PI/2; lens.position.x = 0.013; camG.add(lens);
  const glass = cyl(0.0052, 0.001, std(0x1b2a44, { metalness: 0.95, roughness: 0.04 }), 20); glass.rotation.z = Math.PI/2; glass.position.x = 0.0196; camG.add(glass);
  const fpc = box(0.0015, 0.006, 0.016, std(0x2b56c9)); fpc.position.set(-0.0005, 0.014, 0); camG.add(fpc);
  g.add(camG);
  const ribbonPath = new THREE.CatmullRomCurve3([new THREE.Vector3(0.094, 0.122, 0), new THREE.Vector3(0.085, 0.16, 0), new THREE.Vector3(0.06, 0.17, 0), new THREE.Vector3(0.045, 0.14, 0), new THREE.Vector3(0.035, 0.1, 0)]);
  const rib = new THREE.Mesh(new THREE.TubeGeometry(ribbonPath, 24, 0.0018, 4), white); rib.scale.z = 4; rib.castShadow = true; g.add(rib);

  const anchors = [
    ["Camera góc rộng", "", [0.11, 0.12, 0]], ["RPLIDAR A1", "360°", [LX, 0.182, 0]], ["IMU", "trên mạch Waveshare", [0.0, 0.084, 0.012]],
    ["Động cơ + encoder", "trái", [0, 0.03, -0.035]], ["Động cơ + encoder", "phải", [0, 0.03, 0.035]],
    ["Jetson Nano", "", [0.008, 0.124, 0.045]], ["OLED", "", [-0.05, 0.086, -0.005]], ["Pin 3×18650", "", [-0.005, 0.068, 0.03]],
    ["Bánh tự do", "trước", [0.075, 0.03, 0]], ["Bánh tự do", "sau", [-0.075, 0.03, 0]]
  ];
  return { g, parts, lidarTop, camG, oc, otex, anchors };
}
// Hệ trục gắn với robot, gốc tại tâm trục bánh (tâm quay tại chỗ): x mũi robot, y bên trái, z hướng lên.
function robotAxes(){
  const g = new THREE.Group(); g.renderOrder = 10;
  const ax = [["x", 0xe5483f, new THREE.Vector3(1, 0, 0), 0.22], ["y", 0x47b356, new THREE.Vector3(0, 0, -1), 0.22], ["z", 0x3a78dd, new THREE.Vector3(0, 1, 0), 0.3]];
  for (const [n, col, dir, len] of ax){
    const a = new THREE.ArrowHelper(dir, new THREE.Vector3(0, 0.002, 0), len, col, 0.035, 0.02);
    a.traverse(o => { if (o.material){ o.material.depthTest = false; o.material.transparent = true; } o.renderOrder = 10; });
    g.add(a);
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
    x.fillStyle = "#" + col.toString(16).padStart(6, "0"); x.beginPath(); x.arc(32, 32, 26, 0, 7); x.fill();
    x.fillStyle = "#fff"; x.font = "bold 36px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n, 32, 34);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
    sp.position.copy(dir.clone().multiplyScalar(len + 0.025)).add(new THREE.Vector3(0, 0.002, 0)); sp.scale.set(0.035, 0.035, 1); sp.renderOrder = 11; g.add(sp);
  }
  const o = new THREE.Mesh(new THREE.SphereGeometry(0.008, 16, 12), new THREE.MeshBasicMaterial({ color: 0x222222, depthTest: false, transparent: true }));
  o.position.y = 0.002; o.renderOrder = 11; g.add(o);
  g.traverse(x => { x.raycast = () => {}; });   // chỉ để nhìn: không cho trục "bắt" chuột (Line có ngưỡng chọn 1 m)
  return g;
}
function drawOled(){
  const c = robot3d.oc, x = c.getContext("2d");
  x.fillStyle = "#03060a"; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = "#9fe7ff"; x.font = "bold 14px " + "JetBrains Mono, monospace"; x.textBaseline = "top";
  SIM.oled.forEach((t, i) => x.fillText(t, 6, 2 + i*15.5));
  robot3d.otex.needsUpdate = true; SIM.oledDirty = false;
}

function matTexture(){
  // Vẽ trong hệ 1000 px/m rồi thu nhỏ canvas để sa bàn lớn không vượt giới hạn texture 4096 px.
  const S = 1000, k = Math.min(1, 4096/(Math.max(FIELD.w, FIELD.h)*S)), W1 = FIELD.w*S, H1 = FIELD.h*S, cv = document.createElement("canvas");
  cv.width = Math.round(W1*k); cv.height = Math.round(H1*k);
  const x = cv.getContext("2d"), P = (wx, wy) => [(wx + FIELD.w/2)*S, (FIELD.h/2 - wy)*S];
  x.setTransform(k, 0, 0, k, 0, 0);
  if (MAP.imgEl) x.drawImage(MAP.imgEl, 0, 0, W1, H1);
  else {
  if (MAP.draw) MAP.draw(x, P, S);
  else {
  x.fillStyle = "#f3f5f1"; x.fillRect(0, 0, W1, H1);
  const NX = Math.round(FIELD.w*10), NY = Math.round(FIELD.h*10);
  for (let i = 0; i <= NX; i++){ const px = i*100; x.strokeStyle = i % 5 === 0 ? "#b9c2b6" : "#dde3da"; x.lineWidth = i % 5 === 0 ? 3 : 1.5; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, H1); x.stroke(); }
  for (let j = 0; j <= NY; j++){ const py = j*100; x.strokeStyle = j % 5 === 0 ? "#b9c2b6" : "#dde3da"; x.lineWidth = j % 5 === 0 ? 3 : 1.5; x.beginPath(); x.moveTo(0, py); x.lineTo(W1, py); x.stroke(); }
  x.fillStyle = "#8a958a"; x.font = "600 22px 'JetBrains Mono', monospace";
  for (let i = 0; i <= NX; i += 2){ const v = Math.round(i*10 - FIELD.w*50); x.fillText(String(v), i*100 + 6, H1 - 10); }
  for (let j = 0; j <= NY; j += 2){ const v = Math.round(FIELD.h*50 - j*10); if (j && j < NY) x.fillText(String(v), 8, j*100 - 8); }
  x.font = "600 24px 'Be Vietnam Pro', sans-serif"; x.fillStyle = "#8a958a"; x.fillText("cm", W1 - 50, H1 - 40);
  }
  }
  // axes
  if (!MAP.noAxes){
  const [ox, oy] = P(0, 0); x.lineWidth = 5;
  x.strokeStyle = "#d8403a"; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + 90, oy); x.stroke();
  x.strokeStyle = "#3fa34d"; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox, oy - 90); x.stroke();
  x.font = "700 24px 'JetBrains Mono', monospace"; x.fillStyle = "#d8403a"; x.fillText("x", ox + 96, oy + 8); x.fillStyle = "#3fa34d"; x.fillText("y", ox - 7, oy - 98);
  }
  for (const z of MAP.zones){
    const [zx, zy] = P(z.x - z.w/2, z.y + z.h/2); x.fillStyle = ZONE[z.c]; x.globalAlpha = 0.85; x.fillRect(zx, zy, z.w*S, z.h*S); x.globalAlpha = 1;
    if (z.w > 0.2){ x.fillStyle = "#fff"; x.font = "700 34px 'Be Vietnam Pro', sans-serif"; x.textAlign = "center"; x.fillText(MAPID === "open" ? z.c.toUpperCase() : t("goal"), zx + z.w*S/2, zy + z.h*S/2 + 12); x.textAlign = "left"; }
  }
  if (MAP.line){
    x.strokeStyle = "#141414"; x.lineWidth = 25; x.lineJoin = "round"; x.beginPath();
    MAP.line.forEach((p, i) => { const [px, py] = P(p[0], p[1]); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.stroke();
  }
  // START box
  const s = MAP.start, [sx, sy] = P(s.x, s.y);
  x.save(); x.translate(sx, sy); x.rotate(-s.th);
  x.setLineDash([16, 10]); x.strokeStyle = "#467000"; x.lineWidth = 5; x.strokeRect(-95, -115, 230, 230); x.setLineDash([]);
  x.fillStyle = "#467000"; x.beginPath(); x.moveTo(150, 0); x.lineTo(128, -14); x.lineTo(128, 14); x.fill();
  x.font = "700 26px 'Be Vietnam Pro', sans-serif"; x.fillText("START", -88, -124);
  x.restore();
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); return tex;
}
function buildField(){
  if (fieldGroup){ scene.remove(fieldGroup); fieldGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material){ if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
  fieldGroup = new THREE.Group();
  const base = box(FIELD.w + 0.08, 0.018, FIELD.h + 0.08, std(0xd5d8dd)); base.position.y = -0.0095; fieldGroup.add(base);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(FIELD.w, FIELD.h), new THREE.MeshStandardMaterial({ map: matTexture(), roughness: 0.85 }));
  mat.rotation.x = -Math.PI/2; mat.position.y = 0.0005; mat.receiveShadow = true; fieldGroup.add(mat);
  const wallMat = std(0xe8dcc4, { roughness: 0.8 }), obMat = std(0xe0833a, { roughness: 0.55 }), mazeMat = std(0x6d7f99, { roughness: 0.6 });
  for (const b of BOXES){
    const h = b.wall ? 0.08 : b.h || (MAPID === "maze" ? 0.18 : 0.22);
    const m = box(b.w, h, b.d, b.wall ? wallMat : MAPID === "maze" ? mazeMat : obMat);
    m.position.copy(W2T(b.x, b.y, h/2)); fieldGroup.add(m); if (!b.wall) m.userData.box = b;
    if (!b.wall && MAPID !== "maze"){ const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x7a3d10, transparent: true, opacity: 0.5 })); e.position.copy(m.position); fieldGroup.add(e); }
  }
  scene.add(fieldGroup); fieldGroup.updateMatrixWorld(true);
}
function initScene(){
  if (!window.THREE){ $("#sceneLoading").textContent = t("sceneFail"); return false; }
  // máy không tạo được WebGL (tắt tăng tốc phần cứng, card đồ hoạ lỗi…): bỏ phần 3D, Python và mô phỏng vẫn chạy
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
  catch (e){ renderer = null; console.warn("WebGL", e); const el = $("#sceneLoading"); el.dataset.i18n = "sceneNoGL"; el.textContent = t("sceneNoGL"); return false; }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.autoClear = false;
  stage.prepend(renderer.domElement); $("#sceneLoading").remove();
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, 1, 0.01, 50);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9488, 0.75));
  const sun = new THREE.DirectionalLight(0xffffff, 0.85); sun.position.set(1.2, 2.6, 1.6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 1.2, bottom: -1.2, near: 0.5, far: 6 }); sun.shadow.bias = -0.0004;
  scene.add(sun);
  ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 1 }));
  ground.rotation.x = -Math.PI/2; ground.position.y = -0.019; ground.receiveShadow = true; scene.add(ground);
  robot3d = buildRobot(); scene.add(robot3d.g); drawOled();
  robot3d.axes = robotAxes(); robot3d.g.add(robot3d.axes);
  // lidar points
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(360*3), 3));
  lidarPts = new THREE.Points(lg, new THREE.PointsMaterial({ color: 0xff3b2f, size: 0.014 })); scene.add(lidarPts);
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(72*2*3), 3));
  lidarPts.rays = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xff3b2f, transparent: true, opacity: 0.18 })); scene.add(lidarPts.rays);
  // trail
  const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6000*3), 3)); tg.setDrawRange(0, 0);
  trail = new THREE.Line(tg, new THREE.LineBasicMaterial({ color: 0x2f6fd0 })); trail.n = 0; trail.frustumCulled = false; scene.add(trail);
  // robot camera
  robotCam = new THREE.PerspectiveCamera(58, 4/3, 0.01, 8);
  // gizmo
  gizmo = { scene: new THREE.Scene(), cam: new THREE.OrthographicCamera(-1.6, 1.6, 1.6, -1.6, 0.1, 10) };
  const ax = [["X", 0xe5483f, new THREE.Vector3(1, 0, 0)], ["Y", 0x47b356, new THREE.Vector3(0, 0, -1)], ["Z", 0x3a78dd, new THREE.Vector3(0, 1, 0)]];
  for (const [n, col, dir] of ax){
    gizmo.scene.add(new THREE.ArrowHelper(dir, new THREE.Vector3(), 1, col, 0.28, 0.16));
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
    x.fillStyle = "#" + col.toString(16).padStart(6, "0"); x.beginPath(); x.arc(32, 32, 26, 0, 7); x.fill();
    x.fillStyle = "#fff"; x.font = "bold 34px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n, 32, 34);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); sp.position.copy(dir.clone().multiplyScalar(1.3)); sp.scale.set(0.5, 0.5, 1); gizmo.scene.add(sp);
  }
  // controls: chuột phải xoay, chuột giữa / cuộn phóng, chuột trái (nền) dời khung nhìn
  setupRobotDrag();
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controls.enableDamping = true; controls.dampingFactor = 0.12; controls.screenSpacePanning = true;
  controls.minDistance = 0.25; controls.maxDistance = 7; controls.maxPolarAngle = Math.PI*0.495;
  setView("iso", true);
  applyTheme(); buildField(); new ResizeObserver(resize).observe(stage); resize();
  return true;
}
function applyTheme(){
  if (!renderer) return;
  const bg = new THREE.Color(cssVar("--scene") || "#e8ebef");
  scene.background = bg; scene.fog = new THREE.Fog(bg, 4, 12);
  ground.material.color = bg.clone().multiplyScalar(0.93);
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

function setFieldHidden(h){
  const b = $("#bField"), s = b.querySelector("span"), k = h ? "showField" : "hideField";
  $("#main").classList.toggle("nofield", h); b.setAttribute("aria-pressed", h);
  s.dataset.i18n = k; s.textContent = t(k); b.dataset.i18nTitle = k + "T"; b.title = t(k + "T");
  store.set("jetbotlab.nofield", h);
  if (!h && renderer) requestAnimationFrame(resize);
}
$("#bField").onclick = () => setFieldHidden(!$("#main").classList.contains("nofield"));
function resize(){
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w/h; camera.updateProjectionMatrix();
}
/* ---------- views ---------- */
let VIEW = "iso", tween = null, followLast = null;
const VIEWS = { iso: [0.95, 1.45, 2.0], top: [0, 2.9, 0.001], front: [0, 0.32, 2.5], side: [2.9, 0.32, 0] };
function setView(v, instant){
  VIEW = v; document.querySelectorAll("#views button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v));
  let pos, tgt;
  if (v === "follow"){
    const r = new THREE.Vector3(SIM.x, 0.05, -SIM.y);
    tgt = r; pos = r.clone().add(new THREE.Vector3(-Math.cos(SIM.th)*0.55, 0.38, Math.sin(SIM.th)*0.55));
    followLast = r.clone();
  } else { pos = new THREE.Vector3(...VIEWS[v]); tgt = new THREE.Vector3(0, 0, 0); followLast = null; }
  if (instant){ camera.position.copy(pos); controls.target.copy(tgt); controls.update(); return; }
  tween = { t0: performance.now(), p0: camera.position.clone(), q0: controls.target.clone(), p1: pos, q1: tgt };
}
document.querySelectorAll("#views button").forEach(b => b.onclick = () => setView(b.dataset.v));

/* ---------- drag robot ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let drag = null;
function pick(e){
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left)/r.width)*2 - 1, -((e.clientY - r.top)/r.height)*2 + 1);
  ray.setFromCamera(ndc, camera);
}
/* Vòng xoay quanh robot (như công cụ xoay của phần mềm in 3D): nằm sát mặt sa bàn, có mũi tên 2 chiều.
   Vẽ ở scene riêng sau scene chính nên KHÔNG lọt vào ảnh camera của robot. */
const ROT = { R1: 0.135, R2: 0.152, hover: false, sel: false, scene: null, g: null, mat: null };
function buildRotGizmo(){
  ROT.scene = new THREE.Scene();
  ROT.mat = new THREE.MeshBasicMaterial({ color: 0xe97132, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const g = new THREE.Group(), flat = new THREE.Group(); flat.rotation.x = -Math.PI/2; g.add(flat);
  flat.add(new THREE.Mesh(new THREE.RingGeometry(ROT.R1, ROT.R2, 72), ROT.mat));
  const head = new THREE.Shape(); head.moveTo(0.024, 0); head.lineTo(-0.008, 0.019); head.lineTo(-0.008, -0.019); head.lineTo(0.024, 0);
  const hg = new THREE.ShapeGeometry(head), R = (ROT.R1 + ROT.R2)/2;
  // 2 cặp mũi tên ở hai bên hông robot, mỗi cặp chỉ 2 chiều ngược nhau
  for (const side of [Math.PI/2, -Math.PI/2]) for (const dir of [1, -1]){
    const a = side + dir*0.42, m = new THREE.Mesh(hg, ROT.mat);
    m.position.set(R*Math.cos(a), R*Math.sin(a), 0.001);
    m.rotation.z = a + dir*Math.PI/2;                 // hướng theo tiếp tuyến của vòng
    flat.add(m);
  }
  ROT.g = g; ROT.flat = flat; ROT.scene.add(g);
}
function rotShown(){ return ROT.hover || ROT.sel || !!drag; }
function drawRotGizmo(){
  if (!ROT.g || !rotShown()) return;
  ROT.g.position.set(SIM.x, 0.004, -SIM.y); ROT.flat.rotation.z = SIM.th;
  ROT.mat.color.setHex(ROT.hover === "ring" || (drag && drag.rot) ? 0xffa040 : 0xe97132);
  renderer.render(ROT.scene, camera);
}
const rotD = p => Math.hypot(p.x - SIM.x, -p.z - SIM.y);
function onRing(p){ const d = rotD(p); return d >= ROT.R1 - 0.025 && d < ROT.R2 + 0.035; }
function setupRobotDrag(){
  const el = renderer.domElement;
  buildRotGizmo();
  el.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    pick(e);
    const p = new THREE.Vector3(), onPlane = ray.ray.intersectPlane(plane, p);
    const hitBot = ray.intersectObject(robot3d.g, true).length > 0 || (onPlane && rotD(p) < ROT.R1 - 0.025);
    const hitRing = !hitBot && onPlane && rotShown() && onRing(p);
    if (!hitBot && !hitRing){ ROT.sel = false; if (TG.edit) editBoxAt(e); return; }
    e.stopImmediatePropagation(); e.preventDefault();
    if (hitRing) drag = { id: e.pointerId, rot: true, a0: Math.atan2(-p.z - SIM.y, p.x - SIM.x), th0: SIM.th };
    else drag = { id: e.pointerId, dx: SIM.x - p.x, dy: SIM.y + p.z };
    ROT.sel = true; SIM.dragging = true; el.setPointerCapture(e.pointerId); stage.classList.add("dragging");
  });
  el.addEventListener("pointermove", e => {
    if (!drag){
      if (e.buttons === 0){
        pick(e); const p = new THREE.Vector3();
        const onPlane = ray.ray.intersectPlane(plane, p);
        const bot = ray.intersectObject(robot3d.g, true).length > 0 || (onPlane && rotD(p) < ROT.R1 - 0.025);
        const ring = !bot && onPlane && (ROT.hover || ROT.sel) && onRing(p);
        ROT.hover = bot ? "bot" : ring ? "ring" : false;
        stage.classList.toggle("grab", bot); stage.classList.toggle("rot", !!ring);
      }
      return;
    }
    pick(e); const p = new THREE.Vector3(); if (!ray.ray.intersectPlane(plane, p)) return;
    if (drag.rot){
      let th = drag.th0 + Math.atan2(-p.z - SIM.y, p.x - SIM.x) - drag.a0;
      if (e.shiftKey){ const s = Math.PI/12; th = Math.round(th/s)*s; }   // giữ Shift: bước 15°
      SIM.th = Math.atan2(Math.sin(th), Math.cos(th));
      return;
    }
    const mx = FIELD.w/2 - 0.08, my = FIELD.h/2 - 0.08;
    SIM.x = Math.max(-mx, Math.min(mx, p.x + drag.dx)); SIM.y = Math.max(-my, Math.min(my, -p.z + drag.dy));
  });
  el.addEventListener("pointerleave", () => { if (!drag){ ROT.hover = false; stage.classList.remove("grab", "rot"); } });
  const end = e => {
    if (!drag) return; const wasRot = drag.rot; drag = null; SIM.dragging = false; stage.classList.remove("dragging");
    if (wasRot) return;
    const s = MAP.start;
    if (Math.hypot(SIM.x - s.x, SIM.y - s.y) < 0.12){ homeRobot(); }
  };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  el.addEventListener("wheel", e => {
    if (!drag) return; e.preventDefault(); e.stopImmediatePropagation();
    SIM.th += (e.deltaY > 0 ? -1 : 1)*Math.PI/12;
  }, { capture: true, passive: false });
  el.addEventListener("contextmenu", e => e.preventDefault());
}
function editBoxAt(e){
  e.stopImmediatePropagation(); e.preventDefault();
  const hit = ray.intersectObjects(fieldGroup.children, false).find(h => h.object.userData.box);
  if (hit){ const b = hit.object.userData.box; MAP.boxes = MAP.boxes.filter(x => x !== b); }
  else {
    const p = new THREE.Vector3(); if (!ray.ray.intersectPlane(plane, p)) return;
    const s = 0.14, x = Math.round(p.x*100)/100, y = Math.round(-p.z*100)/100;
    if (Math.abs(x) > FIELD.w/2 - s/2 || Math.abs(y) > FIELD.h/2 - s/2) return;
    const qx = Math.max(x - s/2, Math.min(SIM.x, x + s/2)), qy = Math.max(y - s/2, Math.min(SIM.y, y + s/2));
    if (Math.hypot(qx - SIM.x, qy - SIM.y) < RB.RADIUS + 0.01){ toast(t("boxOnRobot")); return; }
    if (MAP.boxes.length >= 60) return;
    MAP.boxes = MAP.boxes.concat([{ x, y, w: s, d: s }]);
  }
  BOXES = allBoxes(); buildField(); saveBoxes();
}
$("#bBoxReset").onclick = () => { MAP.boxes = JSON.parse(BOX_DEFAULT[MAPID]); BOXES = allBoxes(); if (renderer) buildField(); saveBoxes(); toast(t("boxResetDone")); };
function homeRobot(){
  SIM.place(MAP.start, true); SIM.resetClock(); clearTrail(); toast(t("homeToast"));
}
function clearTrail(){ if (trail){ trail.n = 0; trail.geometry.setDrawRange(0, 0); } }
$("#bHome").onclick = () => { if (RUN.active) stopAll(); else SIM.setMotors(0, 0); homeRobot(); };

/* ---------- toggles ---------- */
const TG = { lidar: true, trail: true, cam: true, axis: true, edit: false, lbl: false, key: false };
// Khung Camera CSI: w = bề rộng do người dùng kéo (0 = tự theo khung 3D), min = thu nhỏ chỉ còn nhãn. Nhớ trên máy.
const PIP = Object.assign({ w: 0, min: false }, store.get("jetbotlab.pip.v1") || {}, { cur: 230, max: 560 });
const savePip = () => store.set("jetbotlab.pip.v1", { w: PIP.w, min: PIP.min });
function bindToggle(id, key, after){ const b = $(id); b.onclick = () => { TG[key] = !TG[key]; b.setAttribute("aria-pressed", TG[key]); after && after(); }; }
bindToggle("#tLidar", "lidar"); bindToggle("#tTrail", "trail"); bindToggle("#tCam", "cam"); bindToggle("#tAxis", "axis");
bindToggle("#tEdit", "edit", () => { $("#bBoxReset").hidden = !TG.edit; stage.classList.toggle("editing", TG.edit); if (TG.edit) toast(t("editToast")); });
bindToggle("#tLbl", "lbl", () => { $("#labels").innerHTML = ""; if (TG.lbl && VIEW !== "follow") setView("follow"); });
/* Lái phím: mỗi lúc chỉ một bên lái. Bật lái phím thì code đang lái phải dừng; code ra lệnh chạy thì lái phím tự tắt.
   Phím nhận theo vị trí (e.code), không theo chữ: bộ gõ tiếng Việt đổi chữ giữa lúc nhấn và lúc nhả làm robot kẹt lệnh chạy mãi. */
const DRIVE = { ArrowUp: "f", KeyW: "f", ArrowDown: "b", KeyS: "b", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
const keys = new Set();
function setTeleop(on){ TG.key = on; keys.clear(); $("#tKey").setAttribute("aria-pressed", on); $("#teleopTag").hidden = !on; }
$("#tKey").onclick = () => {
  const on = !TG.key; setTeleop(on);
  if (!on){ if (!SIM.byCode) SIM.setMotors(0, 0); return; }
  const took = SIM.byCode && (RUN.active || liveRobot());
  if (took){ K.keepCam = true; try { stopAll(); } finally { K.keepCam = false; } }   // giữ ảnh camera xem trực tiếp trong ô code
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  toast(t(took ? "teleopTook" : "teleopToast"));
};
function codeMotors(){   // Python vừa ra lệnh động cơ
  if (SIM.cmd[0] === 0 && SIM.cmd[1] === 0) return;
  SIM.byCode = true;
  if (TG.key){ setTeleop(false); toast(t("teleopOff")); }
}
function teleop(){
  if (!TG.key) return;
  const has = d => Object.keys(DRIVE).some(k => DRIVE[k] === d && keys.has(k)) ? 1 : 0;
  const f = has("f") - has("b"), r = has("l") - has("r");
  if ((f || r) && RUNM.on) RUNM.manual = true;   // lái tay trong lượt chạy: không tính là code đạt tiêu chí
  SIM.setMotors(0.45*f - 0.3*r, 0.45*f + 0.3*r);
}
function dropKeys(){ if (keys.size){ keys.clear(); teleop(); } }
addEventListener("keydown", e => {
  if (!TG.key || !DRIVE[e.code] || e.ctrlKey || e.altKey || e.metaKey) return;
  const el = document.activeElement; if (el && (/TEXTAREA|INPUT|SELECT/.test(el.tagName) || el.isContentEditable)) return;
  e.preventDefault(); keys.add(e.code); teleop();
});
addEventListener("keyup", e => { if (keys.delete(e.code)) teleop(); });
addEventListener("blur", dropKeys);
addEventListener("focusin", dropKeys);
document.addEventListener("visibilitychange", () => { if (document.hidden) dropKeys(); });

/* ---------- map & speed ---------- */
const mapSel = $("#mapSel");
function renderMapSel(){ mapSel.innerHTML = Object.keys(MAPS).map(k => `<option value="${k}">${esc(mapName(k))}</option>`).join(""); mapSel.value = MAPID; }
renderMapSel();
function setMap(id){
  if (!MAPS[id]) id = "open";
  MAPID = id; MAP = MAPS[id]; useField(MAP); BOXES = allBoxes(); mapSel.value = id; AI.inside = true;
  if (RUN.active) stopAll(); else SIM.setMotors(0, 0);
  SIM.place(MAP.start, true); SIM.resetClock(); clearTrail();
  if (renderer) buildField();
  save();
}
mapSel.onchange = () => setMap(mapSel.value);
let SPEED = 1; $("#speedSel").onchange = e => SPEED = Number(e.target.value);

/* ---------- AI tránh vật cản: ảnh camera, bộ dữ liệu free/blocked, mạng nơ-ron ---------- */
// Thay cho resnet18 + GPU của bản gốc: mạng 2 lớp (16×16×3 → 32 → 2) huấn luyện ngay trong trình duyệt.
const AI = { N: 16, S: 112, sets: {}, models: [], frames: new Map(), fid: 0, prob: null, probT: -1e9, inside: true };
const AI_MEAN = [0.485, 0.456, 0.406], AI_STD = [0.229, 0.224, 0.225];
let aiRT, aiCam, aiBuf;
const b64e = u8 => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const b64d = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const f32e = a => b64e(new Uint8Array(a.buffer, a.byteOffset, a.byteLength));
const f32d = s => { const u = b64d(s); return new Float32Array(u.buffer, 0, u.length >> 2); };
function aiRender(){
  if (!renderer) throw new Error(t("aiNoScene"));
  const S = AI.S, N = AI.N, B = S / N;
  if (!aiRT){ aiRT = new THREE.WebGLRenderTarget(S, S); aiCam = new THREE.PerspectiveCamera(64, 1, 0.01, 8); aiBuf = new Uint8Array(S*S*4); }
  robot3d.g.position.set(SIM.x, 0, -SIM.y); robot3d.g.rotation.y = SIM.th; robot3d.g.updateMatrixWorld(true);
  const cp = new THREE.Vector3(0.021, 0, 0).applyMatrix4(robot3d.camG.matrixWorld), lt = new THREE.Vector3(0.5, 0, 0).applyMatrix4(robot3d.camG.matrixWorld);
  aiCam.position.copy(cp); aiCam.up.set(0, 1, 0); aiCam.lookAt(lt);
  const hide = [lidarPts, lidarPts.rays, trail, robot3d.axes], vis = hide.map(o => o.visible); hide.forEach(o => o.visible = false);
  renderer.setRenderTarget(aiRT); renderer.setScissorTest(false); renderer.clear(); renderer.render(scene, aiCam);
  renderer.readRenderTargetPixels(aiRT, 0, 0, S, S, aiBuf); renderer.setRenderTarget(null);
  hide.forEach((o, i) => o.visible = vis[i]);
  const img = new ImageData(S, S);
  for (let y = 0; y < S; y++) img.data.set(aiBuf.subarray((S-1-y)*S*4, (S-y)*S*4), y*S*4);   // GL đọc từ dưới lên
  const feat = new Uint8Array(N*N*3);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let c = 0; c < 3; c++){
    let s = 0; for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) s += img.data[((y*B + j)*S + x*B + i)*4 + c];
    feat[(y*N + x)*3 + c] = Math.round(s / (B*B));
  }
  return { img, feat };
}
function aiCapture(){
  const id = ++AI.fid; AI.frames.set(id, aiRender());
  if (AI.frames.size > 160) AI.frames.delete(AI.frames.keys().next().value);
  return id;
}
function aiFrame(id){ if (id < 0) return AI.frames.get(aiCapture()); const f = AI.frames.get(id); if (!f) throw new Error(t("aiOldFrame")); return f; }
function aiCanvas(img, px, cls){ const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; c.getContext("2d").putImageData(img, 0, 0); c.style.width = c.style.height = px + "px"; if (cls) c.className = cls; return c; }
function aiThumb(img){ const c = aiCanvas(img, 0); const s = document.createElement("canvas"); s.width = s.height = 64; s.getContext("2d").drawImage(c, 0, 0, 64, 64); return s.toDataURL("image/jpeg", 0.8); }
function aiPixels(feat){ const N = AI.N, im = new ImageData(N, N); for (let i = 0; i < N*N; i++){ im.data[i*4] = feat[i*3]; im.data[i*4+1] = feat[i*3+1]; im.data[i*4+2] = feat[i*3+2]; im.data[i*4+3] = 255; } return im; }
function aiOut(el){ if (K.cur) K.cur.out.appendChild(el); }
function aiSet(name){
  if (!AI.sets[name]){
    const raw = KHO.get("ds:" + name);
    AI.sets[name] = Array.isArray(raw) ? raw.filter(r => r && (r.l === "free" || r.l === "blocked") && typeof r.f === "string").map(r => ({ l: r.l, f: b64d(r.f), t: String(r.t || "") })).filter(r => r.f.length === AI.N*AI.N*3) : [];
  }
  return AI.sets[name];
}
const aiSaveT = {};
function aiSave(name){ clearTimeout(aiSaveT[name]); delete aiSaveT[name]; if (!KHO.set("ds:" + name, aiSet(name).map(r => ({ l: r.l, f: b64e(r.f), t: r.t })))) toast(t("diskFull")); }
function aiPersist(name){ clearTimeout(aiSaveT[name]); aiSaveT[name] = setTimeout(aiSave, 300, name); }
function aiFlush(){ Object.keys(aiSaveT).forEach(aiSave); }
function aiAdd(name, label, id){ const fr = aiFrame(id), set = aiSet(name); set.push({ l: label, f: fr.feat, t: aiThumb(fr.img) }); aiPersist(name); return set.filter(r => r.l === label).length; }
function aiCount(name, label){ const s = aiSet(name); return label ? s.filter(r => r.l === label).length : s.length; }
function aiGalleryEl(name, n){
  const g = document.createElement("div"); g.className = "aig"; const s = aiSet(name).slice(-Math.max(1, n));
  if (!s.length){ g.textContent = t("aiEmpty"); return g; }
  for (const r of s){ const f = document.createElement("figure"); f.className = r.l; f.innerHTML = `<img alt="" src="${r.t}"><figcaption>${r.l}</figcaption>`; g.appendChild(f); }
  return g;
}
function aiNudge(deg, d){
  if (K.running){ toast(t("stepBusy")); return; }
  SIM.setMotors(0, 0); SIM.vl = SIM.vr = 0;
  if (deg){ const th = SIM.th + deg*Math.PI/180; SIM.th = Math.atan2(Math.sin(th), Math.cos(th)); }
  if (d){
    const nx = SIM.x + d*Math.cos(SIM.th), ny = SIM.y + d*Math.sin(SIM.th), mx = FIELD.w/2 - 0.08, my = FIELD.h/2 - 0.08;
    if (SIM.collides(nx, ny) || Math.abs(nx) > mx || Math.abs(ny) > my){ toast(t("aiBump")); return; }
    SIM.x = nx; SIM.y = ny;
  }
}
function aiWidget(name){
  const w = document.createElement("div"); w.className = "aiw";
  w.innerHTML = `<div class="aiw-cam"><figure><canvas class="live" width="${AI.S}" height="${AI.S}"></canvas><figcaption>Camera 224×224</figcaption></figure>`
    + `<figure><canvas class="px" width="${AI.N}" height="${AI.N}"></canvas><figcaption>${esc(t("aiNetSees"))}</figcaption></figure></div>`
    + `<div class="aiw-pose"><span>${esc(t("aiPose"))}</span><button data-r="15">↺ 15°</button><button data-r="-15">↻ 15°</button><button data-r="90">↺ 90°</button><button data-r="-90">↻ 90°</button><button data-m="0.05">↑ 5 cm</button><button data-m="-0.05">↓ 5 cm</button></div>`
    + `<div class="aiw-btns"><button class="free" data-l="free"><b></b>add free</button><button class="blocked" data-l="blocked"><b></b>add blocked</button><button class="undo">${esc(t("aiUndo"))}</button></div><div class="aiw-gal"></div>`;
  const live = w.querySelector(".live").getContext("2d"), px = w.querySelector(".px").getContext("2d");
  const sync = () => {
    w.querySelector(".free b").textContent = aiCount(name, "free"); w.querySelector(".blocked b").textContent = aiCount(name, "blocked");
    w.querySelector(".aiw-gal").replaceChildren(aiGalleryEl(name, 8));
  };
  const draw = () => { try { const fr = aiRender(); live.putImageData(fr.img, 0, 0); px.putImageData(aiPixels(fr.feat), 0, 0); } catch (e) {} };
  w.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.r || b.dataset.m){ aiNudge(Number(b.dataset.r || 0), Number(b.dataset.m || 0)); draw(); return; }
    if (b.dataset.l){ try { aiAdd(name, b.dataset.l, -1); } catch (x){ toast(x.message); } }
    else if (b.classList.contains("undo")){ aiSet(name).pop(); aiPersist(name); }
    sync(); draw();
  });
  sync(); draw();
  const iv = setInterval(() => { if (!w.isConnected){ clearInterval(iv); return; } draw(); }, 250);
  aiOut(w);
}
function aiRand(){ let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function aiNewModel(H){
  H = Math.max(4, Math.min(128, H|0)); const D = AI.N*AI.N*3;
  const m = { H, D, W1: new Float32Array(H*D), b1: new Float32Array(H), W2: new Float32Array(2*H), b2: new Float32Array(2), ready: false };
  for (let i = 0; i < m.W1.length; i++) m.W1[i] = aiRand()*Math.sqrt(2/D);
  for (let i = 0; i < m.W2.length; i++) m.W2[i] = aiRand()*Math.sqrt(2/H);
  return m;
}
function aiInput(feat, flip, br, ct){
  const N = AI.N, x = new Float32Array(N*N*3);
  for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++){
    let v = feat[(y*N + (flip ? N-1-i : i))*3 + c]/255;
    if (ct !== 1 || br) v = Math.max(0, Math.min(1, (v - 0.5)*ct + 0.5 + br));
    x[(y*N + i)*3 + c] = (v - AI_MEAN[c]) / AI_STD[c];
  }
  return x;
}
function aiForward(m, x){
  const { H, D, W1, b1, W2, b2 } = m, z = new Float32Array(H), h = new Float32Array(H);
  for (let j = 0; j < H; j++){ let s = b1[j]; const o = j*D; for (let k = 0; k < D; k++) s += W1[o + k]*x[k]; z[j] = s; h[j] = s > 0 ? s : 0; }
  const o0 = b2[0] + h.reduce((a, v, j) => a + v*W2[j], 0), o1 = b2[1] + h.reduce((a, v, j) => a + v*W2[H + j], 0);
  const mx = Math.max(o0, o1), e0 = Math.exp(o0 - mx), e1 = Math.exp(o1 - mx);
  return { z, h, p: [e0/(e0 + e1), e1/(e0 + e1)] };   // lớp 0 = blocked, lớp 1 = free (ImageFolder xếp theo ABC)
}
function aiModel(h){ const m = AI.models[h]; if (!m) throw new Error(t("aiNotTrained")); return m; }
async function aiTrain(h, name, epochs, testSize, lr){
  const m = aiModel(h), set = aiSet(name).slice(), cell = K.cur, print = s => { if (cell) outText(cell, s); };
  const nb = set.filter(r => r.l === "blocked").length, nf = set.length - nb;
  if (nb < 4 || nf < 4) throw new Error(t("aiNeedData") + ` (free: ${nf}, blocked: ${nb})`);
  epochs = Math.max(1, Math.min(200, epochs|0)); lr = Math.max(1e-5, Math.min(0.5, lr || 0.001));
  for (let i = set.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [set[i], set[j]] = [set[j], set[i]]; }
  const nTest = Math.max(2, Math.min(set.length - 4, Math.round(set.length*(testSize > 0 && testSize < 1 ? testSize : 0.2))));
  const test = set.slice(0, nTest), train = set.slice(nTest), testX = test.map(r => aiInput(r.f, false, 0, 1));
  print(t("aiTrainHead").replace("{tr}", train.length).replace("{te}", test.length) + "\n");
  const { H, D } = m, BATCH = 8, MOM = 0.9, WD = 1e-4;
  const gW1 = new Float32Array(H*D), gb1 = new Float32Array(H), gW2 = new Float32Array(2*H), gb2 = new Float32Array(2);
  const vW1 = new Float32Array(H*D), vb1 = new Float32Array(H), vW2 = new Float32Array(2*H), vb2 = new Float32Array(2);
  let best = -1, bestW = null; const tk = RUN.token();
  for (let ep = 0; ep < epochs; ep++){
    if (tk.dead) break;
    for (let i = train.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [train[i], train[j]] = [train[j], train[i]]; }
    for (let s = 0; s < train.length; s += BATCH){
      gW1.fill(0); gb1.fill(0); gW2.fill(0); gb2.fill(0);
      const batch = train.slice(s, s + BATCH);
      for (const r of batch){
        // ColorJitter + lật ngang để mô hình không học thuộc từng ảnh
        const x = aiInput(r.f, Math.random() < 0.5, (Math.random() - 0.5)*0.2, 1 + (Math.random() - 0.5)*0.2), f = aiForward(m, x);
        const d = [f.p[0] - (r.l === "blocked" ? 1 : 0), f.p[1] - (r.l === "free" ? 1 : 0)];
        for (let j = 0; j < H; j++){
          gW2[j] += d[0]*f.h[j]; gW2[H + j] += d[1]*f.h[j];
          if (f.z[j] <= 0) continue;
          const dz = d[0]*m.W2[j] + d[1]*m.W2[H + j], o = j*D; gb1[j] += dz;
          for (let k = 0; k < D; k++) gW1[o + k] += dz*x[k];
        }
        gb2[0] += d[0]; gb2[1] += d[1];
      }
      const n = batch.length, upd = (W, g, v) => { for (let i = 0; i < W.length; i++){ v[i] = MOM*v[i] - lr*(g[i]/n + WD*W[i]); W[i] += v[i]; } };
      upd(m.W1, gW1, vW1); upd(m.b1, gb1, vb1); upd(m.W2, gW2, vW2); upd(m.b2, gb2, vb2);
    }
    let ok = 0; test.forEach((r, i) => { const p = aiForward(m, testX[i]).p; if ((p[0] >= 0.5) === (r.l === "blocked")) ok++; });
    const acc = ok / test.length; print(ep + ": " + acc.toFixed(6) + "\n");
    if (acc > best){ best = acc; bestW = [m.W1.slice(), m.b1.slice(), m.W2.slice(), m.b2.slice()]; }
    await new Promise(r => setTimeout(r, 0));
  }
  if (bestW) [m.W1, m.b1, m.W2, m.b2] = bestW;
  m.ready = true; m.acc = best;
  return Math.max(0, best);
}
function aiSave(h, path){
  const m = aiModel(h); if (!m.ready) throw new Error(t("aiNotTrained"));
  if (!KHO.set("model:" + path, { H: m.H, D: m.D, acc: m.acc, W1: f32e(m.W1), b1: f32e(m.b1), W2: f32e(m.W2), b2: f32e(m.b2) })) throw new Error(t("aiSaveFail"));
  if (K.cur) outText(K.cur, t("aiSaved") + path + "\n");
}
function aiLoad(h, path){
  const r = KHO.get("model:" + path);
  if (!r || r.D !== AI.N*AI.N*3) throw new Error(t("aiNoModel").replace("{p}", path));
  const m = { H: r.H, D: r.D, acc: r.acc, W1: f32d(r.W1), b1: f32d(r.b1), W2: f32d(r.W2), b2: f32d(r.b2), ready: true };
  if (m.W1.length !== m.H*m.D || m.W2.length !== 2*m.H) throw new Error(t("aiNoModel").replace("{p}", path));
  AI.models[h] = m;
}
function aiPredict(h, id){
  const m = aiModel(h); if (!m.ready) throw new Error(t("aiNotTrained"));
  const p = aiForward(m, aiInput(aiFrame(id).feat, false, 0, 1)).p[0];
  AI.prob = p; AI.probT = performance.now();
  return Math.round(p*10000)/10000;
}
window.AIJS = {
  capture: aiCapture, add: aiAdd, count: aiCount, train: aiTrain, save: aiSave, load: aiLoad, predict: aiPredict, widget: aiWidget,
  show(id){ const fr = aiFrame(id); aiOut(aiCanvas(fr.img, 224, "aishot")); },
  pop(name){ aiSet(name).pop(); aiPersist(name); },
  clear(name){ aiSet(name).length = 0; aiPersist(name); },
  gallery(name, n){ aiOut(aiGalleryEl(name, n)); },
  newModel(H){ AI.models.push(aiNewModel(H)); return AI.models.length - 1; }
};
function inPoly(x, y, p){ let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++){ const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi)*(y - yi)/(yj - yi) + xi) c = !c; } return c; }

/* ---------- loop ---------- */
let lastT = performance.now(), teleT = 0, lidT = 0, simDebt = 0, pumping = false;
// Dừng đúng lúc time.sleep() hết hạn và nhường cho Python chạy tiếp trước khi mô phỏng thêm,
// để lệnh động cơ kế tiếp có hiệu lực đúng thời điểm (không trễ cả một khung hình).
// MessageChannel thay cho setTimeout(0): không bị trình duyệt kẹp tối thiểu 4 ms mỗi lần gọi lồng nhau.
const pumpCh = new MessageChannel(); pumpCh.port1.onmessage = () => simPump();
function simPump(){
  pumping = false;
  while (simDebt > 1e-9){
    const h = Math.min(simDebt, 1/240, Math.max(1e-4, SIM.nextWake() - SIM.t));
    SIM.step(h); simDebt -= h;
    if (SIM.woke){ SIM.woke = false; if (simDebt > 1e-9){ pumping = true; pumpCh.port2.postMessage(0); } return; }
  }
}
const FIELD_OFF = () => $("#main").classList.contains("nofield");
function loop(now){
  requestAnimationFrame(loop);
  updStop();
  if (RUN.active && !RUN.busy && RUNM.on && RUNM.reached) runEnd();   // chạy theo camera: tới đích là chấm ngay, không cần bấm Dừng
  const dt = Math.min(0.05, (now - lastT)/1000)*SPEED; lastT = now;
  simDebt = Math.min(simDebt + dt, 0.25);
  if (!pumping) simPump();
  if (!renderer || FIELD_OFF()) return;
  // robot pose
  robot3d.g.position.set(SIM.x, 0, -SIM.y); robot3d.g.rotation.y = SIM.th;
  robot3d.parts.wheels[0].rotation.z = -SIM.angR; robot3d.parts.wheels[1].rotation.z = -SIM.angL;
  robot3d.lidarTop.rotation.y = SIM.lidarAng;
  robot3d.axes.visible = TG.axis;
  { const v = (SIM.vl + SIM.vr)/2, w = (SIM.vr - SIM.vl)/RB.TRACK; if (Math.abs(v) + Math.abs(w) > 0.01){ robot3d.parts.casters.forEach((c, i) => { const fx = i ? -0.075 : 0.075, tgt = Math.atan2(w*fx, v); let d = tgt - c.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.rotation.y += d*0.2; }); } }
  if (SIM.oledDirty) drawOled();
  // trail
  if (TG.trail){
    const a = trail.geometry.attributes.position, k = trail.n;
    const lx = k ? a.array[(k-1)*3] : 1e9, lz = k ? a.array[(k-1)*3+2] : 1e9;
    if (Math.hypot(SIM.x - lx, -SIM.y - lz) > 0.008 && !SIM.dragging){
      if (k >= 6000){ a.array.copyWithin(0, 3000*3); trail.n = 3000; }
      a.setXYZ(trail.n++, SIM.x, 0.003, -SIM.y); a.needsUpdate = true; trail.geometry.setDrawRange(0, trail.n);
    }
  }
  trail.visible = TG.trail;
  // lidar viz 10 Hz
  lidarPts.visible = lidarPts.rays.visible = TG.lidar;
  if (TG.lidar && now - lidT > 100){
    lidT = now; const [ox, oy] = SIM.lidarOrigin(), pa = lidarPts.geometry.attributes.position, ra = lidarPts.rays.geometry.attributes.position;
    for (let i = 0; i < 360; i++){
      const d = SIM.lidarAt(i), an = SIM.th + i*Math.PI/180, px = ox + Math.cos(an)*d, py = oy + Math.sin(an)*d;
      pa.setXYZ(i, px, RB.LIDAR_H, -py);
      if (i % 5 === 0){ const j = i/5; ra.setXYZ(j*2, ox, RB.LIDAR_H, -oy); ra.setXYZ(j*2+1, px, RB.LIDAR_H, -py); }
    }
    pa.needsUpdate = ra.needsUpdate = true;
  }
  // camera tween / follow
  if (tween){
    const u = Math.min(1, (now - tween.t0)/450), e = u < 0.5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2;
    camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.q0, tween.q1, e);
    if (u >= 1) tween = null;
  } else if (VIEW === "follow" && followLast){
    const r = new THREE.Vector3(SIM.x, 0.05, -SIM.y), d = r.clone().sub(followLast);
    camera.position.add(d); controls.target.add(d); followLast.copy(r);
  }
  controls.update();
  // render main
  const w = stage.clientWidth, h = stage.clientHeight, pr = renderer.getPixelRatio();
  renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); renderer.clear();
  renderer.render(scene, camera);
  drawRotGizmo();
  // robot camera PiP
  const pipMax = Math.max(140, Math.min(560, w*0.62, (h - 20)*4/3)), pipW = Math.round(PIP.w ? Math.max(120, Math.min(pipMax, PIP.w)) : Math.min(230, w*0.36));
  const pipH = Math.round(pipW*0.75), pipX = 10, pipY = 10, showCam = TG.cam && !PIP.min; PIP.cur = pipW; PIP.max = pipMax;
  if (showCam){
    robot3d.camG.updateMatrixWorld();
    const cp = new THREE.Vector3(0.021, 0, 0).applyMatrix4(robot3d.camG.matrixWorld), lt = new THREE.Vector3(0.5, 0, 0).applyMatrix4(robot3d.camG.matrixWorld);
    robotCam.position.copy(cp); robotCam.up.set(0, 1, 0); robotCam.lookAt(lt);
    const vis = [lidarPts.visible, lidarPts.rays.visible, trail.visible, robot3d.axes.visible]; lidarPts.visible = lidarPts.rays.visible = false; trail.visible = false; robot3d.axes.visible = false;
    renderer.setScissorTest(true); renderer.setScissor(pipX, pipY, pipW, pipH); renderer.setViewport(pipX, pipY, pipW, pipH);
    renderer.clear(); renderer.render(scene, robotCam);
    [lidarPts.visible, lidarPts.rays.visible, trail.visible, robot3d.axes.visible] = vis;
  }
  const pf = $("#pipFrame"), pl = $("#pipLabel"); pf.hidden = !showCam; pl.hidden = !TG.cam; pl.classList.toggle("min", TG.cam && PIP.min);
  if (TG.cam && PIP.min) Object.assign(pl.style, { left: pipX + "px", bottom: pipY + "px" });
  if (showCam){ Object.assign(pf.style, { left: pipX - 1 + "px", bottom: pipY - 1 + "px", width: pipW + 2 + "px", height: pipH + 2 + "px" }); Object.assign(pl.style, { left: pipX + 6 + "px", bottom: pipY + pipH - 22 + "px" }); }
  const ap = $("#aiProb"), showP = now - AI.probT < 700; ap.hidden = !showP;
  if (showP){
    Object.assign(ap.style, { left: pipX + "px", bottom: (showCam ? pipY + pipH + 8 : TG.cam ? pipY + 30 : pipY) + "px", width: pipW + "px" });
    ap.querySelector("i").style.width = (AI.prob*100).toFixed(1) + "%"; ap.querySelector("b").textContent = AI.prob.toFixed(2); ap.classList.toggle("hi", AI.prob >= 0.5);
  }
  if (MAP.fence){ const ins = inPoly(SIM.x, SIM.y, MAP.line); if (!ins && AI.inside && !SIM.dragging) toast(t("aiOut")); AI.inside = ins; }
  // gizmo
  const gs = 92; gizmo.cam.position.copy(camera.position).sub(controls.target).setLength(4); gizmo.cam.lookAt(0, 0, 0);
  renderer.setScissorTest(true); renderer.setScissor(w - gs - 6, h - gs - 6, gs, gs); renderer.setViewport(w - gs - 6, h - gs - 6, gs, gs);
  renderer.clearDepth(); renderer.render(gizmo.scene, gizmo.cam); renderer.setScissorTest(false);
  // labels
  if (TG.lbl){
    const L = $("#labels");
    if (!L.children.length) robot3d.anchors.forEach(([n, s]) => { const d = document.createElement("div"); d.className = "lbl"; d.innerHTML = esc(tA(n)) + (s ? `<small>${esc(tA(s))}</small>` : ""); L.appendChild(d); });
    robot3d.g.updateMatrixWorld();
    robot3d.anchors.forEach(([, , p], i) => {
      const v = new THREE.Vector3(...p).applyMatrix4(robot3d.g.matrixWorld).project(camera), el = L.children[i];
      el.style.display = v.z < 1 ? "" : "none"; el.style.left = (v.x*0.5 + 0.5)*w + "px"; el.style.top = (-v.y*0.5 + 0.5)*h - 6 + "px";
    });
  }
  if (now - teleT > 100){ teleT = now; telemetry(); }
}
function bar(el, v){ const p = Math.abs(v)*50; el.style.width = p + "%"; el.style.left = v >= 0 ? "50%" : (50 - p) + "%"; el.classList.toggle("neg", v < 0); }
function telemetry(){
  $("#tPos").textContent = `${(SIM.x*100).toFixed(1)}, ${(SIM.y*100).toFixed(1)}`;
  $("#tYaw").textContent = `${(SIM.th*180/Math.PI).toFixed(1)}°`;
  bar($("#mL"), SIM.cmd[0]); bar($("#mR"), SIM.cmd[1]);
  $("#tEnc").textContent = `${Math.round(SIM.encL)} / ${Math.round(SIM.encR)}`;
  $("#tLid").textContent = `${SIM.lidarAt(0).toFixed(3)} m`;
  const lp = SIM.linePos(), col = SIM.color();
  $("#tLine").textContent = lp === null ? (col ? `— · ${col}` : t("noLine")) : lp.toFixed(2) + (col ? ` · ${col}` : "");
  $("#tTime").textContent = SIM.runT.toFixed(1) + " s" + (K.running ? "" : t("stopped"));
}

/* =====================================================================
   8. KHỞI ĐỘNG
   ===================================================================== */
let CUR_LESSON = null; const HIDDEN_LESSONS = [];
MAPID = "open"; MAP = MAPS[MAPID]; useField(MAP); BOXES = allBoxes(); mapSel.value = MAPID;
SIM.place(MAP.start, true);
initScene();
if (store.get("jetbotlab.nofield") === true) setFieldHidden(true);
// bài của ai thì chưa biết: hiện bài đầu, khoá sửa tới khi useOwner() mở kho (student.js gọi sau khi hỏi máy chủ)
openLesson(LESSONS[0].id); cellsEl.inert = true;
function applyLang(prev){
  document.documentElement.lang = LANG;
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  document.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll("#langSeg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === LANG));
  $("#kstat").textContent = t(KSTAT);
  renderMapSel(); renderAddRow(); renderLessonName();
  // bài mẫu chưa sửa thì đổi sang bản cùng ngôn ngữ
  if (prev && prev !== LANG && !RUN.active){
    const cur = JSON.stringify(CELLS.map(c => [c.type, c.src]));
    for (const l of LESSONS){
      const o = lessonIn(l, prev);
      if (JSON.stringify(o.cells) === cur){ const n = lessonIn(l, LANG); loadCells(n.cells, n.file); CUR_LESSON = l; renderLessonName(); break; }
    }
  }
  CELLS.forEach(c => {
    c.ta.setAttribute("aria-label", t(c.type === "md" ? "cellMd" : "cellCode"));
    const g = c.el.querySelector(".grip"); g.title = t("grip"); g.setAttribute("aria-label", t("grip"));
    for (const [a, k] of [["up","cUp"],["down","cDown"],["type","cType"],["del","cDel"]]) c.el.querySelector(`[data-a="${a}"]`).title = t(k);
    if (c.md) paint(c); applyLock(c); gutter(c);
  });
  if (DRAWER) renderDrawer(DRAWER);
  $("#labels").innerHTML = "";
  if (renderer) buildField();
  if (typeof telemetry === "function") telemetry();
}
document.querySelectorAll("#langSeg button").forEach(b => b.onclick = () => {
  if (b.dataset.lang === LANG) return;
  const prev = LANG; LANG = b.dataset.lang; store.set("jetbotlab.lang", LANG); applyLang(prev);
});
applyLang();
initKernel();
requestAnimationFrame(loop);
if (document.fonts) document.fonts.ready.then(() => { if (renderer) buildField(); drawOled && robot3d && drawOled(); });

/* =====================================================================
   9. NỘI DUNG DO ADMIN QUẢN LÝ (/api/content): bài học + sa bàn ảnh nền
   ===================================================================== */
function useField(m){ FIELD.w = m.w || 2.4; FIELD.h = m.h || 1.6; if (m.image && !m.imgEl) loadMapImage(m); }
function loadMapImage(m){
  if (m.imgLoading) return; m.imgLoading = true;
  const im = new Image();
  im.onload = () => {
    m.imgEl = im;
    // bản thu nhỏ 200 px/m để cảm biến camera đọc màu sàn
    const R = 200, c = document.createElement("canvas"); c.width = Math.max(1, Math.round(m.w*R)); c.height = Math.max(1, Math.round(m.h*R));
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
    m.px = { d: g.getImageData(0, 0, c.width, c.height).data, W: c.width, H: c.height, R };
    if (MAP === m && renderer) buildField();
  };
  im.onerror = () => { m.imgLoading = false; toast(t("mapImgFail")); };
  im.src = m.image;
}
function mapPixel(px, py){
  const p = MAP.px, ix = Math.floor((px + FIELD.w/2)*p.R), iy = Math.floor((FIELD.h/2 - py)*p.R);
  if (ix < 0 || iy < 0 || ix >= p.W || iy >= p.H) return null;
  const i = (iy*p.W + ix)*4; return [p.d[i], p.d[i+1], p.d[i+2]];
}
function pixelIsLine(c, spec){
  if (spec && spec.mode === "color"){
    const h = spec.color, r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
    return Math.hypot(c[0] - r, c[1] - g, c[2] - b) < (spec.tol || 60);
  }
  return 0.299*c[0] + 0.587*c[1] + 0.114*c[2] < ((spec && spec.tol) || 80);
}
function pixelColorName([r, g, b]){
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx/255, s = mx ? (mx - mn)/mx : 0;
  if (s < 0.45 || v < 0.3) return null;
  let h = mx === mn ? 0 : mx === r ? 60*(((g - b)/(mx - mn)) % 6) : mx === g ? 60*((b - r)/(mx - mn) + 2) : 60*((r - g)/(mx - mn) + 4); if (h < 0) h += 360;
  return h < 15 || h >= 340 ? "red" : h >= 45 && h < 70 ? "yellow" : h >= 80 && h < 170 ? "green" : h >= 190 && h < 260 ? "blue" : null;
}
function findLesson(id){ return LESSONS.find(x => x.id === id) || HIDDEN_LESSONS.find(x => x.id === id) || null; }
function openLesson(id, cells){
  const L0 = findLesson(id); if (!L0) return false;
  const L = lessonIn(L0, LANG); setMap(L.map); loadCells(cells || L.cells, L.file); CUR_LESSON = L0; renderCrit(); save();
  if (cellsEl.animate) cellsEl.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 180, easing: "cubic-bezier(.23, 1, .32, 1)" });   // đổi bài: nối hai nội dung
  return true;
}
function applyRemote(c){
  if (!c || typeof c !== "object") return;
  const saved = store.get("jetbotlab.boxes.v1") || {};
  for (const m of Array.isArray(c.maps) ? c.maps.slice(0, 50) : []){
    if (!m || typeof m.id !== "string" || !/^[a-z0-9-]{1,40}$/.test(m.id)) continue;
    const id = "c-" + m.id, num = (v, d) => Number.isFinite(+v) ? +v : d;
    const w = Math.min(4, Math.max(0.5, num(m.w, 2.4))), h = Math.min(3, Math.max(0.5, num(m.h, 1.6)));
    const boxes = (Array.isArray(m.boxes) ? m.boxes : []).slice(0, 60).map(b => ({ x: num(b.x, 0), y: num(b.y, 0), w: num(b.w, 0.14), d: num(b.d, 0.14), h: num(b.h, 0.22) }));
    MAPS[id] = { name: String(m.name || "Sa bàn").slice(0, 80), w, h, image: typeof m.image === "string" && imgSrc(m.image) ? m.image : "", custom: true,
      start: { x: num(m.start && m.start.x, 0), y: num(m.start && m.start.y, 0), th: num(m.start && m.start.th, 0) }, boxes,
      zones: (Array.isArray(m.zones) ? m.zones : []).slice(0, 20).filter(z => ZONE[z.c]).map(z => ({ x: num(z.x, 0), y: num(z.y, 0), w: num(z.w, 0.2), h: num(z.h, 0.2), c: z.c })),
      line: null, lineSpec: m.line && m.line.mode === "color" && /^#[0-9a-f]{6}$/i.test(m.line.color) ? { mode: "color", color: m.line.color, tol: num(m.line.tol, 60) } : { mode: "dark", tol: num(m.line && m.line.tol, 80) } };
    MAP_EN[id] = String(m.nameEn || m.name || "Field").slice(0, 80);
    BOX_DEFAULT[id] = JSON.stringify(boxes);
    if (Array.isArray(saved[id])) MAPS[id].boxes = saved[id].slice(0, 60);
  }
  const ls = [], hid = [];
  for (const l of Array.isArray(c.lessons) ? c.lessons.slice(0, 200) : []){
    if (!l || typeof l.id !== "string" || !/^[a-z0-9-]{1,40}$/.test(l.id)) continue;
    const id = "c-" + l.id, cells = sanitizeCells(l.cells) || [];
    (l.hidden ? hid : ls).push({ id, tag: String(l.tag || "").slice(0, 40), title: String(l.title || id).slice(0, 200), desc: String(l.desc || "").slice(0, 500),
      map: MAPS[l.map] ? l.map : "open", file: safeName(l.file || l.id + ".ipynb"), cells: cells.length ? cells : [["code", ""]],
      level: Math.min(5, Math.max(1, Math.round(+l.level || 1))), kind: l.kind === "challenge" ? "challenge" : "lesson", criteria: cleanCrit(l.criteria) });
    LESSONS_EN[id] = { tag: String(l.tagEn || l.tag || "").slice(0, 40), title: String(l.titleEn || l.title || id).slice(0, 200), desc: String(l.descEn || l.desc || "").slice(0, 500) };
  }
  // bài mẫu: dựng lại từ bản gốc rồi áp bản sửa của giáo viên (giữ nguyên đối tượng để CUR_LESSON vẫn trỏ đúng)
  const bo = c.builtin && typeof c.builtin === "object" ? c.builtin : {}, bl = [], bh = [], cut = (v, n) => typeof v === "string" && v.trim() ? v.slice(0, n) : null;
  for (const [id, orig] of BUILTIN_ORIG){
    const l = BUILTIN_OBJ[id], o = bo[id] && typeof bo[id] === "object" ? bo[id] : null;
    for (const k of Object.keys(l)) delete l[k];
    Object.assign(l, JSON.parse(JSON.stringify(orig.l))); LESSONS_EN[id] = JSON.parse(JSON.stringify(orig.en));
    if (o){
      for (const [k, n] of [["title", 200], ["tag", 40], ["desc", 500]]){ const v = cut(o[k], n), e = cut(o[k + "En"], n); if (v) l[k] = v; if (e) LESSONS_EN[id][k] = e; }
      if (MAPS[o.map]) l.map = o.map;
      l.level = Math.min(5, Math.max(1, Math.round(+o.level || l.level || 1))); l.kind = o.kind === "challenge" ? "challenge" : "lesson"; l.criteria = cleanCrit(o.criteria);
      const cells = Array.isArray(o.cells) ? sanitizeCells(o.cells) : null;
      if (cells && cells.length){ l.cells = cells; if (o.file) l.file = safeName(o.file); delete LESSONS_EN[id].cells; delete LESSONS_EN[id].file; }   // notebook giáo viên thay: dùng cho cả hai thứ tiếng
    }
    (o && o.hidden === true ? bh : bl).push(l);
  }
  // thứ tự: mặc định bài giáo viên tạo trước, bài mẫu sau; giáo viên sắp lại thì theo c.order
  const vis = orderLessons([...ls, ...bl], x => x.id, c.order);
  LESSONS.length = 0; LESSONS.push(...vis); HIDDEN_LESSONS.length = 0; HIDDEN_LESSONS.push(...hid, ...bh);
  if (!CUR_LESSON && restoreLesson) { CUR_LESSON = findLesson(restoreLesson); renderCrit(); }
  renderMapSel(); if (DRAWER === "nb") renderDrawer("nb");
}
const WANT = new URLSearchParams(location.search), wantLesson = WANT.get("lesson"), wantMap = WANT.get("map");
async function loadRemote(){
  try {
    const r = await fetch("/api/content", { credentials: "same-origin" });
    if (r.ok){ const j = await r.json(); applyRemote(j.content); }
  } catch (e) {}
  if (restoreMap && MAPS[restoreMap]){ setMap(restoreMap); restoreMap = null; }
}
const REMOTE_READY = loadRemote();
// link mở thẳng bài / sa bàn (từ trang Giáo viên): làm sau khi đã khôi phục bài trên máy, để không bị bài cũ đè
function openWanted(){ if (wantLesson && openLesson(wantLesson)) return; if (wantMap && MAPS[wantMap]) setMap(wantMap); }

/* =====================================================================
   10. TIÊU CHÍ HOÀN THÀNH: đo mỗi lượt chạy (thời gian, quãng đường, va chạm, ô đích, ra khỏi vạch)
   ===================================================================== */
for (const l of LESSONS){ const m = BUILTIN_META[l.id]; if (m){ l.level = m[0]; if (m[1]) l.criteria = cleanCrit(m[1]); } }
// bản gốc bài mẫu (để áp lại bản sửa của giáo viên mỗi lần tải nội dung, và khôi phục khi giáo viên bỏ bản sửa)
const BUILTIN_ORIG = new Map(LESSONS.map(l => [l.id, { l: JSON.parse(JSON.stringify(l)), en: JSON.parse(JSON.stringify(LESSONS_EN[l.id] || {})) }]));
const BUILTIN_OBJ = Object.fromEntries(LESSONS.map(l => [l.id, l]));
function cleanCrit(c){
  if (!c || typeof c !== "object") return null;
  const n = v => v === null || v === undefined || v === "" || !Number.isFinite(+v) ? null : +v;
  const o = { goal: ZONE[c.goal] ? c.goal : "", maxTime: n(c.maxTime), maxCollisions: n(c.maxCollisions), stayInside: c.stayInside === true, refTime: n(c.refTime), refDistance: n(c.refDistance) };
  return o.goal || o.maxTime !== null || o.maxCollisions !== null || o.stayInside ? o : null;
}
const RUNM = { on: false };
let LAST_RESULT = null;
function floorColorAt(x, y){
  for (const z of MAP.zones) if (Math.abs(x - z.x) <= z.w/2 && Math.abs(y - z.y) <= z.h/2) return z.c;
  if (MAP.px){ const c = mapPixel(x, y); return c ? pixelColorName(c) : null; }
  return null;
}
function runStart(){
  Object.assign(RUNM, { on: true, t0: SIM.t, dist: 0, coll: 0, prevBump: SIM.bumpT > 0, reached: false, reachT: null, left: false, err: false, stopped: false, manual: false });
  LAST_RESULT = null; renderCrit();
}
function runTrack(sim, v, dt){
  RUNM.dist += Math.abs(v)*dt;
  const bump = sim.bumpT > 0; if (bump && !RUNM.prevBump) RUNM.coll++; RUNM.prevBump = bump;
  const cr = CUR_LESSON && CUR_LESSON.criteria;
  // tới đích = tâm robot hoặc điểm camera nhìn (giống camera.color() học sinh dùng) nằm trên ô đích
  if (cr && cr.goal && !RUNM.reached && !RUNM.manual && (floorColorAt(sim.x, sim.y) === cr.goal || sim.color() === cr.goal)){ RUNM.reached = true; RUNM.reachT = sim.t - RUNM.t0; }
  if (MAP.fence && MAP.line && !RUNM.left && !sim.dragging && !inPoly(sim.x, sim.y, MAP.line)) RUNM.left = true;
}
function evaluateRun(cr, m){
  if (!cr) return null;
  const checks = [], tt = cr.goal ? (m.reachT === null ? Infinity : m.reachT) : m.time;
  if (cr.goal) checks.push({ k: "goal", ok: m.reached });
  if (cr.maxTime !== null) checks.push({ k: "time", ok: tt <= cr.maxTime });
  if (cr.maxCollisions !== null) checks.push({ k: "coll", ok: m.coll <= cr.maxCollisions });
  if (cr.stayInside) checks.push({ k: "inside", ok: !m.left });
  return { checks, completed: !m.err && checks.every(c => c.ok) };
}
function runEnd(stopped){
  if (!RUNM.on) return;
  RUNM.on = false; RUNM.stopped = !!stopped;
  const m = { time: +(SIM.t - RUNM.t0).toFixed(2), dist: +RUNM.dist.toFixed(3), coll: RUNM.coll, reached: RUNM.reached,
    reachT: RUNM.reachT === null ? null : +RUNM.reachT.toFixed(2), left: RUNM.left, err: RUNM.err, stopped: RUNM.stopped };
  const cr = CUR_LESSON && CUR_LESSON.criteria, ev = evaluateRun(cr, m); if (ev && RUNM.manual) ev.completed = false;
  LAST_RESULT = ev && Object.assign({ metrics: m }, ev);
  renderCrit();
  document.dispatchEvent(new CustomEvent("jbl:run", { detail: { lesson: CUR_LESSON ? CUR_LESSON.id : null, metrics: m, completed: ev ? ev.completed : null, ok: !m.err } }));
}
function critLabel(cr, k){
  if (k === "goal") return t("critGoal").replace("{c}", t("c_" + cr.goal));
  if (k === "time") return t("critTime").replace("{n}", cr.maxTime);
  if (k === "coll") return t("critColl").replace("{n}", cr.maxCollisions);
  return t("critInside");
}
// Tên bài đang mở trên thanh đầu trang (dài thì rút gọn bằng "…", rê chuột xem đủ)
function renderLessonName(){
  const el = $("#lessonName"); if (!el) return;
  const L = CUR_LESSON ? lessonIn(CUR_LESSON, LANG) : null;
  el.hidden = !L; el.textContent = L ? L.title : ""; el.title = L ? L.title : "";
}
let CRIT_MIN = store.get("jetbotlab.critMin") === true;   // bảng tiêu chí đang thu gọn
function renderCrit(){
  renderLessonName();
  const el = $("#critBox"), cr = CUR_LESSON && CUR_LESSON.criteria;
  if (!el) return;
  if (!cr){ el.hidden = true; return; }
  el.classList.toggle("mini", CRIT_MIN);
  if (CRIT_MIN){
    const r = LAST_RESULT, mark = r ? `<span class="${r.completed ? "pass" : "fail"}">${r.completed ? "✓" : "✗"}</span>` : "";
    el.innerHTML = `<button type="button" class="crit-open" data-crit="show" title="${attr(t("critShow"))}">${esc(t("critTitle"))} ${mark}<span class="chev">▾</span></button>`;
    el.hidden = false; return;
  }
  const r = LAST_RESULT, keys = [cr.goal && "goal", cr.maxTime !== null && "time", cr.maxCollisions !== null && "coll", cr.stayInside && "inside"].filter(Boolean);
  const state = k => { if (!r) return ["wait", "•"]; const c = r.checks.find(x => x.k === k); return c && c.ok ? ["ok", "✓"] : ["no", "✗"]; };
  el.innerHTML = `<div class="ch"><b>${esc(t("critTitle"))}</b>${r ? `<span class="${r.completed ? "pass" : "fail"}">${esc(t(r.completed ? "critPass" : "critFail"))}</span>` : ""}<button type="button" class="crit-x" data-crit="hide" title="${attr(t("critHide"))}" aria-label="${attr(t("critHide"))}">–</button></div>`
    + `<ul>${keys.map(k => { const [c, i] = state(k); return `<li class="${c}"><i>${i}</i>${esc(critLabel(cr, k))}</li>`; }).join("")}</ul>`
    + `<p>${r ? esc(r.metrics.err ? t("critErr") : t("critStats").replace("{t}", (cr.goal && r.metrics.reachT !== null ? r.metrics.reachT : r.metrics.time).toFixed(1)).replace("{d}", r.metrics.dist.toFixed(2)).replace("{k}", r.metrics.coll)) : esc(t("critWait"))}</p>`;
  el.hidden = false;
}
renderCrit();
// thu gọn / mở bảng tiêu chí (nhớ trên máy)
$("#critBox").addEventListener("click", e => { const b = e.target.closest("[data-crit]"); if (!b) return; CRIT_MIN = b.dataset.crit === "hide"; store.set("jetbotlab.critMin", CRIT_MIN); renderCrit(); });
// khung Camera CSI: nút thu nhỏ, góc kéo đổi cỡ, bấm nhãn để mở lại
(() => {
  const pf = $("#pipFrame"), pl = $("#pipLabel");
  pf.innerHTML = `<button type="button" class="pip-btn" data-i18n-title="pipMin" title="${attr(t("pipMin"))}" aria-label="${attr(t("pipMin"))}">–</button><span class="pip-rs" data-i18n-title="pipResize" title="${attr(t("pipResize"))}"></span>`;
  pf.querySelector(".pip-btn").onclick = () => { PIP.min = true; savePip(); };
  pl.addEventListener("click", () => { if (PIP.min){ PIP.min = false; savePip(); } });
  const rs = pf.querySelector(".pip-rs"); let drag = null;
  rs.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); rs.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, w: PIP.cur }; });
  rs.addEventListener("pointermove", e => { if (!drag) return; PIP.w = Math.round(Math.max(120, Math.min(PIP.max, drag.w + Math.max(e.clientX - drag.x, (drag.y - e.clientY)*4/3)))); });
  const end = () => { if (drag){ drag = null; savePip(); } };
  rs.addEventListener("pointerup", end); rs.addEventListener("pointercancel", end);
  rs.addEventListener("dblclick", () => { PIP.w = 0; savePip(); });
})();
