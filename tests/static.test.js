// Kiểm tra không cần trình duyệt: cú pháp, trùng tên toàn cục, song ngữ, các danh sách bài phải khớp nhau, CSP.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const app = read("app.js") + read("lessons.js");
const scripts = html => [...read(html).matchAll(/<script src="\/([^"]+)"/g)].map(m => m[1]).filter(f => !f.startsWith("vendor/"));

for (const page of ["index.html", "admin.html"])
  test(page + ": các script chung phạm vi toàn cục không lỗi cú pháp, không trùng tên", () => { new vm.Script(scripts(page).map(read).join("\n;")); });

test("api: mọi tệp đúng cú pháp, không quá 12 function (Vercel Hobby)", () => {
  const files = fs.readdirSync(path.join(ROOT, "api"));
  for (const f of files) new vm.Script("(function(){" + read("api/" + f) + "\n})");
  assert.ok(files.filter(f => !f.startsWith("_")).length <= 12);
});

test("i18n: tiếng Việt và tiếng Anh cùng bộ khoá; mọi khoá đang dùng đều có", () => {
  const d = JSON.parse(/^const I18N = (\{.*\});?$/m.exec(app)[1]), vi = Object.keys(d.vi), en = Object.keys(d.en);
  assert.deepEqual(vi.filter(k => !(k in d.en)), []); assert.deepEqual(en.filter(k => !(k in d.vi)), []);
  const used = [...read("index.html").matchAll(/data-i18n(?:-\w+)?="(\w+)"/g), ...(app + read("student.js") + read("pfsim.js")).matchAll(/\bt\("(\w+)"\)/g)].map(m => m[1]);
  assert.deepEqual([...new Set(used)].filter(k => !(k in d.vi)), []);
});

test("bài mẫu: LESSONS, LESSONS_EN, BUILTIN_META trong lessons.js khớp nhau", () => {
  const L = vm.runInNewContext(read("lessons.js") + "\n;({ LESSONS, LESSONS_EN, BUILTIN_META })", {});
  const ids = Array.from(L.LESSONS, l => l.id).sort();
  assert.ok(ids.length >= 17);
  assert.deepEqual(Object.keys(L.LESSONS_EN).sort(), ids); assert.deepEqual(Object.keys(L.BUILTIN_META).sort(), ids);
});

