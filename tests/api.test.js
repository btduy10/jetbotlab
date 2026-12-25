// Luồng lớp học và phân quyền qua HTTP thật (CSDL trong bộ nhớ, Google giả lập).
const { test, before, after } = require("node:test"), assert = require("node:assert/strict");
const { start, client } = require("./server");
let S, admin, gv, gv2, hs1, hs2, guest, cid, code, aid;
const C = "/api/class?a=";

before(async () => {
  S = await start();
  [admin, gv, gv2, hs1, hs2, guest] = Array.from({ length: 6 }, () => client(S.base));
  await admin.login("admin@test.local");
  await gv.login("gv@test.local"); await gv2.login("gv2@test.local", "teacher");
  assert.equal((await admin.post(C + "teachers", { email: "gv@test.local" })).status, 200);
  await gv.connectDrive("gv@test.local");
  await hs1.login("hs1@test.local", "student"); await hs2.login("hs2@test.local", "student");
  cid = (await gv.post(C + "classes", { name: "10A1" })).body.id;
  code = (await gv.get(C + "classes")).body.classes[0].join_code;
  assert.match(code, /^[A-Z0-9]{6}$/);
});
after(() => S.close());

test("vào lớp bằng mã; mã sai và lớp khoá bị từ chối", async () => {
  assert.equal((await hs1.post(C + "join", { code: code.toLowerCase() })).status, 200);
  assert.equal((await hs2.post(C + "join", { code: "ZZZZZZ" })).status, 404);
  await gv.post(C + "class_code", { class: cid, open: false });
  assert.equal((await hs2.post(C + "join", { code })).status, 403);
  await gv.post(C + "class_code", { class: cid, open: true });
});

test("giao bài, lưu, nộp; điểm chỉ hiện sau khi trả bài", async () => {
  const a = await gv.post(C + "assignments", { class: cid, lesson: "l2", title: "Hình vuông", week: "Tuần 1", period: "Tiết 1", due_at: "2099-01-01T00:00:00Z" });
  assert.equal(a.status, 200, JSON.stringify(a.body)); aid = a.body.id;
  assert.equal((await hs1.post(C + "save", { assignment: aid, notebook: [["code", "print(1)"]] })).status, 200);
  assert.equal((await hs1.post(C + "submit", { assignment: aid, notebook: [["code", "print(1)"]] })).body.submission.status, "submitted");
  const sid = (await gv.get(C + "progress&class=" + cid)).body.subs[0].id;
  // bài thường (mặc định) chấm xếp loại, không nhận điểm số
  assert.equal((await gv.post(C + "grade", { submission: sid, scores: { task: 4, optim: 3, code: 3 } })).status, 400);
  assert.equal((await gv.post(C + "grade", { submission: sid, rating: "X" })).status, 400);
  const g = await gv.post(C + "grade", { submission: sid, rating: "T", comment: "Tốt" });
  assert.deepEqual([g.status, g.body.rating, g.body.total], [200, "T", null]);
  const mine = async () => (await hs1.get(C + "my")).body.assignments.find(x => x.id === aid);
  assert.equal((await mine()).rating, null);
  await gv.post(C + "return", { assignment: aid });
  assert.deepEqual([(await mine()).rating, (await mine()).total], ["T", null]);
  assert.equal((await hs2.get(C + "review&submission=" + sid)).status, 403);
  assert.equal((await gv2.get(C + "review&submission=" + sid)).status, 403);
});

test("phân quyền: khách, học sinh, giáo viên khác không đụng được lớp", async () => {
  for (const [who, st] of [[guest, 401], [hs1, 403], [gv2, 403]]){
    assert.equal((await who.get(C + "members&class=" + cid)).status, st);
    assert.equal((await who.post(C + "assignments", { class: cid, lesson: "l2", title: "x" })).status, st);
    assert.equal((await who.del(C + "classes&id=" + cid)).status, st);
  }
  for (const who of [guest, hs1, gv]) assert.ok([401, 403].includes((await who.get(C + "config")).status));
  assert.equal((await hs2.get(C + "sub&assignment=" + aid)).status, 404);
});

test("ghi từ trang khác nguồn bị chặn", async () => {
  assert.equal((await gv.post(C + "classes", { name: "x" }, { headers: { Origin: "https://evil.example" } })).status, 403);
});

