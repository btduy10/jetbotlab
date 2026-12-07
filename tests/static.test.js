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