test("HTML không có thuộc tính style= hay script nội tuyến (CSP chặn)", () => {
  for (const f of ["index.html", "admin.html", "privacy.html", "terms.html"]){
    assert.doesNotMatch(read(f), /\sstyle="/, f); assert.doesNotMatch(read(f), /<script(?![^>]*\ssrc=)/, f);
  }
});

test("CSS: mọi biến màu đang dùng đều được khai báo", () => {
  const css = read("app.css") + read("admin.css"), js = read("app.js");
  const used = new Set([...css.matchAll(/var\((--[\w-]+)/g)].map(m => m[1])), def = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
  for (const m of js.matchAll(/setProperty\("(--[\w-]+)"/g)) def.add(m[1]);
  assert.deepEqual([...used].filter(v => !def.has(v)), []);
});

test("khung màu ghi chú: > **Kiến thức:** / **Lưu ý:** / **Mẹo:** / **Cảnh báo:** / **Trên sa bàn ảo:**", () => {
  const src = /function calloutKind\(line\)\{[\s\S]*?\n\}/.exec(read("app.js"))[0];
  const kind = vm.runInNewContext(src + "\n;calloutKind");
  const cases = { "**Kiến thức:** hồi quy": "know", "**Lý thuyết** abc": "know", "💡 **Mẹo:** x": "tip", "**Lưu ý:** x": "note", "**Cảnh báo:** x": "warn",
    "**Trên sa bàn ảo:** x": "sim", "**In the simulator:** x": "sim", "**Nhấc xe** x": "", "Không có nhãn": "", "*nghiêng*": "" };
  for (const [line, k] of Object.entries(cases)) assert.equal(kind(line), k, line);
});

test("thứ tự bài: bài mới nhập gói đứng ngay sau bài giáo viên cuối cùng, không rơi xuống cuối danh sách", () => {
  const { orderLessons } = vm.runInNewContext(read("lessons.js") + "\n;({ orderLessons })", {});
  const ids = list => Array.from(list, x => x);
  const builtins = Array.from({ length: 17 }, (_, i) => "l" + i);
  const ord = ["c-tt-re-phai", "c-tt-uon-luon", "c-tt-duong-dua", ...builtins];
  // Thử thách 4 vừa nhập (chưa có trong thứ tự) → ngay sau Thử thách 3
  const got = ids(orderLessons(["c-tt-ugv", "c-tt-re-phai", "c-tt-uon-luon", "c-tt-duong-dua", ...builtins], k => k, ord));
  assert.deepEqual(got.slice(0, 5), ["c-tt-re-phai", "c-tt-uon-luon", "c-tt-duong-dua", "c-tt-ugv", "l0"]);
  // giáo viên đã đưa bài mẫu lên trước bài tự tạo → bài mới vẫn đi theo sau bài tự tạo cuối cùng
  assert.deepEqual(ids(orderLessons(["c-a", "c-new", "l1", "l0"], k => k, ["l1", "c-a", "l0"])), ["l1", "c-a", "c-new", "l0"]);
  // chưa có bài tự tạo nào trong thứ tự → bài mới lên đầu; bài mẫu chưa có trong thứ tự → cuối
  assert.deepEqual(ids(orderLessons(["l2", "c-x", "l0", "l1"], k => k, ["l1", "l0"])), ["c-x", "l1", "l0", "l2"]);
  // chưa sắp lần nào → giữ nguyên
  assert.deepEqual(ids(orderLessons(["c-x", "l0"], k => k, [])), ["c-x", "l0"]);
});

test("bài được giao cập nhật: chỉ chèn đoạn ô mới, ô học sinh sửa không bị nhân đôi", () => {
  const { mergeNewCells: m } = vm.runInNewContext(read("lessons.js") + "\n;({ mergeNewCells })", {});
  const A = ["md", "a"], B = ["code", "x = 1\ny = 2"], C = ["code", "c"], D = ["md", "d"], E = ["code", "e"], B2 = ["code", "x = 1\ny = 2\n# em sửa"];
  assert.equal(m([A, B, C], [A, B, C]), null);
  assert.equal(m([A, B2, C], [A, B, C]), null);                              // học sinh sửa ô: không thêm
  assert.equal(m([A, B, C], [A, B, ["code", "c2"]]), null);                 // giáo viên sửa 1 ô: giữ bản của học sinh
  const r = m([A, B2, C], [A, B, D, E, C]);                                  // ô sửa + 2 ô mới ngay sau nó
  assert.deepEqual(JSON.parse(JSON.stringify(r.cells)), [A, B2, D, E, C]);
  assert.equal(r.added, 2); assert.deepEqual(Array.from(r.from), [0, 1, -1, -1, 2]);
  const t = m([A, B], [A, B, D, E]); assert.equal(t.added, 2); assert.deepEqual(JSON.parse(JSON.stringify(t.cells)), [A, B, D, E]);   // phần mới ở cuối
  const u = m([A, B, ["md", "Tổng kết\n- ý 1"]], [A, B, D, E, ["md", "Tổng kết\n- ý 1\n- ý 2"]]);   // phần mới chèn trước ô tổng kết (đã sửa)
  assert.deepEqual(JSON.parse(JSON.stringify(u.cells)).map(c => c[1]), ["a", B[1], "d", "e", "Tổng kết\n- ý 1"]);
  assert.equal(m([A, B, ["code", "của em"]], [A, B, D]).added, 1);          // em thêm ô code, bài thêm ô ghi chú: khác loại → vẫn thêm
});

test("autoGrade: máy đề xuất theo tiêu chí sa bàn, tỉ lệ ô chạy được, từng câu; chưa chạy gì thì 0", () => {
  const { autoGrade: g } = vm.runInNewContext(read("lessons.js") + "\n;({ autoGrade })", {}), st = (ok, total, q = {}) => ({ ok, total, code: 3, q });
  const crit = { goal: "green", maxTime: null, maxCollisions: 0, stayInside: false, refTime: null, refDistance: null };
  assert.equal(g({ runs_count: 3, auto_stats: st(3, 3) }, null, "rating").rating, "T"); assert.equal(g({ runs_count: 3, auto_stats: st(1, 3) }, null, "rating").rating, "C");
  assert.equal(g({ runs_count: 0, auto_stats: st(0, 3) }, null, "score").total, 0); assert.equal(g({ runs_count: 0, auto_stats: null }, crit, "rating").rating, "C");
  assert.equal(g({ runs_count: 2, completed: true, auto_stats: st(5, 9) }, crit, "score").total, 10); assert.ok(g({ runs_count: 2, completed: false, auto_stats: st(9, 9) }, crit, "score").total < 8);
  assert.deepEqual([...g({ runs_count: 1, auto_stats: st(2, 4, { 1: [1, 1], 2: [1, 3] }) }, null, "questions", [4, 6]).scores.q], [4, 2]);
  assert.deepEqual([...g({ runs_count: 1, auto_stats: st(1, 2) }, null, "questions", [5, 5]).scores.q], [2.5, 2.5]);
});