test("ảnh bài làm: đúng người xem, tệp giả bị từ chối, trả bài rồi không xoá được", async () => {
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 88)]).toString("base64");
  const b = (await gv.post(C + "assignments", { class: cid, lesson: "l3", title: "Ảnh", week: "Tuần 1", period: "Tiết 2", due_at: "2099-01-01T00:00:00Z", need_photo: true })).body.id;
  assert.equal((await hs1.post(C + "submit", { assignment: b, notebook: [["code", "1"]] })).status, 400);
  const up = await hs1.post("/api/file?a=upload", { assignment: b, data: jpg });
  assert.equal(up.status, 200, JSON.stringify(up.body));
  assert.equal((await hs1.post("/api/file?a=upload", { assignment: b, data: Buffer.from("hello world").toString("base64") })).status, 415);
  const id = up.body.attachment.id, see = async w => (await w.get("/api/file?a=view&id=" + id)).status;
  assert.deepEqual([await see(hs1), await see(gv), await see(admin), await see(hs2), await see(gv2), await see(guest)], [200, 200, 200, 404, 404, 401]);
  await hs1.post(C + "submit", { assignment: b, notebook: [["code", "1"]] });
  const sid = (await gv.get(C + "progress&class=" + cid)).body.subs.find(s => s.photos).id;
  await gv.post(C + "grade", { submission: sid, rating: "K" }); await gv.post(C + "return", { assignment: b });
  assert.equal((await hs1.del("/api/file?id=" + id)).status, 403);
});

test("tài liệu chung: chỉ admin tải lên, khách xem được", async () => {
  await admin.connectDrive("admin@test.local");
  assert.equal((await gv.post(C + "material_start", { global: true, name: "a.ipynb", size: 5, mime: "text/plain" })).status, 403);
  const s = await admin.post(C + "material_start", { global: true, name: "a.ipynb", size: 5, mime: "text/plain" });
  assert.equal(s.status, 200, JSON.stringify(s.body));
  const g = await (await fetch(s.body.upload_url, { method: "PUT", body: "hello" })).json();
  assert.equal((await admin.post(C + "material_done", { global: true, file_id: g.id })).status, 200);
  const pub = await guest.get(C + "public_materials");
  assert.deepEqual(pub.body.materials.map(m => m.name), ["a.ipynb"]);
  assert.deepEqual(S.MOCK.files[g.id].shared, ["anyone"]);
});

test("mỗi học sinh chỉ ở một lớp: tự vào lớp thứ hai và giáo viên dán email đều bị chặn", async () => {
  const c2 = (await gv.post(C + "classes", { name: "10A2" })).body.id, code2 = (await gv.get(C + "classes")).body.classes.find(c => c.id === c2).join_code;
  const r = await hs1.post(C + "join", { code: code2 }); assert.equal(r.status, 409); assert.match(r.body.error, /10A1/);
  assert.equal((await hs1.post(C + "join", { code })).status, 200);                       // vào lại đúng lớp mình vẫn được
  const add = await gv.post(C + "members", { class: c2, text: "hs1@test.local\nmoi@test.local" });
  assert.equal(add.body.added, 1); assert.deepEqual(add.body.skipped, [{ email: "hs1@test.local", class: "10A1" }]);
  assert.equal((await gv.post(C + "members", { class: cid, text: "hs1@test.local, Tên mới" })).body.added, 1);   // sửa tên trong lớp cũ vẫn được
  const hs3 = client(S.base); await hs3.login("moi@test.local", "student");
  assert.equal((await hs3.post(C + "join", { code })).status, 409);
});

