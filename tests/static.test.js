// Kiểm tra không cần trình duyệt: cú pháp, trùng tên toàn cục, song ngữ, các danh sách bài phải khớp nhau, CSP.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const app = read("app.js");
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

test("bài mẫu: LESSONS, LESSONS_EN, BUILTIN_META và danh sách của trang Giáo viên khớp nhau", () => {
  const ids = [...app.matchAll(/\{ id:"(l\d+)"/g)].map(m => m[1]).sort();
  const en = [...app.matchAll(/"(l\d+)": \{"tag"/g)].map(m => m[1]).sort();
  const meta = [...new Set([.../BUILTIN_META\s*=\s*\{([\s\S]*?)\};/.exec(app)[1].matchAll(/\b(l\d+):/g)].map(m => m[1]))].sort();
  const adm = [...new Set([.../BUILTIN_LESSONS\s*=\s*([\s\S]*?);\n/.exec(read("admin.js") + read("teacher.js"))[1].matchAll(/\bl\d+\b/g)].map(m => m[0]))].sort();
  assert.ok(ids.length >= 17);
  assert.deepEqual(en, ids); assert.deepEqual(meta, ids); assert.deepEqual(adm, ids);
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