test("duyệt điểm máy đề xuất cho nhiều em: chỉ bài của đúng bài được giao, không đụng bài đã chấm; cập nhật trực tiếp chỉ trả bài vừa đổi", async () => {
  const hs4 = client(S.base); await hs4.login("hs4@test.local", "student"); assert.equal((await hs4.post(C + "join", { code })).status, 200);
  const a2 = (await gv.post(C + "assignments", { class: cid, lesson: "l4", title: "Chung", week: "T9", period: "1", due_at: "2099-01-01T00:00:00Z", grading: "score" })).body.id;
  await hs1.post(C + "save", { assignment: a2, notebook: [["code", "1"]] });
  await hs4.post(C + "submit", { assignment: a2, notebook: [["md", "## Câu 1"], ["code", "for i in range(3):\n    print(i)  # in"], ["md", "**Câu 2**"], ["code", "# chưa làm"], ["code", "x = 1"]], ran: ["", "ok", "", "ok", "err"] });
  const all = (await gv.get(C + "progress&class=" + cid)).body, subs = all.subs.filter(s => s.assignment_id === a2), s1 = subs.find(s => s.email === "hs1@test.local").id, s4 = subs.find(s => s.email === "hs4@test.local").id;
  assert.deepEqual(subs.find(s => s.id === s4).auto_stats, { ok: 1, total: 3, code: 3, q: { 1: [1, 1], 2: [0, 2] } });   // ô chỉ có chú thích không tính là làm được
  const it = (id, t) => ({ submission: id, scores: { task: t, optim: t > 3 ? 3 : t, code: t > 3 ? 3 : t } }), other = all.subs.find(s => s.assignment_id !== a2).id;
  await gv.post(C + "grade", { submission: s1, scores: { task: 1, optim: 1, code: 1 } });
  assert.equal((await gv.post(C + "grade_auto", { assignment: a2, items: [it(s4, 4), it(other, 4)] })).status, 400);
  assert.equal((await gv2.post(C + "grade_auto", { assignment: a2, items: [it(s4, 4)] })).status, 403);
  assert.equal((await gv.post(C + "grade_auto", { assignment: a2, items: [it(s4, 5)] })).status, 400);
  assert.equal((await gv.post(C + "grade_auto", { assignment: a2, items: [] })).status, 400);
  // chờ quá khoảng lùi 3 giây rồi mới lấy mốc: không có gì đổi thì trả rỗng
  await new Promise(r => setTimeout(r, 3300));
  const now = (await gv.get(C + "progress&class=" + cid)).body.now, live = () => gv.get(C + "progress&class=" + cid + "&since=" + encodeURIComponent(now)).then(r => r.body);
  let l = await live(); assert.deepEqual(l.subs, []); assert.equal(l.members, undefined); assert.equal(l.sig, all.sig);
  assert.equal((await gv2.get(C + "progress&class=" + cid + "&since=" + encodeURIComponent(now))).status, 403);
  assert.equal((await gv.get(C + "progress&class=" + cid + "&since=abc")).status, 400);
  const r = (await gv.post(C + "grade_auto", { assignment: a2, items: [it(s1, 4), it(s4, 4)] })).body; assert.deepEqual([r.graded, r.kept], [1, 1]);
  l = await live(); assert.deepEqual(l.subs.map(s => [s.id, s.total, s.auto, s.returned_at]), [[s4, 10, true, null]]);
  assert.equal((await hs4.get(C + "my")).body.assignments.find(x => x.id === a2).total, null);   // chưa trả: học sinh chưa thấy
  // chấm tay kèm trả luôn; trả tất cả chỉ trả các em còn lại
  await gv.post(C + "grade", { submission: s4, scores: { task: 3.5, optim: 2.5, code: 3 }, return: true });
  assert.equal((await hs4.get(C + "my")).body.assignments.find(x => x.id === a2).total, 9);
  assert.equal((await gv.post(C + "return", { assignment: a2 })).body.returned, 1);
  await gv.post(C + "members", { class: cid, text: "hs4@test.local, Tên mới" }); assert.notEqual((await live()).sig, all.sig);   // danh sách lớp đổi → trang tải lại hết
});


test("chấm theo câu: điểm tối đa từng câu cộng đủ 10, chấm từng câu (bước 0,25), học sinh thấy điểm từng câu sau khi trả", async () => {
  const mk = q => gv.post(C + "assignments", { class: cid, lesson: "l5", title: "KT", week: "T18", period: "1", due_at: "2099-01-01T00:00:00Z", grading: "questions", q_max: q });
  for (const bad of [[1.5, 2, 2, 3], [], null, [10.5, -0.5], [0, 10], [1.3, 8.7], Array(21).fill(0.5), ["a", 10]]) assert.equal((await mk(bad)).status, 400, JSON.stringify(bad));
  const a3 = (await mk([1.5, 2, 2, 3, 1.5])).body.id;
  const row = (await gv.get(C + "assignments&class=" + cid)).body.assignments.find(a => a.id === a3);
  assert.deepEqual([row.grading, row.q_max], ["questions", [1.5, 2, 2, 3, 1.5]]);
  await hs1.post(C + "save", { assignment: a3, notebook: [["code", "1"]] }); await hs2.post(C + "save", { assignment: a3, notebook: [["code", "1"]] }).catch(() => {});
  const subs = (await gv.get(C + "progress&class=" + cid)).body, sid = subs.subs.find(s => s.assignment_id === a3 && s.email === "hs1@test.local").id;
  assert.deepEqual(subs.assignments.find(a => a.id === a3).q_max, [1.5, 2, 2, 3, 1.5]);
  for (const bad of [{ q: [1.5, 2, 2, 3] }, { q: [1.5, 2, 2, 3.25, 1.5] }, { q: [1.5, 2, 2, -1, 1.5] }, { task: 4, optim: 3, code: 3 }, { q: [1.5, 2, 2, "x", 1.5] }])
    assert.equal((await gv.post(C + "grade", { submission: sid, scores: bad })).status, 400, JSON.stringify(bad));
  const g = await gv.post(C + "grade", { submission: sid, scores: { q: [1.5, 2, 1.75, 2.5, 1.1] }, comment: "Câu 3 quay lố" });
  assert.deepEqual([g.status, g.body.total], [200, 8.75]);   // 1,1 làm tròn về 1 (bước 0,25)
  const rv = (await gv.get(C + "review&submission=" + sid)).body;
  assert.deepEqual([rv.submission.grading, rv.submission.q_max, rv.grade.scores.q, rv.grade.total], ["questions", [1.5, 2, 2, 3, 1.5], [1.5, 2, 1.75, 2.5, 1], 8.75]);
  assert.equal((await hs1.get(C + "my")).body.assignments.find(x => x.id === a3).scores, null);   // chưa trả: học sinh chưa thấy
  assert.equal((await gv.post(C + "grade", { submission: sid, scores: { q: [1.5, 2, 2, 3, 1.5] }, return: true })).body.total, 10);
  const my = (await hs1.get(C + "my")).body.assignments.find(x => x.id === a3);
  assert.deepEqual([my.total, my.scores.q, my.grading], [10, [1.5, 2, 2, 3, 1.5], "questions"]);
  const sub = (await hs1.get(C + "sub&assignment=" + a3)).body;
  assert.deepEqual([sub.submission.total, sub.submission.scores.q, sub.assignment.grading, sub.assignment.q_max], [10, [1.5, 2, 2, 3, 1.5], "questions", [1.5, 2, 2, 3, 1.5]]);
  // sửa bài giao vẫn giữ kiểu chấm theo câu
  assert.equal((await gv.post(C + "assignment_edit", { id: a3, lesson: "l5", title: "KT2", week: "T18", period: "1", due_at: "2099-01-01T00:00:00Z", grading: "questions", q_max: [5, 5] })).status, 200);
  assert.deepEqual((await gv.get(C + "assignments&class=" + cid)).body.assignments.find(a => a.id === a3).q_max, [5, 5]);
});

test("đăng nhập Google từ tên miền khác (*.vercel.app) được chuyển về tên miền chính, tránh lỗi redirect_uri_mismatch", async () => {
  const http = require("http"), u = new URL(S.base);
  const get = host => new Promise((ok, no) => http.get({ host: u.hostname, port: u.port, path: "/api/auth?a=google&next=/%3Fjoin%3DAB12CD", headers: { Host: host } }, r => { r.resume(); ok(r); }).on("error", no));
  const r = await get("jetbotlab.vercel.app");
  assert.equal(r.statusCode, 302);
  assert.equal(r.headers.location, "https://jetbot.robolab.io.vn/api/auth?a=google&next=/%3Fjoin%3DAB12CD");
  const ok = await get("jetbot.robolab.io.vn");
  assert.equal(ok.statusCode, 302);
  assert.match(ok.headers.location, /^https:\/\/accounts\.google\.com\//);
  assert.match(new URL(ok.headers.location).searchParams.get("redirect_uri"), /^https:\/\/jetbot\.robolab\.io\.vn\/api\/auth\?a=callback$/);
});

test("phân công dạy: admin tạo lớp, gán giáo viên; giáo viên được gán quản lý lớp nhưng không xoá được, gỡ gán thì mất quyền", async () => {
  const c2 = (await admin.post(C + "classes", { name: "10A2" })).body.id;
  const has = async w => ((await w.get(C + "classes")).body.classes || []).some(c => c.id === c2);
  assert.equal(await has(gv2), false); assert.equal((await gv2.get(C + "members&class=" + c2)).status, 403);
  // chỉ admin phân công, và chỉ gán được tài khoản giáo viên
  assert.equal((await gv.post(C + "class_teachers", { class: cid, email: "gv2@test.local" })).status, 403);
  assert.equal((await admin.post(C + "class_teachers", { class: c2, email: "hs1@test.local" })).status, 400);
  assert.equal((await admin.post(C + "class_teachers", { class: c2, email: "GV2@test.local" })).status, 200);
  const row = (await gv2.get(C + "classes")).body.classes.find(c => c.id === c2);
  assert.deepEqual(row.teachers, ["gv2@test.local"]); assert.equal(row.mine, false);
  assert.equal((await gv2.get(C + "members&class=" + c2)).status, 200);
  const a = await gv2.post(C + "assignments", { class: c2, lesson: "l2", title: "Bài 1", due_at: "2099-01-01T00:00:00Z" });
  assert.equal(a.status, 200, JSON.stringify(a.body));
  assert.equal((await gv2.get(C + "progress&class=" + c2)).status, 200);
  assert.equal((await gv2.del(C + "classes&id=" + c2)).status, 403);
  assert.equal(await has(gv), false);   // giáo viên khác vẫn không thấy
  assert.deepEqual((await admin.get(C + "classes")).body.classes.find(c => c.id === c2).teachers, ["gv2@test.local"]);
  assert.equal((await admin.del(C + "class_teachers&class=" + c2 + "&email=gv2@test.local")).status, 200);
  assert.equal(await has(gv2), false); assert.equal((await gv2.get(C + "members&class=" + c2)).status, 403);
  assert.equal((await admin.del(C + "classes&id=" + c2)).status, 200);
});

test("phân công dạy: giáo viên được gán xem được ảnh bài làm của lớp, gỡ gán thì không", async () => {
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 77)]).toString("base64");
  const b = (await gv.post(C + "assignments", { class: cid, lesson: "l3", title: "Ảnh 2", due_at: "2099-01-01T00:00:00Z", need_photo: true })).body.id;
  const id = (await hs1.post("/api/file?a=upload", { assignment: b, data: jpg })).body.attachment.id, see = async () => (await gv2.get("/api/file?a=view&id=" + id)).status;
  assert.equal(await see(), 404);
  await admin.post(C + "class_teachers", { class: cid, email: "gv2@test.local" }); assert.equal(await see(), 200);
  await admin.del(C + "class_teachers&class=" + cid + "&email=gv2@test.local"); assert.equal(await see(), 404);
});

test("thứ tự: lớp 10T1, 10T2, 10T10, 10X, 10K rồi chữ khác; học sinh theo bảng chữ cái tiếng Việt, không theo nhóm", async () => {
  const g = client(S.base); await g.login("gvxep@test.local", "teacher"); let id;
  for (const name of ["Đội tuyển", "10K", "11T1", "10F", "10X2", "10T10", "10T2", "10X1", "10T1"]) id = (await g.post(C + "classes", { name })).body.id;
  assert.deepEqual((await g.get(C + "classes")).body.classes.map(c => c.name), ["10T1", "10T2", "10T10", "10X1", "10X2", "10K", "10F", "11T1", "Đội tuyển"]);
  await g.post(C + "members", { class: id, text: "x1@test.local, Vy Huỳnh, Nhóm 1\nx2@test.local, Đăng Lê, Nhóm 2\nx3@test.local, Dũng Trần, Nhóm 3\nx4@test.local, Ánh Phạm, Nhóm 4\nx5@test.local, Bảo Nguyễn, Nhóm 1" });
  const want = ["x4", "x5", "x3", "x2", "x1"].map(x => x + "@test.local");
  assert.deepEqual((await g.get(C + "members&class=" + id)).body.members.map(m => m.email), want);
  assert.deepEqual((await g.get(C + "progress&class=" + id)).body.members.map(m => m.email), want);
});

test("AI chấm: hai mô hình chấm độc lập, che tên và email, chỉ giáo viên của lớp gọi được, học sinh không thấy", async () => {
  const c = (await gv.post(C + "classes", { name: "10AI" })).body.id, jc = (await gv.get(C + "classes")).body.classes.find(x => x.id === c).join_code;
  const hs = client(S.base); await hs.login("ai1@test.local", "student"); await hs.post(C + "join", { code: jc });
  await gv.post(C + "members", { class: c, text: "ai1@test.local, Nguyễn Văn Đức" });
  const a = (await gv.post(C + "assignments", { class: c, lesson: "l4", title: "Bài AI", week: "1", period: "1", due_at: "2099-01-01T00:00:00Z", grading: "questions", q_max: [4, 6] })).body.id;
  const lesson = [["md", "## Câu 1. Đi thẳng"], ["code", "robot.stop()"]], nb = [...lesson, ["code", "# Họ và tên: ai do\n# NGUYEN VAN DUC lớp 10, duc@gmail.com, 0912345678\nrobot.forward(0.3)"]];
  await hs.post(C + "save", { assignment: a, notebook: nb });
  const sid = (await gv.get(C + "progress&class=" + c)).body.subs[0].id, ai = (who = gv, more = {}) => who.post(C + "ai_grade", { submission: sid, lesson, ...more });
  assert.equal((await ai()).status, 400);   // chưa nộp
  await hs.post(C + "submit", { assignment: a, notebook: nb, ran: ["", "ok", "ok"] });
  assert.equal((await ai(gv2)).status, 403); assert.equal((await ai(hs)).status, 403);
  assert.equal((await gv2.post(C + "ai_guide", { assignment: a, guide: "x" })).status, 403);
  assert.equal((await gv.post(C + "ai_guide", { assignment: a, guide: "MẬT: câu 1 phải có forward" })).body.changed, true);
  S.MOCK.groqLog.length = 0;
  // Qwen hết hạn mức phút: giữ kết quả GPT-OSS, lần sau chỉ hỏi Qwen
  S.MOCK.groq = b => /qwen/.test(b.model) ? { status: 429, headers: { "retry-after": "7" } } : { o: { q1: 9, q2: 5.1 } };
  let r = (await ai()).body; assert.deepEqual([r.wait, r.day, r.ai.by.length, r.ai.more], [7, false, 1, true]);
  S.MOCK.groq = () => ({ o: { q1: 1, q2: 5 } }); r = (await ai()).body;
  assert.equal(S.MOCK.groqLog.length, 3); assert.deepEqual(r.ai.by.map(x => [x.k, x.sc]), [["gpt", { q1: 4, q2: 5 }], ["qwen", { q1: 1, q2: 5 }]]);   // điểm quá thang bị chặn ở tối đa
  const sent = JSON.stringify(S.MOCK.groqLog); for (const bad of [/nguy[eễ]n v[aă]n/i, /gmail/, /0912345678/, /ai do/, /10AI/, /ai1@/]) assert.doesNotMatch(sent, bad);
  assert.match(sent, /MẬT: câu 1/); assert.match(sent, /CODE MẪU, học sinh KHÔNG sửa/); assert.match(sent, /robot\.forward\(0\.3\)/);
  for (const e of ["my", "sub&assignment=" + a]){ const t = JSON.stringify((await hs.get(C + e)).body); assert.doesNotMatch(t, /MẬT|Căn cứ thử|ai_guide|GPT-OSS/); }
  const cur = async () => (await gv.get(C + "progress&class=" + c)).body.subs[0].ai;
  assert.equal((await cur()).by.length, 2);
  await hs.post(C + "save", { assignment: a, notebook: nb }); assert.ok(await cur());   // lưu lại y nguyên thì giữ
  await hs.post(C + "save", { assignment: a, notebook: [...nb, ["code", "x = 1"]] }); assert.equal(await cur(), null);
  S.MOCK.groq = () => ({ status: 429, headers: { "retry-after": "20" }, error: "Rate limit reached on requests per day (RPD)" }); r = (await ai()).body; assert.deepEqual([r.ai, r.day], [null, true]);
  S.MOCK.groq = () => ({ status: 500 }); assert.equal((await ai()).status, 502);
  S.MOCK.groq = () => ({ status: 401 }); assert.match((await ai()).body.error, /GROQ_API_KEY/);
  const k = process.env.GROQ_API_KEY; process.env.GROQ_API_KEY = ""; assert.equal((await ai()).status, 400); process.env.GROQ_API_KEY = k; S.MOCK.groq = null;
});

test("sửa thẳng điểm tổng: chỉ lưu tổng (0–10, bước 0,25), bài xếp loại không nhận; chấm hàng loạt giữ đúng điểm đã sửa", async () => {
  const c = (await gv.post(C + "classes", { name: "10TONG" })).body.id, jc = (await gv.get(C + "classes")).body.classes.find(x => x.id === c).join_code;
  const hs = client(S.base); await hs.login("tong1@test.local", "student"); await hs.post(C + "join", { code: jc });
  const mk = async g => { const a = (await gv.post(C + "assignments", { class: c, lesson: "l4", title: g, week: "1", period: "1", due_at: "2099-01-01T00:00:00Z", grading: g, q_max: g === "questions" ? [4, 6] : null })).body.id; await hs.post(C + "submit", { assignment: a, notebook: [["code", "1"]] }); return [a, (await gv.get(C + "progress&class=" + c)).body.subs.find(s => s.assignment_id === a).id]; };
  const [a, sid] = await mk("questions"), [, r] = await mk("rating"), sub = async () => (await gv.get(C + "progress&class=" + c)).body.subs.find(s => s.id === sid);
  for (const t of [-1, 10.5, "x"]) assert.equal((await gv.post(C + "grade", { submission: sid, total: t })).status, 400);
  assert.equal((await gv.post(C + "grade", { submission: r, total: 7 })).status, 400);
  assert.equal((await gv.post(C + "grade_auto", { assignment: a, items: [{ submission: sid, total: 7.3, auto: false }] })).body.graded, 1);
  const s = await sub(); assert.deepEqual([s.total, s.scores, s.auto], [7.25, {}, false]);
  await gv.post(C + "return", { submission: sid }); const m = (await hs.get(C + "my")).body.assignments.find(x => x.id === a); assert.equal(m.total, 7.25);
  // phúc khảo: bài đã trả mà đổi điểm thì phải có lý do; lưu điểm cũ → mới; học sinh thấy điểm mới, không thấy lý do
  const pk = (o, who = gv) => who.post(C + "grade", { submission: sid, ...o });
  assert.match((await pk({ total: 8 })).body.error, /lý do/); assert.equal((await sub()).total, 7.25);
  assert.equal((await pk({ total: 7.25, comment: "Chỉ sửa nhận xét" })).status, 200); assert.equal((await sub()).changes, null);
  assert.equal((await pk({ total: 8, reason: "x" }, gv2)).status, 403);
  assert.equal((await pk({ total: 8, reason: "Chấm sót câu 2" })).status, 200); assert.equal((await pk({ scores: { q: [4, 5] }, reason: "Xem lại câu 1" })).status, 200);
  assert.deepEqual((await sub()).changes.map(c => [c.ot, c.nt, c.why]), [[7.25, 8, "Chấm sót câu 2"], [8, 9, "Xem lại câu 1"]]);
  const my = (await hs.get(C + "my")).body, mj = my.assignments.find(x => x.id === a); assert.deepEqual([mj.total, !!mj.returned_at], [9, true]); assert.doesNotMatch(JSON.stringify([my, (await hs.get(C + "sub&assignment=" + a)).body]), /Chấm sót|changes/);
  await hs.post(C + "submit", { assignment: a, notebook: [["code", "2"]] }); assert.equal((await pk({ total: 5 })).status, 200); assert.match((await sub()).changes[2].why, /nộp lại/);
});

test("AI chấm: bài rất dài được cắt gọn cho vừa hạn mức và báo lại", () => {
  const { packNotebook, redact } = require("../api/_ai");
  const p = packNotebook(Array.from({ length: 40 }, (_, i) => ["code", "x = " + i + "\n" + "y = 1\n".repeat(300)]), null, [["md", "a"]], []); assert.ok(p.cut && p.text.length < 8600, String(p.text.length));
  assert.equal(packNotebook([["code", "x = 1"]], { list: ["err"] }, [], []).cut, false);
  assert.equal(redact('print("Họ tên: ", ten)', ["An"], true), 'print("Họ tên: ", ten)');   // không phá câu lệnh của bài
  assert.equal(redact("tran_thi-Bé làm", ["Trần Thị Bé"], true), "[HS] làm");
});
