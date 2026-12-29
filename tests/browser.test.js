// Trang học trong trình duyệt thật (Chrome/Edge có sẵn trên máy; đặt PW_CHANNEL=msedge nếu không có Chrome).
const { test, before, after, beforeEach, afterEach } = require("node:test"), assert = require("node:assert/strict");
const { chromium } = require("playwright-core"), { start, client } = require("./server");
let S, B, ctx, page, problems;

async function open(viewport){
  ctx = await B.newContext({ viewport: viewport || { width: 1366, height: 768 } });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  page = await newPage();
}
const newPageIn = c => newPage(c);
async function newPage(c = ctx){
  const p = await c.newPage();
  p.on("pageerror", e => problems.push("pageerror: " + e.message));
  p.on("console", m => { if (/Content Security Policy|Refused to/.test(m.text())) problems.push("CSP: " + m.text()); });
  await p.goto(S.base + "/"); await p.waitForFunction(() => typeof K !== "undefined" && K.ready && window.PF && KHO.ns !== null, null, { timeout: 30000 });
  await p.evaluate(() => {
    window.wait = ms => new Promise(r => setTimeout(r, ms));
    window.until = async (f, ms = 40000) => { const t0 = Date.now(); while (!f()){ if (Date.now() - t0 > ms) throw new Error("quá hạn: " + f); await wait(20); } };
    // chạy các ô và đợi xong (không đợi camera.observe)
    window.runAll = async srcs => { loadCells(srcs.map(s => ["code", s]), "t.ipynb"); await runMore(CELLS); };
    window.runMore = async cells => { runCells(cells); await until(() => !K.running && cells.every(c => c.count), 60000); };
    window.outs = () => CELLS.map(c => c.out.textContent);
  });
  return p;
}
before(async () => {
  S = await start();
  B = await chromium.launch({ channel: process.env.PW_CHANNEL || "chrome", args: process.env.PW_GPU ? ["--use-angle=" + process.env.PW_GPU, "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });   // PW_GPU=d3d11: vẽ bằng card đồ hoạ, nhanh hơn nhiều
});
after(async () => { if (B) await B.close(); S.close(); });
beforeEach(async () => { problems = []; await open(); });
afterEach(async () => { await ctx.close(); assert.deepEqual(problems, []); });

const OBSERVE = body => `from jetbot import Robot, Camera\nimport numpy\nrobot = Robot()\ncamera = Camera()\ndef execute(change):\n${body}\ncamera.observe(execute, names='value')`;
const HEAVY = OBSERVE("    s = 0\n    for i in range(4000000):\n        s += i\n    robot.set_motors(0.3, 0.3)");   // dài hơn CB_YIELD (1 giây) để vẫn bấm Dừng được giữa chừng
const SLEEPY = "import time\n" + OBSERVE("    time.sleep(0.4)\n    robot.set_motors(0.3, 0.3)");
const DRIVE = OBSERVE("    robot.set_motors(0.3, 0.3)");
const cmd = () => page.evaluate(() => SIM.cmd.slice());

test("chạy ô, in kết quả, báo lỗi Python", async () => {
  const o = await page.evaluate(async () => { await runAll(["x = 2\nprint(x + 3)"]); const a = outs(); await runAll(["1/0"]); return [...a, ...outs()]; });
  assert.equal(o[0].trim(), "5"); assert.match(o[1], /ZeroDivisionError/);
});

test("import jetbot không lỗi khi Python tạm dừng giữa lúc nạp thư viện (Bài 11–13 không dùng torch)", async () => {
  // Skulpt chia nhỏ thời gian chạy; tạm dừng đúng lúc jetbot đang nạp _sim / _pf thì ô nhận module nạp dở → lỗi tp$getattr ở dòng import
  const o = await page.evaluate(async () => {
    const yl = Sk.yieldLimit; Sk.yieldLimit = 0;   // ép tạm dừng ở mọi chỗ có thể
    try { await runAll(["from jetbot import Robot, Camera, CollisionModel\nimport time\nrobot = Robot()\nprint('ok', type(robot).__name__)"]); return outs(); }
    finally { Sk.yieldLimit = yl; }
  });
  assert.match(o[0], /^ok Robot/, o[0]);
  assert.equal(await page.evaluate(() => PF.cache.has("jetbot")), true);   // nạp một lần, các ô sau lấy từ bộ nhớ đệm như Jupyter
});

test("Lái phím: robot chỉ chạy khi giữ phím; bật lên thì code đang lái phải dừng; bộ gõ tiếng Việt không làm kẹt phím", async () => {
  await page.evaluate(() => openLesson("l6")); const on = () => page.getAttribute("#tKey", "aria-pressed"), tap = (t, key, code, o) => page.evaluate(([t, key, code, o]) => dispatchEvent(new KeyboardEvent(t, { key, code, ...o })), [t, key, code, o || {}]);
  await page.click("#tKey"); await page.waitForTimeout(300); assert.deepEqual(await cmd(), [0, 0]);
  await page.keyboard.down("ArrowUp"); assert.deepEqual(await cmd(), [0.45, 0.45]); await page.keyboard.up("ArrowUp"); assert.deepEqual(await cmd(), [0, 0]);
  await tap("keydown", "w", "KeyW"); assert.deepEqual(await cmd(), [0.45, 0.45]); await tap("keyup", "Process", "KeyW"); assert.deepEqual(await cmd(), [0, 0], "bộ gõ đổi chữ lúc nhả");
  await tap("keydown", "s", "KeyS", { ctrlKey: true }); assert.deepEqual(await cmd(), [0, 0], "Ctrl+S không phải lệnh lái");
  await tap("keydown", "w", "KeyW"); await page.evaluate(() => dispatchEvent(new Event("blur"))); assert.deepEqual(await cmd(), [0, 0]);
  // code ra lệnh chạy: lái phím tự tắt. Bật lại: code (cả camera.observe) dừng hẳn, phím lái được, ảnh trực tiếp còn
  for (const src of ["from jetbot import Robot\nrobot = Robot()\nrobot.forward(0.3)", DRIVE]){
    if (await on() === "false") await page.click("#tKey");
    await page.evaluate(async s => { await runAll([s]); await until(() => SIM.cmd[0] !== 0); PF.cams.forEach(c => c.links.push({ wid: -1 })); }, src); assert.equal(await on(), "false");
    await page.click("#tKey"); await page.waitForTimeout(500); assert.deepEqual(await cmd(), [0, 0]); assert.equal(await page.evaluate(() => RUN.active), false); assert.equal(await on(), "true");
    await page.keyboard.down("ArrowLeft"); await page.waitForTimeout(300); assert.deepEqual(await cmd(), [-0.3, 0.3]); await page.keyboard.up("ArrowLeft"); assert.deepEqual(await cmd(), [0, 0]);
  }
  // Bài 10: ô code chỉ đọc cảm biến thì vẫn chạy trong lúc lái phím; lái tay không được tính là code đạt tiêu chí
  await page.evaluate(() => { loadCells([["code", "import time\nfor i in range(200):\n    time.sleep(0.05)"]], "t.ipynb"); runCells(CELLS); }); await page.waitForFunction(() => K.running);
  await page.keyboard.down("ArrowUp"); await page.waitForTimeout(200); assert.deepEqual(await cmd(), [0.45, 0.45]); assert.deepEqual(await page.evaluate(() => [K.running, RUNM.manual]), [true, true]); await page.keyboard.up("ArrowUp"); await page.evaluate(() => stopAll());
});

test("hàm chạy lâu (Skulpt tạm dừng giữa chừng) vẫn trả đúng giá trị cho biến: b = g(), cả sau time.sleep + camera.value", async () => {
  // Skulpt 1.2.0 gốc: hàm vừa chạy tiếp sau khi tạm dừng mà quá 25 ms thì tạm dừng thêm lần nữa, lúc chạy lại làm mất giá trị trả về → NameError
  const o = await page.evaluate(async () => {
    await runAll(["def g():\n    for k in range(300000):\n        pass\n    return 2\nb1 = g()\nprint('R', b1)",
      "import time\nfrom jetbot import Robot, Camera\nrobot = Robot()\ncamera = Camera.instance(width=224, height=224)\ndef look(s):\n    robot.left(0.25)\n    time.sleep(s)\n    robot.stop()\n    v = camera.value\n    return 0.3\nfor i in range(2):\n    if True:\n        p = look(0.3)\nprint('R', p)"]);
    return outs();
  });
  assert.match(o[0], /^R 2/, o[0]); assert.match(o[1], /^R 0\.3/, o[1]);
});
test("Bài 13: bị chặn thì nhìn trái, nhìn phải rồi quay về bên trống hơn (không chỉ quay trái)", async () => {
  const run = await page.evaluate(() => LESSONS.find(l => l.id === "l13").cells.filter(c => c[0] === "code")[1][1]);
  assert.match(run, /p_left = look\(robot\.left/); assert.match(run, /p_right = look\(robot\.right/);
  // mô hình giả: lần lượt trả về [đang chặn, nhìn trái, nhìn phải, rồi trống]
  const turn = seq => page.evaluate(async ([src, seq]) => {
    SIM.place({ x: 0, y: 0, th: 0 }); const th0 = SIM.th;
    await runAll([`from jetbot import Robot, Camera\nimport time\nrobot = Robot()\ncamera = Camera.instance(width=224, height=224)\nclass M:\n    def __init__(self, s):\n        self.s = s\n    def predict(self, v):\n        return self.s.pop(0) if self.s else 0.1\nmodel = M(${JSON.stringify(seq)})`, src.replace("range(1500)", "range(1)").replace("speed = 0.25", "speed = 0.25\nrobot.forward = lambda s: robot.stop()")]);
    return { d: SIM.th - th0, out: outs().join("|") };
  }, [run, seq]);
  const r = await turn([0.9, 0.1, 0.9]), l = await turn([0.9, 0.9, 0.1]);
  assert.ok(r.d > 0.2, "trái trống hơn → quay trái " + JSON.stringify(r));
  assert.ok(l.d < -0.2, "phải trống hơn → quay phải " + JSON.stringify(l));
});
test("danh sách Bài mẫu: thử thách của giáo viên đứng thành nhóm riêng ở đầu", async () => {
  const r = await page.evaluate(() => {
    applyRemote({ maps: [], lessons: [{ id: "tt-a", title: "Thử thách A", kind: "challenge", level: 5, cells: [["md", "# A"]] }, { id: "bai-b", title: "Bài B", kind: "lesson", level: 2, cells: [["md", "# B"]] }] });
    openDrawer("nb"); const el = document.querySelector("#drawer");
    return { heads: [...el.querySelectorAll("h4.lvl")].map(h => h.textContent), first: el.querySelector(".lesson b").textContent, n: [...el.querySelectorAll(".lesson b")].filter(b => b.textContent === "Thử thách A").length };
  });
  assert.equal(r.heads[0], "Thử thách"); assert.equal(r.first, "Thử thách A"); assert.equal(r.n, 1);   // chỉ hiện một lần, không lặp lại ở Cấp 5
  assert.ok(r.heads.includes("Cấp 2 · Cảm biến"));
});

test("máy không tạo được WebGL (tắt tăng tốc phần cứng, card đồ hoạ lỗi): Python, bài học vẫn chạy, báo rõ thiếu 3D", async () => {
  const B2 = await chromium.launch({ channel: process.env.PW_CHANNEL || "chrome", args: ["--disable-3d-apis", "--disable-gpu", "--disable-software-rasterizer"] });
  try {
    const c2 = await B2.newContext(); await c2.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); const p = await c2.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(S.base + "/?lesson=l2"); await p.waitForFunction(() => typeof K !== "undefined" && K.ready && CUR_LESSON && CUR_LESSON.id === "l2", null, { timeout: 30000 });
    assert.match(await p.textContent("#sceneLoading"), /WebGL/);
    const o = await p.evaluate(async () => { loadCells([["code", "from jetbot import Robot\nimport time\nrobot = Robot()\nrobot.forward(0.4)\ntime.sleep(1)\nrobot.stop()\nprint('xong')"]], "t.ipynb"); runCells(CELLS); const t0 = Date.now(); while ((K.running || !CELLS[0].count) && Date.now() - t0 < 30000) await new Promise(r => setTimeout(r, 50)); return [CELLS[0].out.textContent.trim(), +SIM.x.toFixed(2)]; });
    assert.equal(o[0], "xong"); assert.ok(o[1] > 0.1, "robot vẫn di chuyển trong mô phỏng: " + o[1]);
    assert.deepEqual(errs, []);
  } finally { await B2.close(); }
});

test("mọi bài mẫu mở được", async () => {
  const bad = await page.evaluate(() => LESSONS.filter(l => !openLesson(l.id) || CELLS.length !== l.cells.length).map(l => l.id));
  assert.deepEqual(bad, []);
});

test("nút Chạy (duy nhất) chạy từng ô, đi qua cả ô ghi chú, bắt đầu từ ô đang chọn", async () => {
  assert.equal(await page.$("#bRun"), null);   // không còn nút Chạy tất cả
  assert.equal((await page.textContent("#bStep")).trim(), "Chạy");
  const r = await page.evaluate(async () => {
    loadCells([["md", "# a"], ["code", "print('b')"], ["md", "c"], ["code", "print('d')"]], "t.ipynb");
    const at = [CELLS.indexOf(STEP_NEXT)], step = async () => { document.querySelector("#bStep").click(); await until(() => !K.running); at.push(CELLS.indexOf(STEP_NEXT)); };
    await step(); await step(); await step();
    CELLS[1].el.querySelector("pre").dispatchEvent(new MouseEvent("mousedown", { bubbles: true })); at.push(CELLS.indexOf(STEP_NEXT));
    return { at, out: outs() };
  });
  assert.deepEqual(r.at, [0, 1, 2, 3, 1]); assert.equal(r.out[1].trim(), "b");
});

test("máy chậm (Skulpt tạm dừng giữa chừng): hàm camera gọi torch không báo lỗi biến chưa gán", { timeout: 120000 }, async () => {
  // lỗi cũ: tạm dừng rơi vào giữa hàm thư viện (softmax, __call__…) thì chạy tiếp mất biến cục bộ: "local variable 'x' referenced before assignment"
  const r = await page.evaluate(async () => {
    await runAll(["import torch, torchvision\nimport torch.nn.functional as F\nimport torchvision.transforms as transforms\nimport PIL.Image\nfrom jetbot import Robot, Camera\nrobot = Robot()\ncamera = Camera()\n" +
      "m = torchvision.models.resnet18(pretrained=False)\nm.fc = torch.nn.Linear(512, 2)\nmean = torch.Tensor([0.485, 0.456, 0.406]).cuda().half()\nstd = torch.Tensor([0.229, 0.224, 0.225]).cuda().half()\n" +
      "n = [0]\ndef preprocess(image):\n    image = PIL.Image.fromarray(image)\n    image = transforms.functional.to_tensor(image).half()\n    image.sub_(mean[:, None, None]).div_(std[:, None, None])\n    return image[None, ...]\n" +
      "def execute(change):\n    p = float(F.softmax(m(preprocess(change['new'])), dim=1).flatten()[0])\n    n[0] += 1\n    robot.set_motors(0.1, 0.1)\ncamera.observe(execute, names='value')"]);
    const yl = Sk.yieldLimit; Sk.yieldLimit = 0;   // ép tạm dừng ở mọi chỗ có thể, như máy rất chậm
    try { await wait(4000); } finally { Sk.yieldLimit = yl; }
    const out = outs()[0]; document.querySelector("#bStop").click(); await wait(300);
    return { out, frames: Sk.ffi.remapToJs(Sk.sysmodules.mp$subscript(new Sk.builtin.str("__main__")).$d.n)[0] };
  });
  assert.doesNotMatch(r.out, /Error/, r.out); assert.ok(r.frames >= 3, "hàm camera phải chạy nhiều khung hình: " + r.frames);
});

/* ---------- phiên chạy: Dừng và chấm lượt chạy ---------- */
for (const [name, src] of [["vòng lặp dài", HEAVY], ["time.sleep", SLEEPY]])
  test(`Dừng: hàm điều khiển camera đang dở (${name}) không được ra lệnh động cơ nữa`, async () => {
    const r = await page.evaluate(async src => {
      await runAll([src]); await until(() => !PF.tickBusy); clearInterval(PF.timer); PF.timer = 0; SIM.setMotors(0, 0);   // tự gõ nhịp camera để dừng đúng lúc
      let done = false; const p = PF._tick().finally(() => { done = true; }); await wait(5);
      const mid = PF.tickBusy && !done; document.querySelector("#bStop").click(); await p; await wait(600);
      return { mid, cmd: SIM.cmd.join(), obs: PF.watching() };
    }, src);
    assert.equal(r.mid, true, "phải bấm Dừng lúc hàm đang dở"); assert.equal(r.cmd, "0,0"); assert.equal(r.obs, false);
  });

test("Dừng: ô đang time.sleep không được chạy tiếp lệnh động cơ phía sau", async () => {
  const r = await page.evaluate(async () => {
    loadCells([["code", "import time\nfrom jetbot import Robot\nrobot = Robot()\ntime.sleep(30)\nrobot.set_motors(0.4, 0.4)\nprint('tiep')"], ["code", "print('o sau')"]], "t.ipynb");
    runCells(CELLS); await until(() => SIM.sleepers.length > 0); document.querySelector("#bStop").click(); await until(() => !K.running); await wait(200);
    return { cmd: SIM.cmd.join(), out: outs(), run: K.running, stopDisabled: document.querySelector("#bStop").disabled };
  });
  assert.equal(r.cmd, "0,0"); assert.doesNotMatch(r.out[0], /tiep/); assert.equal(r.out[1], ""); assert.equal(r.run, false); assert.equal(r.stopDisabled, true);
});

test("Dừng: try/except trong code học sinh không nuốt được lệnh dừng", async () => {
  const r = await page.evaluate(async () => {
    loadCells([["code", "import time\nfrom jetbot import Robot\nrobot = Robot()\nwhile True:\n    try:\n        robot.set_motors(0.4, 0.4)\n        time.sleep(0.05)\n    except:\n        pass"]], "t.ipynb");
    runCells(CELLS); await until(() => SIM.cmd[0] > 0); document.querySelector("#bStop").click(); await until(() => !K.running, 5000); await wait(300); return SIM.cmd.join();
  });
  assert.equal(r, "0,0");
});

test("sau khi Dừng vẫn chạy lại được, và ảnh bấm gán nhãn vẫn hoạt động", async () => {
  const r = await page.evaluate(async src => {
    await runAll([src]); await until(() => SIM.cmd[0] > 0); document.querySelector("#bStop").click(); await wait(300);
    await runMore([CELLS[0]]); await until(() => SIM.cmd[0] > 0); const again = SIM.cmd.join(); document.querySelector("#bStop").click(); await wait(200);
    openLesson("l14"); await runMore(CELLS.filter(c => c.type === "code").slice(0, 2)); document.querySelector("#bStop").click(); await wait(200);
    await until(() => document.querySelector(".pfw-img.click canvas") || CELLS.some(c => c.out.querySelector(".err")));
    const cv = document.querySelector(".pfw-img.click canvas"); if (!cv) return { again, files: -1, why: outs().join(" | ").slice(0, 300) };
    const b = cv.getBoundingClientRect();
    cv.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: b.left + 60, clientY: b.top + 90 })); await wait(800);
    return { again, files: PF._api.vfs_glob("dataset_xy/*.jpg").length };
  }, DRIVE);
  assert.equal(r.again, "0.3,0.3"); assert.equal(r.files, 1, r.why);
});

test("bài mẫu 1–9: chạy hết không lỗi Python", { timeout: 300000 }, async () => {
  const bad = await page.evaluate(async () => {
    const bad = [], sp = document.querySelector("#speedSel"); sp.value = [...sp.options].at(-1).value; sp.dispatchEvent(new Event("change"));
    for (const id of ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8", "l9"]){
      openLesson(id); runCells(CELLS); await until(() => K.running); try { await until(() => !K.running, 25000); } catch (e){ stopAll(); await until(() => !K.running); }
      for (const c of CELLS) if (c.out.querySelector(".err")) bad.push(id + ": " + c.out.textContent.slice(0, 120));
    }
    return bad;
  });
  assert.deepEqual(bad.filter(x => !/Đã dừng|dừng/i.test(x)), []);
});

test("lượt chạy theo camera: kết thúc khi dừng điều khiển, đo đủ quãng đường", async () => {
  const r = await page.evaluate(async src => {
    const ev = []; document.addEventListener("jbl:run", e => ev.push(e.detail.metrics));
    setMap("track"); await runAll([src]); const during = ev.length; await until(() => SIM.x > 0.15, 20000); document.querySelector("#bStop").click(); await wait(300);
    return { during, ev };
  }, DRIVE);
  assert.equal(r.during, 0); assert.equal(r.ev.length, 1); assert.ok(r.ev[0].dist > 0.1, JSON.stringify(r.ev)); assert.ok(r.ev[0].time > 0); assert.equal(r.ev[0].stopped, true);
});

test("lượt chạy theo camera: ô camera.unobserve cũng kết thúc lượt chạy, không tính là bị dừng", async () => {
  const r = await page.evaluate(async src => {
    const ev = []; document.addEventListener("jbl:run", e => ev.push(e.detail.metrics));
    loadCells([["code", src], ["code", "camera.unobserve(execute, names='value')\nrobot.stop()"]], "t.ipynb"); setMap("track");
    await runMore([CELLS[0]]); await until(() => SIM.x > 0.1, 20000); await runMore([CELLS[1]]); await wait(300); return { ev, cmd: SIM.cmd.join() };
  }, DRIVE);
  assert.equal(r.ev.length, 1); assert.ok(r.ev[0].dist > 0.05); assert.equal(r.ev[0].stopped, false); assert.equal(r.cmd, "0,0");
});

test("lượt chạy thường: một lượt, đo quãng đường như trước", async () => {
  const ev = await page.evaluate(async () => {
    const ev = []; document.addEventListener("jbl:run", e => ev.push(e.detail.metrics)); setMap("track");
    await runAll(["import time\nfrom jetbot import Robot\nrobot = Robot()\nrobot.forward(0.4)\ntime.sleep(1)\nrobot.stop()"]); return ev;
  });
  assert.equal(ev.length, 1); assert.ok(ev[0].dist > 0.1 && ev[0].time >= 1); assert.equal(ev[0].err, false);
});

test("đổi bài hoặc Về xuất phát khi robot đang chạy theo camera thì robot dừng", async () => {
  const r = await page.evaluate(async src => {
    await runAll([src]); await until(() => SIM.cmd[0] > 0); openLesson("l1"); await wait(400); const a = SIM.cmd.join();
    await runAll([src]); await until(() => SIM.cmd[0] > 0); document.querySelector("#bHome").click(); await wait(400); return [a, SIM.cmd.join()];
  }, DRIVE);
  assert.deepEqual(r, ["0,0", "0,0"]);
});

test("nút Dừng sáng khi robot chạy theo camera, tắt sau khi dừng", async () => {
  const r = await page.evaluate(async src => {
    const b = document.querySelector("#bStop"), st = () => [b.disabled, b.classList.contains("live")].join();
    await runAll([src]); await until(() => SIM.cmd[0] > 0); await wait(100); const on = st(); b.click(); await wait(200); return [on, st()];
  }, DRIVE);
  assert.deepEqual(r, ["false,true", "true,false"]);
});

/* ---------- đi theo đường dẫn: chụp → huấn luyện → chạy ---------- */
test("bài 14 → 15 → 16: notebook gốc chạy hết, mô hình được lưu, robot chạy rồi dừng", { timeout: 240000 }, async () => {
  const r = await page.evaluate(async () => {
    openLesson("l14"); await runMore(CELLS.filter(c => c.type === "code").slice(0, -1));
    PF._api.vfs_makedirs("dataset_xy", true);
    for (let i = 0; i < 24; i++){ SIM.x = -0.4 + i*0.03; SIM.y = -0.798 + (i%5 - 2)*0.03; SIM.th = 0; const x = 112 + (i%5 - 2)*30; PF._api.vfs_write_frame(`dataset_xy/xy_${String(x).padStart(3, "0")}_112_t${i}.jpg`, aiCapture()); }
    stopAll(); openLesson("l15"); const e15 = []; runCells(CELLS); await until(() => !K.running && CELLS.filter(c => c.type === "code").every(c => c.count), 200000);
    for (const c of CELLS) if (c.out.querySelector(".err")) e15.push(c.out.textContent);
    openLesson("l16"); homeRobot(); const cs = CELLS.filter(c => c.type === "code"); runCells(cs.slice(0, cs.findIndex(c => /\.observe\(/.test(c.src)) + 1)); await wait(300); await until(() => !K.running, 60000);
    const code = CELLS.filter(c => c.type === "code"), e16 = code.filter(c => c.out.querySelector(".err")).map(c => c.out.textContent);
    const sl = code[3].out.querySelector("input[type=range]"); sl.value = 0.1; sl.dispatchEvent(new Event("input", { bubbles: true }));
    const x0 = SIM.x, y0 = SIM.y; await until(() => Math.hypot(SIM.x - x0, SIM.y - y0) > 0.03, 20000); document.querySelector("#bStop").click(); await wait(600);
    return { e15, e16, pth: PF._api.vfs_glob("*.pth"), cmd: SIM.cmd.join() };
  });
  assert.deepEqual(r.e15, []); assert.deepEqual(r.e16, []); assert.equal(r.pth.length, 2); assert.equal(r.cmd, "0,0");
});

test("bài học kèm sẵn mô hình: open('x.pth', 'w') ghi nội dung tệp .pth tải về từ JetBot Lab → torch.load dùng được", { timeout: 120000 }, async () => {
  const r = await page.evaluate(async () => {
    await runAll(["import torch, torchvision\nm = torchvision.models.resnet18(pretrained=False)\nm.fc = torch.nn.Linear(512, 2)\ntorch.save(m.state_dict(), 'goc.pth')"]);
    const f = KHO.get("f:goc.pth"), js = JSON.stringify({ format: "jetbotlab-model", v: 1, arch: f.m.arch, out: f.m.out, H: f.m.H, data: f.d });
    await runAll([`import torch, torchvision\nwith open('co_san.pth', 'w') as f:\n    f.write(${JSON.stringify(js)})\nm = torchvision.models.resnet18(pretrained=False)\nm.fc = torch.nn.Linear(512, 2)\nm.load_state_dict(torch.load('co_san.pth'))\nprint('ok')`]);
    const g = KHO.get("f:co_san.pth");
    return { out: outs()[0].trim(), kind: g && g.m.k, same: g && g.d === f.d };
  });
  assert.equal(r.out, "ok"); assert.equal(r.kind, "model"); assert.equal(r.same, true);
});

test("tránh vật cản kiểu NVIDIA: nút add free/blocked lưu ảnh, ImageFolder + cross_entropy huấn luyện, softmax ra xác suất", { timeout: 240000 }, async () => {
  const r = await page.evaluate(async () => {
    const collect = `import ipywidgets.widgets as widgets
from IPython.display import display
from jetbot import Camera, bgr8_to_jpeg
import traitlets
import os
from uuid import uuid1

blocked_dir = 'dataset/blocked'
free_dir = 'dataset/free'
try:
    os.makedirs(free_dir)
    os.makedirs(blocked_dir)
except FileExistsError:
    print('Directories not created because they already exist')

camera = Camera.instance(width=224, height=224)
image = widgets.Image(format='jpeg', width=224, height=224)
camera_link = traitlets.dlink((camera, 'value'), (image, 'value'), transform=bgr8_to_jpeg)

def save_snapshot(directory):
    image_path = os.path.join(directory, str(uuid1()) + '.jpg')
    with open(image_path, 'wb') as f:
        f.write(image.value)

def save_free():
    save_snapshot(free_dir)
    free_count.value = len(os.listdir(free_dir))

def save_blocked():
    save_snapshot(blocked_dir)
    blocked_count.value = len(os.listdir(blocked_dir))

button_layout = widgets.Layout(width='128px', height='64px')
free_button = widgets.Button(description='add free', button_style='success', layout=button_layout)
blocked_button = widgets.Button(description='add blocked', button_style='danger', layout=button_layout)
free_count = widgets.IntText(layout=button_layout, value=len(os.listdir(free_dir)))
blocked_count = widgets.IntText(layout=button_layout, value=len(os.listdir(blocked_dir)))
free_button.on_click(lambda x: save_free())
blocked_button.on_click(lambda x: save_blocked())
display(image)
display(widgets.HBox([free_count, free_button]))
display(widgets.HBox([blocked_count, blocked_button]))`;
    setMap("arena"); homeRobot(); loadCells([["code", collect]], "c.ipynb"); await runMore(CELLS);
    const btn = t => [...CELLS[0].out.querySelectorAll(".pfw-btn")].find(b => b.textContent === t);
    for (let i = 0; i < 6; i++){ SIM.x = -0.7 + i*0.05; btn("add free").click(); await until(() => !RUN.busy); await wait(120); }
    for (let i = 0; i < 6; i++){ SIM.x = 0.5 + i*0.02; btn("add blocked").click(); await until(() => !RUN.busy); await wait(120); }
    await wait(400);
    const counts = [PF._api.vfs_glob("dataset/free/*.jpg").length, PF._api.vfs_glob("dataset/blocked/*.jpg").length];
    const train = `import torch
import torch.optim as optim
import torch.nn.functional as F
import torchvision
import torchvision.datasets as datasets
import torchvision.models as models
import torchvision.transforms as transforms
from torch2trt import torch2trt

dataset = datasets.ImageFolder('dataset', transforms.Compose([
    transforms.ColorJitter(0.1, 0.1, 0.1, 0.1),
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
]))
print(dataset.classes, len(dataset))
train_dataset, test_dataset = torch.utils.data.random_split(dataset, [len(dataset) - 4, 4])
train_loader = torch.utils.data.DataLoader(train_dataset, batch_size=4, shuffle=True, num_workers=0)
test_loader = torch.utils.data.DataLoader(test_dataset, batch_size=4, shuffle=True, num_workers=0)
model = models.resnet18(pretrained=True)
model.fc = torch.nn.Linear(512, 2)
device = torch.device('cuda')
model = model.to(device)
optimizer = optim.SGD(model.parameters(), lr=0.001, momentum=0.9)
losses = []
for epoch in range(4):
    total = 0.0
    for images, labels in iter(train_loader):
        optimizer.zero_grad()
        outputs = model(images)
        loss = F.cross_entropy(outputs, labels)
        loss.backward()
        optimizer.step()
        total += float(loss)
    losses.append(total)
    test_error_count = 0.0
    for images, labels in iter(test_loader):
        outputs = model(images)
        test_error_count += float(torch.sum(torch.abs(labels - outputs.argmax(1))))
    test_accuracy = 1.0 - float(test_error_count) / float(len(test_dataset))
print('LOSS', losses[0] > losses[-1], 'ACC', 0.0 <= test_accuracy <= 1.0)
torch.save(model.state_dict(), 'collision_model_unoptimized.pth')
data = torch.zeros((1, 3, 224, 224)).cuda().half()
model_trt = torch2trt(model.cuda().eval().half(), [data], fp16_mode=True)
torch.save(model_trt.state_dict(), 'collision_model_optimized.pth')
from torch2trt import TRTModule
m2 = TRTModule()
m2.load_state_dict(torch.load('collision_model_optimized.pth'))
img = dataset[0][0][None, ...]
p = F.softmax(m2(img), dim=1).flatten()
print('PROB', round(float(p[0]) + float(p[1]), 3), 0.0 <= float(p[0]) <= 1.0)
import cv2
print('CVT', cv2.cvtColor(camera.value, cv2.COLOR_BGR2RGB)._bgr, camera.value._bgr)`;
    loadCells([["code", train]], "t.ipynb"); await runMore(CELLS);
    return { counts, out: CELLS[0].out.textContent, err: !!CELLS[0].out.querySelector(".err") };
  });
  assert.deepEqual(r.counts, [6, 6]);
  assert.equal(r.err, false, r.out);
  assert.match(r.out, /\['blocked', 'free'\] 12/); assert.match(r.out, /LOSS True ACC True/); assert.match(r.out, /PROB 1\.0 True/); assert.match(r.out, /CVT False True/);
});

/* ---------- giao diện ---------- */
test("thanh trượt notebook kéo mượt: bước nhỏ, Python đọc đúng giá trị lẻ", async () => {
  const r = await page.evaluate(async () => {
    loadCells([["code", "import ipywidgets\nfrom IPython.display import display\ns = ipywidgets.FloatSlider(min=0.0, max=0.2, step=0.05, description='speed gain')\nb = ipywidgets.FloatSlider(min=-0.4, max=0.4, step=0.10, value=0.0, description='steering bias')\ndisplay(ipywidgets.VBox([s, b]))"], ["code", "print(round(s.value, 3), round(b.value, 3))"]], "t.ipynb");
    await runMore([CELLS[0]]);
    const [si, bi] = CELLS[0].out.querySelectorAll("input[type=range]");
    si.value = 0.137; si.dispatchEvent(new Event("input", { bubbles: true })); bi.value = -0.123; bi.dispatchEvent(new Event("input", { bubbles: true }));
    await runMore([CELLS[1]]);
    return { steps: [si.step, bi.step], readout: CELLS[0].out.querySelector(".readout").textContent, out: CELLS[1].out.textContent.trim() };
  });
  assert.deepEqual(r.steps, ["0.001", "0.004"]); assert.equal(r.readout, "0.137"); assert.equal(r.out, "0.137 -0.124");
});
test("bảng tiêu chí thu gọn được; khung Camera CSI thu nhỏ, mở lại, kéo phóng to; nhớ sau khi tải lại", async () => {
  await page.evaluate(() => { openLesson("l7"); }); await page.waitForSelector("#critBox:not([hidden]) .crit-x");
  await page.click("#critBox .crit-x"); await page.waitForSelector("#critBox.mini .crit-open");
  // khung camera: kéo góc phóng to
  await page.waitForSelector("#pipFrame:not([hidden]) .pip-rs");
  const w0 = await page.evaluate(() => document.querySelector("#pipFrame").getBoundingClientRect().width);
  const h = await page.locator("#pipFrame .pip-rs").boundingBox();
  await page.mouse.move(h.x + h.width/2, h.y + h.height/2); await page.mouse.down();
  await page.mouse.move(h.x + 120, h.y - 60, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300);
  const w1 = await page.evaluate(() => document.querySelector("#pipFrame").getBoundingClientRect().width);
  assert.ok(w1 > w0 + 60, `${w0} → ${w1}`);
  // thu nhỏ: chỉ còn nhãn; nhãn bấm được để mở lại
  await page.click("#pipFrame .pip-btn"); await page.waitForSelector("#pipLabel.min:not([hidden])"); await page.waitForSelector("#pipFrame[hidden]", { state: "attached" });
  // tải lại: vẫn nhớ thu gọn / thu nhỏ / cỡ đã kéo
  await page.reload(); await page.waitForFunction(() => typeof K !== "undefined" && K.ready, null, { timeout: 30000 });
  await page.evaluate(() => { openLesson("l7"); }); await page.waitForSelector("#critBox.mini .crit-open"); await page.waitForSelector("#pipLabel.min:not([hidden])");
  await page.click("#pipLabel"); await page.waitForSelector("#pipFrame:not([hidden])");
  const w2 = await page.evaluate(() => document.querySelector("#pipFrame").getBoundingClientRect().width);
  assert.ok(Math.abs(w2 - w1) < 4, `${w1} vs ${w2}`);
  await page.click("#critBox .crit-open"); await page.waitForSelector("#critBox:not(.mini) .crit-x");
  // bấm đúp góc kéo: về cỡ mặc định
  await page.dblclick("#pipFrame .pip-rs"); await page.waitForTimeout(300);
  assert.ok(Math.abs(await page.evaluate(() => document.querySelector("#pipFrame").getBoundingClientRect().width) - w0) < 4);
});
for (const [w, h] of [[375, 812], [768, 1024], [1180, 760], [1440, 860]])
  test(`không tràn ngang ở ${w}px`, async () => {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(200);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0);
  });

/* ---------- kho lưu trữ: tách theo tài khoản, an toàn hai tab, báo đúng khi không lưu được ---------- */
const login = (p, email) => p.evaluate(async e => { await fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: e, name: e, role: "student" }) }); await loadMe(); }, email);
const logout = p => p.evaluate(async () => { document.querySelector("#bSignOut").click(); await until(() => KHO.ns === "guest"); await wait(150); });
const write = (p, src) => p.evaluate(async src => { loadCells([["code", "x"]], "t.ipynb"); const c = CELLS[0]; c.ta.value = src; c.ta.dispatchEvent(new Event("input", { bubbles: true })); await wait(450); await KHO.flush(); }, src);
const src = p => p.evaluate(() => CELLS[0].src);
const txt = p => p.evaluate(() => PF._api.vfs_glob("*.txt").sort());

test("hai tab cùng ghi tệp không làm mất tệp của nhau, và thấy tệp của nhau ngay", async () => {
  const b = await newPage();
  await page.evaluate(() => PF._api.vfs_write_text("a.txt", "A")); await b.evaluate(() => PF._api.vfs_write_text("b.txt", "B")); await page.evaluate(() => PF._api.vfs_write_text("c.txt", "C"));
  await page.waitForTimeout(300);
  for (const p of [page, b]) assert.deepEqual(await txt(p), ["a.txt", "b.txt", "c.txt"]);
  await b.evaluate(() => PF._api.vfs_remove("a.txt", false)); await page.waitForTimeout(300);
  assert.deepEqual(await txt(page), ["b.txt", "c.txt"]);
  assert.deepEqual(await txt(await newPage()), ["b.txt", "c.txt"]);
});

test("trình duyệt không ghi được: báo rõ là bài chưa được lưu", async () => {
  const msg = await page.evaluate(async () => {
    IDBObjectStore.prototype.put = () => { throw new DOMException("full", "QuotaExceededError"); };
    const c = CELLS.find(c => c.type === "code") || CELLS[0]; c.ta.value += " moi"; c.ta.dispatchEvent(new Event("input", { bubbles: true })); await wait(700); return document.querySelector("#toast").textContent;
  });
  assert.match(msg, /CHƯA được lưu/); assert.doesNotMatch(msg, /Ảnh/);
});

test("ổ đĩa ảo đầy: Python báo lỗi rõ, dữ liệu cũ còn nguyên", async () => {
  const r = await page.evaluate(async () => {
    PF._api.vfs_write_text("a.txt", "A"); let err = ""; try { PF._api.vfs_write_text("to.txt", "x".repeat(KHO.cap)); } catch (e){ err = e.message; } return { err, l: PF._api.vfs_glob("*.txt"), u: KHO.usage };
  });
  assert.match(r.err, /đã đầy/); assert.deepEqual(r.l, ["a.txt"]); assert.ok(r.u < 1e6);
});

test("máy dùng chung: đăng xuất thì hết thấy bài, tệp, biến Python; đăng nhập lại thì có lại; bạn khác không thấy", async () => {
  await login(page, "a@test.local"); await write(page, "# BAI CUA A");
  await page.evaluate(async () => { PF._api.vfs_write_text("A.txt", "A"); await runMore([CELLS[0]]); const c = insertAfter(CELLS[0], makeCell("code", "bi_mat = 1")); await runMore([c]); await wait(400); });
  await logout(page);
  assert.doesNotMatch(await src(page), /BAI CUA A/); assert.deepEqual(await txt(page), []);
  assert.match(await page.evaluate(async () => { await runAll(["print(bi_mat)"]); return outs()[0]; }), /NameError/);
  await login(page, "b@test.local"); assert.doesNotMatch(await page.evaluate(() => CELLS.map(c => c.src).join("\n")), /BAI CUA A/); assert.deepEqual(await txt(page), []);
  await logout(page); await login(page, "a@test.local");
  assert.equal(await src(page), "# BAI CUA A"); assert.deepEqual(await txt(page), ["A.txt"]);
  await page.reload(); await page.waitForFunction(() => typeof KHO !== "undefined" && KHO.ns && KHO.ns !== "guest"); assert.equal(await src(page), "# BAI CUA A");
});

test("đăng xuất ở một tab thì tab kia cũng thôi hiện bài", async () => {
  await login(page, "a2@test.local"); await write(page, "# BAI CUA A2"); const b = await newPage(); assert.equal(await src(b), "# BAI CUA A2");
  await logout(page); await b.waitForFunction(() => KHO.ns === "guest"); await b.waitForTimeout(150); assert.doesNotMatch(await src(b), /A2/);
});

test("gõ xong tải lại trang ngay vẫn còn bài", async () => {
  await page.evaluate(() => { loadCells([["code", "x"]], "t.ipynb"); const c = CELLS[0]; c.ta.value = "# vua go"; c.ta.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.reload(); await page.waitForFunction(() => typeof KHO !== "undefined" && KHO.ns !== null); assert.equal(await src(page), "# vua go");
});

test("gõ xong đóng trang ngay: bài vào đúng kho của người đang đăng nhập, không lộ cho khách", async () => {
  await login(page, "g@test.local");
  await page.evaluate(() => { loadCells([["code", "x"]], "t.ipynb"); const c = CELLS[0]; c.ta.value = "# cua G"; c.ta.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.reload(); await page.waitForFunction(() => typeof KHO !== "undefined" && KHO.ns && KHO.ns !== "guest"); assert.equal(await src(page), "# cua G");
  assert.equal(await page.evaluate(() => localStorage.getItem("jetbotlab.tail")), null);
});

test("đang làm bài được giao mà đăng xuất ngay: bài vẫn được gửi lên máy chủ, máy không còn bài", async () => {
  const gv = client(S.base), C = "/api/class?a="; await gv.login("gvx@test.local", "teacher");
  const cid = (await gv.post(C + "classes", { name: "X" })).body.id, code = (await gv.get(C + "classes")).body.classes.find(c => c.id === cid).join_code;
  const aid = (await gv.post(C + "assignments", { class: cid, lesson: "l2", title: "T", week: "1", period: "1", due_at: "2099-01-01T00:00:00Z" })).body.id;
  await login(page, "hsx@test.local"); await page.evaluate(c => joinClass(c), code); await page.waitForTimeout(500);
  await page.evaluate(id => openAssignment(id), aid); await page.waitForFunction(() => AS.cur);
  await page.evaluate(() => { const c = CELLS.find(c => c.type === "code"); c.ta.value += "\n# SUA CUOI"; c.ta.dispatchEvent(new Event("input", { bubbles: true })); });
  await logout(page);
  const sid = (await gv.get(C + "progress&class=" + cid)).body.subs[0].id, r = await gv.get(C + "review&submission=" + sid);
  assert.match(JSON.stringify(r.body.submission.notebook), /SUA CUOI/);
  assert.equal(await page.evaluate(() => AS.cur), null); assert.doesNotMatch(await page.evaluate(() => CELLS.map(c => c.src).join()), /SUA CUOI/);
});

test("giáo viên cập nhật bài sau khi học sinh đã làm: nút thêm ô mới chèn đúng chỗ, giữ code học sinh", async () => {
  const gv = client(S.base), C = "/api/class?a="; await gv.login("gvu@test.local", "teacher");
  const cid = (await gv.post(C + "classes", { name: "U" })).body.id, code = (await gv.get(C + "classes")).body.classes.find(c => c.id === cid).join_code;
  const aid = (await gv.post(C + "assignments", { class: cid, lesson: "l11", title: "T", week: "1", period: "1", due_at: "2099-01-01T00:00:00Z" })).body.id;
  await login(page, "hsu@test.local"); await page.evaluate(c => joinClass(c), code); await page.waitForTimeout(500);
  await page.evaluate(id => openAssignment(id), aid); await page.waitForFunction(() => AS.cur);
  const n0 = await page.evaluate(() => CELLS.length); assert.equal(await page.isVisible("#asUpd"), false);
  // bài làm "cũ": thiếu 2 ô liền nhau (giống bài trước khi giáo viên thêm phần mới), ô code đầu đã sửa
  await page.evaluate(async () => {
    const nb = nbNow(); nb.splice(3, 2); const i = nb.findIndex(c => c[0] === "code"); nb[i] = ["code", nb[i][1] + "\n# CUA HS"];
    loadCells(nb); await saveAssignment(false); leaveAssignment();
  });
  await page.evaluate(id => openAssignment(id), aid); await page.waitForFunction(() => AS.cur);
  assert.equal(await page.evaluate(() => CELLS.length), n0 - 2);
  assert.match(await page.textContent("#asUpd"), /2/);
  await page.evaluate(() => document.querySelector("#asUpd").click());
  assert.equal(await page.evaluate(() => CELLS.length), n0); assert.equal(await page.isVisible("#asUpd"), false);
  assert.match(await page.evaluate(() => CELLS.map(c => c.src).join()), /CUA HS/);
  assert.ok(await page.evaluate(() => !!CUR_LESSON && CUR_LESSON.id === "l11"));
  await page.evaluate(() => flushAssignment());
  const sid = (await gv.get(C + "progress&class=" + cid)).body.subs[0].id, r = await gv.get(C + "review&submission=" + sid);
  assert.equal(r.body.submission.notebook.length, n0);
  await page.evaluate(() => leaveAssignment());
});

/* ---------- học sinh vào lớp bằng mã ---------- */
// Hộp thoại phủ lên sa bàn 3D làm Chrome vẽ-bằng-phần-mềm (máy thử) không nhận chuột giả lập → bấm / gõ bằng JavaScript.
const jsClick = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
const jsFill = (p, sel, v) => p.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, [sel, v]);
const submitJoin = p => p.evaluate(() => document.querySelector("#joinDlgForm").requestSubmit());
async function newClass(){
  const gv = client(S.base), C = "/api/class?a="; await gv.login("gvj" + Math.random().toString(36).slice(2, 7) + "@test.local", "teacher");
  const cid = (await gv.post(C + "classes", { name: "Lop Ma" })).body.id; return (await gv.get(C + "classes")).body.classes.find(c => c.id === cid).join_code;
}
test("chưa đăng nhập: nút Vào lớp luôn thấy; nhập mã đúng thì đi đăng nhập Google rồi quay về vào lớp", async () => {
  assert.equal(await page.isVisible("#bJoin"), true);
  await jsClick(page, "#bJoin"); assert.equal(await page.evaluate(() => document.querySelector("#joinDlg").open), true);
  await jsFill(page, "#joinDlgCode", "ab1"); await submitJoin(page); assert.match(await page.textContent("#joinDlgErr"), /6/);
  await jsFill(page, "#joinDlgCode", "ab-12 cd"); assert.equal(await page.inputValue("#joinDlgCode"), "AB12CD");
  const [req] = await Promise.all([page.waitForRequest(r => r.url().includes("/api/auth?a=google")), submitJoin(page)]);
  assert.equal(new URL(req.url()).searchParams.get("next"), "/?join=AB12CD");
});
test("link mời khi chưa đăng nhập: hiện hộp Vào lớp có sẵn mã", async () => {
  await page.goto(S.base + "/?join=xy34zw"); await page.waitForFunction(() => document.querySelector("#joinDlg").open, null, { timeout: 30000 });
  assert.equal(await page.inputValue("#joinDlgCode"), "XY34ZW"); assert.match(await page.textContent("#joinDlgGo"), /Đăng nhập/);
});
test("đã đăng nhập: bấm Vào lớp, nhập mã là vào lớp; mã sai báo lỗi", async () => {
  const code = await newClass(); await login(page, "hsj@test.local");
  await jsClick(page, "#bJoin"); await jsFill(page, "#joinDlgCode", "ZZZZZZ"); await submitJoin(page);
  await page.waitForFunction(() => /Không tìm thấy/.test(document.querySelector("#toast").textContent)); assert.equal(await page.evaluate(() => document.querySelector("#joinDlg").open), true);
  await jsFill(page, "#joinDlgCode", code.toLowerCase()); await submitJoin(page);
  await page.waitForFunction(() => !document.querySelector("#joinDlg").open); await page.waitForSelector("#drawer:not([hidden]) .myclasses");
  assert.match(await page.textContent("#drawer .myclasses"), /Lop Ma/);
});
test("link mời khi đã đăng nhập: tự vào lớp", async () => {
  const code = await newClass(); await login(page, "hsk@test.local");
  await page.goto(S.base + "/?join=" + code); await page.waitForSelector("#drawer:not([hidden]) .myclasses", { timeout: 30000 }); assert.match(await page.textContent("#drawer .myclasses"), /Lop Ma/);
  assert.doesNotMatch(page.url(), /join=/);
});
test("đã vào lớp thì góc trên hiện tên lớp thay cho nút Vào lớp; bấm vào mở Bài được giao", async () => {
  const code = await newClass(); await login(page, "hsl@test.local");
  assert.equal(await page.isVisible("#bJoin"), true);
  await page.evaluate(c => joinClass(c), code); await page.waitForSelector("#bMyClass");
  assert.equal(await page.isVisible("#bJoin"), false); assert.match(await page.textContent("#bMyClass"), /Lớp\s*Lop Ma/);
  assert.equal(await page.isVisible("#joinForm"), false);
  await page.evaluate(() => { closeDrawer(); document.querySelector("#bMyClass").click(); }); assert.equal(await page.evaluate(() => DRAWER), "as");
  await page.reload(); await page.waitForSelector("#bMyClass", { timeout: 30000 });
});
test("bấm một bài được giao: mở bài và đóng ngăn", async () => {
  const gv = client(S.base), C = "/api/class?a="; await gv.login("gvd@test.local", "teacher");
  const cid = (await gv.post(C + "classes", { name: "Lop D" })).body.id, code = (await gv.get(C + "classes")).body.classes.find(c => c.id === cid).join_code;
  await gv.post(C + "assignments", { class: cid, lesson: "l2", title: "Bai D", week: "13", period: "28", due_at: "2099-01-01T00:00:00Z" });
  await login(page, "hsd@test.local"); await page.evaluate(c => joinClass(c), code); await page.waitForSelector("#drawer:not([hidden]) .asg");
  await page.evaluate(() => document.querySelector("#drawer .asg").click()); await page.waitForFunction(() => AS.cur);
  assert.equal(await page.evaluate(() => DRAWER), null); assert.equal(await page.evaluate(() => CUR_LESSON.id), "l2");
});
test("chấm theo câu: giáo viên nhập điểm tối đa từng câu khi giao bài, chấm từng câu, học sinh thấy điểm từng câu", async () => {
  await page.evaluate(() => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gvq@test.local", name: "gv", role: "teacher" }) }));
  const cid = await page.evaluate(() => fetch("/api/class?a=classes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Lop Q" }) }).then(r => r.json()).then(j => j.id));
  await page.goto(S.base + "/admin"); await page.waitForSelector("#classList button, #classList a");
  await page.evaluate(() => document.querySelector("#classList button, #classList a").click()); await page.waitForTimeout(800);
  await page.evaluate(() => [...document.querySelectorAll(".subtabs button")].find(b => /Giao bài/.test(b.textContent)).click()); await page.waitForTimeout(600);
  const f = s => page.locator("#fAssign " + s);
  await page.selectOption("#asLesson", "l5"); await f("[name=week]").fill("Tuần 18"); await f("[name=period]").fill("Tiết 1");
  await f("[name=due_at]").fill(new Date(Date.now() + 864e5).toISOString().slice(0, 16));
  assert.ok(await page.isHidden("#qMaxRow")); await page.selectOption("#fAssign [name=grading]", "questions"); assert.ok(await page.isVisible("#qMaxRow"));
  await f("[name=q_max]").fill("1,5; 2; 2; 3"); assert.match(await page.textContent("[data-err=q_max]"), /Tổng đang là 8,5/); assert.ok(await page.isDisabled("#asSubmit"));
  await f("[name=q_max]").fill("1,5; 2; 2; 3; 1,5"); assert.equal(await page.textContent("[data-err=q_max]"), ""); assert.match(await page.textContent("#qMaxInfo"), /5 câu · tổng 10/);
  await page.click("#asSubmit"); await page.waitForSelector("#assignList .row");
  assert.match(await page.textContent("#assignList"), /điểm theo câu \(1,5 \+ 2 \+ 2 \+ 3 \+ 1,5\)/);
  const aid = await page.evaluate(() => +document.querySelector("#assignList .row").dataset.id);
  // học sinh làm bài
  const sctx = await B.newContext(); await sctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); const hs = await newPageIn(sctx);
  const code = await page.evaluate(id => fetch("/api/class?a=classes").then(r => r.json()).then(j => j.classes.find(c => c.id === id).join_code), cid);
  await login(hs, "hsq@test.local"); await hs.evaluate(c => joinClass(c), code); await hs.evaluate(id => openAssignment(id), aid); await hs.waitForFunction(() => AS.cur);
  await hs.evaluate(id => api("/api/class?a=save", { method: "POST", body: JSON.stringify({ assignment: id, notebook: CELLS.map(c => [c.type, c.src]), ran: CELLS.map(c => c.type === "code" ? "ok" : "") }) }), aid);
  // giáo viên chấm từng câu ở trang xem bài
  const sid = await page.evaluate(id => fetch("/api/class?a=progress&class=" + id).then(r => r.json()).then(j => j.subs[0].id), cid);
  const rv = await newPageIn(ctx); await rv.goto(S.base + "/?review=" + sid); await rv.waitForSelector("#rvTotal", { timeout: 40000 });
  assert.equal(await rv.locator("select[data-q]").count(), 5); assert.match(await rv.textContent("#rvTotal"), /10\/10/);
  await rv.selectOption("select[data-q='2']", "1.25"); await rv.selectOption("select[data-q='4']", "0.75"); assert.match(await rv.textContent("#rvTotal"), /8\.5\/10/);
  await rv.fill("#rvComment", "Câu 3 quay lố"); await rv.evaluate(() => document.querySelector("#rvSave").click()); await rv.waitForFunction(() => RV.d.grade && RV.d.grade.total === 8.5);
  await rv.reload(); await rv.waitForSelector("#rvTotal", { timeout: 40000 }); assert.equal(await rv.inputValue("select[data-q='2']"), "1.25");
  // tab Tiến độ: chấm tay có ô từng câu, điền sẵn điểm đang có
  await page.evaluate(() => [...document.querySelectorAll(".subtabs button")].find(b => /Tiến độ/.test(b.textContent)).click()); await page.waitForSelector("#progressTable .pgstats, #progressTable .prog");
  await page.selectOption("#pgOne", String(aid)); await page.click("#progressTable [data-act=edit]"); await page.waitForSelector(".gform select[name=q4]"); assert.match(await page.textContent(".gform"), /Câu 5 \(0–1,5\)[\s\S]*8,5\/10/);
  assert.match(await page.textContent("#progressTable td.mine"), /C1 1,5 · C2 2 · C3 1,25 · C4 3 · C5 0,75/);
  // trả bài: học sinh thấy tổng và điểm từng câu
  await rv.evaluate(() => document.querySelector("#rvReturn").click()); await rv.waitForFunction(() => RV.d.grade.returned_at); await rv.close();   // bớt một trang 3D: máy chậm tải lại không kịp
  await hs.reload(); await hs.waitForFunction(() => typeof KHO !== "undefined" && KHO.ns && KHO.ns !== "guest"); await hs.evaluate(id => openAssignment(id), aid); await hs.waitForFunction(() => AS.cur);
  assert.match(await hs.textContent("#asBar"), /Điểm 8,5\/10 \(C1 1,5 · C2 2 · C3 1,25 · C4 3 · C5 0,75\)/);
  await sctx.close();
});
test("tab Tiến độ: chọn xem một bài thì bảng chỉ còn cột bài đó; ô số ô code không vỡ khung", async () => {
  await page.evaluate(() => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gv1b@test.local", name: "gv", role: "teacher" }) }));
  const cid = await page.evaluate(() => fetch("/api/class?a=classes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Lop 1B" }) }).then(r => r.json()).then(j => j.id));
  await page.evaluate(id => Promise.all(["Bai A", "Bai B", "Bai C"].map(t => fetch("/api/class?a=assignments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ class: id, lesson: "l5", title: t, week: "Tuần 1", period: "", instructions: "", grading: "rating", q_max: null, need_photo: false, open_at: null, due_at: null }) }))), cid);
  const code = await page.evaluate(id => fetch("/api/class?a=classes").then(r => r.json()).then(j => j.classes.find(c => c.id === id).join_code), cid);
  const sctx = await B.newContext(); await sctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); const hs = await newPageIn(sctx);
  await login(hs, "hs1b@test.local"); await hs.evaluate(c => joinClass(c), code); await sctx.close();
  await page.goto(S.base + "/admin"); await page.waitForSelector("#classList button, #classList a");
  await page.evaluate(() => document.querySelector("#classList button, #classList a").click()); await page.waitForTimeout(800);
  await page.evaluate(() => [...document.querySelectorAll(".subtabs button")].find(b => /Tiến độ/.test(b.textContent)).click()); await page.waitForSelector("#progressTable table.prog");
  const cols = () => page.$$eval("#progressTable table.prog thead th", t => t.map(x => x.textContent));
  assert.ok(await page.isVisible("#pgOne")); assert.match(await page.textContent("#pgOne"), /Tất cả các bài \(3\)/);
  assert.equal((await cols()).filter(t => /Bai [ABC]/.test(t)).length, 3);
  const bid = await page.evaluate(() => [...document.querySelectorAll("#pgOne option")].find(o => o.textContent === "Bai B").value);
  await page.selectOption("#pgOne", bid); await page.waitForFunction(() => document.querySelector("table.prog.one"));
  const c = await cols(); assert.ok(c.some(t => /Bai B/.test(t)) && !c.some(t => /Bai [AC]/.test(t)), c.join("|"));
  await page.selectOption("#pgOne", ""); assert.equal((await cols()).filter(t => /Bai [ABC]/.test(t)).length, 3);
  // ô "x/y ô" không được dính style .cells của sổ tay (padding 120px)
  assert.equal(await page.evaluate(() => { const s = document.createElement("span"); s.className = "pcc"; document.querySelector("#progressTable td.pc, #progressTable td").appendChild(s); const p = getComputedStyle(s).paddingBottom; s.remove(); return p; }), "0px");
});
test("tab Tiến độ trực tiếp: em nộp là hiện ngay, máy đề xuất, duyệt / chấm tay từng em, trả từng em hoặc tất cả", async () => {
  const gv = client(S.base), C = "/api/class?a="; await gv.login("gvlive@test.local", "teacher");
  const cid = (await gv.post(C + "classes", { name: "Lop Live" })).body.id, code = (await gv.get(C + "classes")).body.classes.find(c => c.id === cid).join_code;
  const aid = (await gv.post(C + "assignments", { class: cid, lesson: "l5", title: "Bai Live", week: "1", period: "1", due_at: "2099-01-01T00:00:00Z", grading: "rating" })).body.id;
  const hs = []; for (const k of [1, 2, 3]){ const h = client(S.base); await h.login(`live${k}@test.local`, "student"); await h.post(C + "join", { code }); hs.push(h); }
  const nb = [["code", "for i in range(3):\n    print(i)  # in"]], hand = (h, ran) => h.post(C + "submit", { assignment: aid, notebook: nb, ran: [ran] });
  await page.goto(S.base + "/admin"); await page.evaluate(() => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gvlive@test.local", name: "gv", role: "teacher" }) })); await page.goto(S.base + "/admin?tab=classes"); await page.click(`#classList .row[data-id="${cid}"] button[data-a=open]`);
  await page.click('#clsTabs [data-sub="progress"]'); await page.waitForSelector("#progressTable table.prog"); await page.selectOption("#pgOne", String(aid));
  const stat = k => page.textContent(`.pgstats .k-${k} b`), row = k => `#progressTable tr[data-key="live${k}@test.local"]`;
  assert.equal(await stat("todo"), "3");
  await hand(hs[0], "ok"); await page.waitForSelector(row(1) + ".s-wait", { timeout: 6000 });                 // không bấm gì, tự hiện
  assert.match(await page.textContent(row(1) + " .sug"), /Tốt[\s\S]*1\/1 ô code chạy được/);
  // đang gõ nhận xét cho em 1 thì em 2, 3 nộp: chữ đang gõ còn nguyên, con trỏ không mất
  await page.click(row(1) + " [data-act=edit]"); await page.check(".gform input[value=K]"); await page.fill(".gform textarea", "Cố lên"); await page.focus(".gform textarea");
  await hand(hs[1], "ok"); await hand(hs[2], "err"); await page.waitForSelector(row(3) + ".s-wait", { timeout: 6000 });
  assert.equal(await page.inputValue(".gform textarea"), "Cố lên"); assert.equal(await page.evaluate(() => document.activeElement.name), "comment");
  await page.click(".gform [value=ret]"); await page.waitForSelector(row(1) + ".s-returned"); assert.match(await page.textContent(row(1) + " .mine"), /Khá[\s\S]*chấm tay/);
  assert.equal((await hs[0].get(C + "my")).body.assignments.find(x => x.id === aid).rating, "K");
  await page.click(row(2) + " [data-act=auto]"); await page.waitForSelector(row(2) + ".s-graded"); assert.match(await page.textContent(row(2) + " .mine"), /theo điểm đề xuất/);
  assert.equal((await hs[1].get(C + "my")).body.assignments.find(x => x.id === aid).rating, null);
  await page.click(row(2) + " [data-act=ret]"); await page.waitForSelector(row(2) + ".s-returned");
  await page.click("[data-act=autoall]"); await page.waitForSelector(row(3) + ".s-graded"); page.once("dialog", d => d.accept().catch(() => {}));
  await page.click("[data-act=retall]"); await page.waitForSelector(row(3) + ".s-returned"); assert.equal(await stat("returned"), "3");
  await page.click(".pgstats .k-wait"); assert.match(await page.textContent("#progressTable tbody"), /Không có em nào/);
  await hand(hs[1], "ok"); await page.waitForSelector(row(2) + ".s-wait", { timeout: 6000 }); assert.match(await page.textContent(row(2)), /Nộp lại/);   // nộp lại → quay về Chờ chấm
});
test("AI chấm trong tab Tiến độ: chấm lần lượt, hai AI lệch thì báo xem kỹ và không duyệt hàng loạt, nhận xét nháp theo điểm", async () => {
  const gv = client(S.base), C = "/api/class?a="; await gv.login("gvai@test.local", "teacher");
  const cid = (await gv.post(C + "classes", { name: "Lop AI" })).body.id, code = (await gv.get(C + "classes")).body.classes.find(c => c.id === cid).join_code;
  const aid = (await gv.post(C + "assignments", { class: cid, lesson: "l5", title: "Bai AI", week: "1", period: "1", due_at: "2099-01-01T00:00:00Z", grading: "questions", q_max: [5, 5] })).body.id;
  const hs = []; for (const k of [1, 2]){ const h = client(S.base); await h.login(`bai${k}@test.local`, "student"); await h.post(C + "join", { code }); await h.post(C + "submit", { assignment: aid, notebook: [["code", "bai = " + k]], ran: ["ok"] }); hs.push(h); }
  S.MOCK.groq = b => { const two = /bai = 2/.test(b.messages[1].content), qwen = /qwen/.test(b.model); return { o: { q1: two && qwen ? 0 : 4, q2: 4, reason: "<b>lý do</b>", comment: "Em làm tốt, cần thêm chú thích" } }; };
  await page.goto(S.base + "/admin"); await page.evaluate(() => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gvai@test.local", name: "gv", role: "teacher" }) })); await page.goto(S.base + "/admin?tab=classes"); await page.click(`#classList .row[data-id="${cid}"] button[data-a=open]`);
  await page.click('#clsTabs [data-sub="progress"]'); await page.waitForSelector("#progressTable table.prog"); await page.selectOption("#pgOne", String(aid));
  const row = k => `#progressTable tr[data-key="bai${k}@test.local"]`;
  await page.click("[data-act=guide]"); await page.fill("#aiGuide", "Câu 1 cần vòng lặp"); await page.click("#aiForm [value=save]"); await page.waitForFunction(() => !document.querySelector("#aiDlg").open && /Tiêu chí cho AI ✓/.test(document.querySelector("[data-act=guide]").textContent));
  assert.match(await page.textContent("[data-act=aiall]"), /AI chấm \(2\)/); let slow = true; const fake = S.MOCK.groq; S.MOCK.groq = b => /bai = 2/.test(b.messages[1].content) && slow ? { status: 429, headers: { "retry-after": "2" } } : fake(b);
  await page.click("[data-act=aiall]"); await page.waitForSelector(row(2) + " .pill.airun .spin");   // em 1 xong: điểm vào ô ngay; em 2 đang chấm: có vòng xoay
  assert.match(await page.textContent(".aibar"), /AI đang chấm 2\/2/); assert.equal(await page.inputValue(row(1) + " input[data-draft]"), "8"); assert.ok(await page.isDisabled("[data-act=autoall]"));
  if (process.env.AI_SHOT) await page.screenshot({ path: process.env.AI_SHOT.replace(".png", "3.png") }); slow = false;
  await page.waitForSelector(".aibar.ok"); assert.match(await page.textContent(".aibar"), /AI đã chấm xong 2 bài/); assert.equal(await page.locator(".spin").count(), 0);
  await page.waitForSelector(row(1) + " .pill.aiok"); await page.waitForSelector(row(2) + " .pill.look"); await page.waitForSelector("[data-act=aiall]");
  assert.match(await page.textContent(row(1) + " .sug"), /\/10[\s\S]*GPT-OSS 8 · Qwen 8[\s\S]*Em làm tốt[\s\S]*<b>lý do<\/b>/); assert.match(await page.textContent(row(2) + " .sug"), /hai AI chấm lệch nhau/);
  if (process.env.AI_SHOT){ await page.click(row(1) + " .sug summary"); await page.screenshot({ path: process.env.AI_SHOT }); }
  const inp = k => row(k) + " input[data-draft]"; assert.equal(await page.inputValue(inp(1)), "8");
  // sửa thẳng điểm em 2: bảng tự cập nhật không làm mất số đang gõ; gõ sai thì báo; Enter là chấm
  await page.fill(inp(2), "7,5"); assert.match(await page.textContent("[data-act=autoall]"), /\(1\)/); await page.waitForTimeout(1500); await page.evaluate(() => renderProgress());
  assert.equal(await page.inputValue(inp(2)), "7,5"); assert.match(await page.textContent("[data-act=autoall]"), /Chốt tất cả \(2\)/);
  await page.fill(inp(2), "12"); await page.press(inp(2), "Enter"); await page.waitForTimeout(300); assert.ok(await page.$(row(2) + ".s-wait"));
  await page.fill(inp(2), "7,5"); if (process.env.AI_SHOT) await page.screenshot({ path: process.env.AI_SHOT.replace(".png", "2.png") }); await page.press(inp(2), "Enter"); await page.waitForSelector(row(2) + ".s-graded"); assert.match(await page.textContent(row(2) + " .mine"), /7,5\/10[\s\S]*chấm tay/);
  await page.click(row(2) + " [data-act=edit]"); assert.equal(await page.inputValue(".gform input[name=total]"), "7,5"); assert.equal(await page.inputValue(".gform textarea"), "Em làm tốt, cần thêm chú thích"); await page.click(".gform [data-act=cancel]");
  await page.click("[data-act=autoall]"); await page.waitForSelector(row(1) + ".s-graded"); 
  await gv.post(C + "return", { assignment: aid }); const m = (await hs[0].get(C + "my")).body.assignments[0]; assert.deepEqual([m.total, m.comment], [8, "Em làm tốt, cần thêm chú thích"]);
  // phúc khảo bài đã trả: bắt buộc lý do, lưu điểm cũ → mới, học sinh thấy điểm mới
  await page.waitForSelector(row(1) + ".s-returned"); await page.click(row(1) + " [data-act=edit]"); assert.match(await page.textContent(".gform"), /Phúc khảo: [\s\S]*đang có 8\/10/);
  await page.selectOption(".gform select[name=q1]", "5"); await page.click(".gform [value=save]"); assert.ok(await page.$(".gform"), "thiếu lý do thì chưa lưu");
  await page.fill(".gform [name=reason]", "Chấm sót vòng lặp"); if (process.env.AI_SHOT) await page.screenshot({ path: process.env.AI_SHOT.replace(".png", "4.png") });
  await page.click(".gform [value=save]"); await page.waitForSelector(row(1) + " details.chg"); assert.match(await page.textContent(row(1) + " .mine"), /9\/10[\s\S]*8 → 9[\s\S]*Lý do: Chấm sót vòng lặp/);
  assert.equal((await hs[0].get(C + "my")).body.assignments[0].total, 9);
  S.MOCK.groq = null;
});
test("trang Giáo viên gọn: đầu lớp một dòng + menu, danh sách trước form, không báo lỗi khi vừa mở form, Tiết học chỉ hiện nút đúng lúc", async () => {
  await page.evaluate(() => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gvgon@test.local", name: "gv", role: "teacher" }) }));
  const cid = await page.evaluate(() => fetch("/api/class?a=classes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Lop Gon" }) }).then(r => r.json()).then(j => j.id));
  await page.evaluate(id => fetch("/api/class?a=assignments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ class: id, lesson: "l5", title: "Bai A", week: "Tuần 1", period: "Tiết 1", instructions: "", grading: "rating", q_max: null, need_photo: false, open_at: null, due_at: null }) }), cid);
  await page.goto(S.base + "/admin?tab=classes"); await page.waitForSelector(`#classList .row[data-id="${cid}"]`);
  assert.ok(await page.isHidden("#fClass"), "đã có lớp thì form Tạo lớp ẩn");
  await page.click(`#classList .row[data-id="${cid}"] button[data-a=open]`); await page.waitForSelector("#clsInvite"); await page.click(".adm-brand"); await page.waitForSelector(`#classList .row[data-id="${cid}"]`); assert.equal(new URL(page.url()).pathname, "/admin", "bấm logo về trang chủ Giáo viên");
  await page.click(`#classList .row[data-id="${cid}"] button[data-a=open]`); await page.waitForSelector("#clsInvite");
  // mã lớp cạnh tên lớp; Mời học sinh ▾ mở / đóng menu
  assert.ok(await page.isVisible("#clsCode")); assert.ok(await page.isHidden("#clsBox"));
  await page.click("#clsInvite"); assert.ok(await page.isVisible("#jcCopyLink")); assert.equal(await page.getAttribute("#clsInvite", "aria-expanded"), "true");
  await page.keyboard.press("Escape"); assert.ok(await page.isHidden("#clsBox"));
  // thẻ lớp: không còn nút "Mở lớp", bấm vùng trống của thẻ cũng mở; Đổi tên ngay trên thẻ không mở lớp
  await page.click("#clsBack"); const card = `#classList .row[data-id="${cid}"]`; await page.waitForTimeout(500); assert.doesNotMatch(await page.textContent(card), /Mở lớp/);
  page.once("dialog", d => d.accept("Lop Gon 2")); await page.click(card + " [data-a=rename]"); await page.waitForFunction(s => /Lop Gon 2/.test(document.querySelector(s)?.textContent || ""), card); assert.ok(await page.isHidden("#vClass"));
  const near = await page.evaluate(s => { const r = q => document.querySelector(s + q).getBoundingClientRect(); return r(" .acts").left - r(" .a-meta").left; }, card); assert.ok(near < 40, "nút nằm sát nội dung thẻ");
  const bx = await page.locator(card).boundingBox(); await page.mouse.click(bx.x + bx.width - 12, bx.y + 40); await page.waitForSelector("#clsInvite"); assert.equal(await page.textContent("#clsName"), "Lop Gon 2");
  // bấm tên bài đã giao: sang thẳng tab Tiến độ của đúng bài đó
  await page.click('#clsTabs [data-sub="assign"]'); await page.click("#assignList .row .open"); await page.waitForFunction(() => PG.d && TC.sub === "progress"); assert.equal(await page.evaluate(() => PG.one), await page.evaluate(() => String(PG.d.assignments.find(a => a.title === "Bai A").id))); await page.click('#clsTabs [data-sub="members"]');
  // bài học: tên là link mở bài, không còn nút Xem
  assert.ok(await page.evaluate(() => { renderLessons(); const r = document.querySelector("#lessonList .row"); return /lesson=/.test(r.querySelector("a.open").href) && !/Xem/.test(r.textContent); }));
  await page.click("#clsMore"); assert.ok(await page.isVisible("#clsRename")); await page.click("h1#clsName"); assert.ok(await page.isHidden("#clsRename"));
  // Giao bài: đã có bài → danh sách trước, form ẩn; bấm + Giao bài mới mới mở, chưa gõ gì thì không báo đỏ
  await page.evaluate(() => [...document.querySelectorAll(".subtabs button")].find(b => /Giao bài/.test(b.textContent)).click()); await page.waitForSelector("#assignList .row");
  assert.ok(await page.isHidden("#fAssign"));
  await page.click('[data-open="fAssign"]'); assert.ok(await page.isVisible("#fAssign")); assert.ok(await page.isHidden('[data-open="fAssign"]'));
  assert.equal((await page.textContent("[data-err=week]")).trim(), ""); assert.equal((await page.textContent("#asMissing")).trim(), "");
  await page.click("#asSubmit"); assert.match(await page.textContent("[data-err=week]"), /Hãy nhập tuần/);   // bấm Giao bài khi thiếu → mới báo
  await page.click('[data-cancel="fAssign"]'); assert.ok(await page.isHidden("#fAssign"));
  // Tiết học: chưa bắt đầu chỉ có nút Bắt đầu
  await page.evaluate(() => [...document.querySelectorAll(".subtabs button")].find(b => /Tiết học/.test(b.textContent)).click()); await page.waitForTimeout(800);
  assert.ok(await page.isVisible("#lvStart")); assert.ok(await page.isHidden("#lvNext")); assert.ok(await page.isHidden("#lvStop"));
});
test("trang Giáo viên: ô Mở từ mặc định là lúc này", async () => {
  await page.evaluate(() => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gvo@test.local", name: "gv", role: "teacher" }) }));
  await page.evaluate(() => fetch("/api/class?a=classes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Lop O" }) }));
  await page.goto(S.base + "/admin"); await page.waitForSelector("#classList button, #classList a");
  await page.evaluate(() => document.querySelector("#classList button, #classList a").click()); await page.waitForTimeout(800);
  await page.evaluate(() => [...document.querySelectorAll(".subtabs button")].find(b => /Giao bài/.test(b.textContent)).click()); await page.waitForTimeout(600);
  const v = await page.inputValue("#fAssign [name=open_at]"); assert.ok(v, "trống");
  assert.ok(Math.abs(new Date(v) - Date.now()) < 3 * 60e3, v);
});
test("giáo viên thấy học sinh đã chạy bao nhiêu ô code; trang chấm đánh dấu ô chưa chạy / lỗi", async () => {
  const gv = client(S.base), C = "/api/class?a="; await gv.login("gvc@test.local", "teacher");
  const cid = (await gv.post(C + "classes", { name: "Lop C" })).body.id, code = (await gv.get(C + "classes")).body.classes.find(c => c.id === cid).join_code;
  const aid = (await gv.post(C + "assignments", { class: cid, lesson: "l1", title: "Bai C", week: "1", period: "1", due_at: "2099-01-01T00:00:00Z" })).body.id;
  await login(page, "hsc@test.local"); await page.evaluate(c => joinClass(c), code);
  await page.evaluate(id => openAssignment(id), aid); await page.waitForFunction(() => AS.cur);
  const n = await page.evaluate(async () => {
    const codes = CELLS.filter(c => c.type === "code");
    codes[0].src = codes[0].ta.value = "print('mot')"; codes[1].src = codes[1].ta.value = "1/0"; codes[2].src = codes[2].ta.value = "print('ba')";
    for (const c of codes.slice(0, 3)){ runCells([c]); await until(() => !K.running && c.count); }
    codes[2].ta.value = "print('ba da sua')"; codes[2].ta.dispatchEvent(new Event("input", { bubbles: true }));   // sửa sau khi chạy → tính là chưa chạy
    await saveAssignment(false); return codes.length;
  });
  const s = (await gv.get(C + "progress&class=" + cid)).body.subs.find(x => x.assignment_id === aid);
  assert.deepEqual([s.cells_ok, s.cells_err, s.cells_total], [1, 1, n]);
  const tctx = await B.newContext(); await tctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); const page2 = await tctx.newPage();   // giáo viên: phiên đăng nhập riêng
  await page2.goto(S.base + "/"); await page2.evaluate(() => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gvc@test.local", name: "gv", role: "teacher" }) }));
  await page2.goto(S.base + "/?review=" + s.id); await page2.waitForSelector(".cell.rv-err", { timeout: 40000 });
  const marks = await page2.evaluate(() => CELLS.filter(c => c.type === "code").slice(0, 3).map(c => ["rv-ok", "rv-err", "rv-no"].find(k => c.el.classList.contains(k))));
  assert.deepEqual(marks, ["rv-ok", "rv-err", "rv-no"]);
  // bài thường: chấm xếp loại, không có ô điểm
  assert.equal(await page2.evaluate(() => !!document.querySelector("#rvTotal")), false);
  await page2.selectOption("select[data-k=rating]", "K"); await page2.evaluate(() => document.querySelector("#rvSave").click());
  await page2.waitForFunction(() => RV.d.grade && RV.d.grade.rating === "K");
  assert.equal((await gv.get(C + "progress&class=" + cid)).body.subs.find(x => x.assignment_id === aid).rating, "K");
  // bài kiểm tra: 4 + 3 + 3 cộng thẳng ra điểm /10
  const tid = (await gv.post(C + "assignments", { class: cid, lesson: "l2", title: "Kiem tra", week: "1", period: "2", due_at: "2099-01-01T00:00:00Z", grading: "score" })).body.id;
  await page.evaluate(id => api("/api/class?a=save", { method: "POST", body: JSON.stringify({ assignment: id, notebook: [["code", "print(1)"]] }) }), tid);
  const ts = (await gv.get(C + "progress&class=" + cid)).body.subs.find(x => x.assignment_id === tid);
  await page2.goto(S.base + "/?review=" + ts.id); await page2.waitForSelector("#rvTotal", { timeout: 40000 });
  for (const [k, v] of [["task", "4"], ["optim", "3"], ["code", "3"]]) await page2.selectOption(`select[data-k=${k}]`, v);
  assert.match(await page2.textContent("#rvTotal"), /10\.0\/10/);
  await tctx.close();
  await page.reload(); await page.waitForFunction(() => typeof KHO !== "undefined" && KHO.ns && KHO.ns !== "guest");
  await page.evaluate(id => openAssignment(id), aid); await page.waitForFunction(() => AS.cur);
  assert.deepEqual(await page.evaluate(() => CELLS.filter(c => c.type === "code").slice(0, 3).map(c => c.ran || "")), ["ok", "err", ""]);   // mở lại bài: giữ trạng thái
});
test("trang Giáo viên: Nhập gói tải lên là có sa bàn + thử thách dùng được ngay", async () => {
  const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
  const pack = { jetbotlab: "pack", version: 1, name: "Gói thử", maps: [{ id: "goi-sb", name: "Sa bàn gói", w: 2, h: 1, start: { x: -0.5, y: 0.1, th: 0 }, image: "data:image/png;base64," + png }],
    lessons: [{ id: "goi-tt", title: "Thử thách gói", map: "c-goi-sb", kind: "challenge", level: 5, criteria: { goal: "green", maxTime: 60 }, cells: [["md", "# Đề"], ["code", "print(1)"]] }] };
  await page.evaluate(() => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gvp@test.local", name: "gv", role: "teacher" }) }));
  await page.goto(S.base + "/admin"); await page.waitForFunction(() => !document.querySelector("#tabs").hidden, null, { timeout: 30000 });
  page.on("dialog", d => d.accept());
  await page.setInputFiles("#packFile", { name: "goi.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(pack)) });
  await page.waitForFunction(() => DATA.lessons.some(l => l.id === "goi-tt"), null, { timeout: 30000 });
  const d = await page.evaluate(() => ({ img: DATA.maps.find(m => m.id === "goi-sb").image, start: DATA.maps.find(m => m.id === "goi-sb").start, l: DATA.lessons.find(l => l.id === "goi-tt") }));
  assert.match(d.img, /^\/api\/asset\?p=assets\//); assert.deepEqual(d.start, { x: -0.5, y: 0.1, th: 0 });
  assert.deepEqual([d.l.map, d.l.kind, d.l.criteria.goal, d.l.criteria.maxTime, d.l.cells.length], ["c-goi-sb", "challenge", "green", 60, 2]);
  // nhập lại cùng gói: thay bản cũ, không nhân đôi
  await page.setInputFiles("#packFile", { name: "goi.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(pack)) }); await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => DATA.lessons.filter(l => l.id === "goi-tt").length + DATA.maps.filter(m => m.id === "goi-sb").length), 2);
  // học sinh mở thử thách: đúng sa bàn, đúng điểm xuất phát, có tiêu chí
  await page.goto(S.base + "/?lesson=c-goi-tt"); await page.waitForFunction(() => typeof CUR_LESSON !== "undefined" && CUR_LESSON && CUR_LESSON.id === "c-goi-tt", null, { timeout: 40000 });
  assert.deepEqual(await page.evaluate(() => [MAP.name, MAP.start.x, CUR_LESSON.criteria.goal, CELLS.length]), ["Sa bàn gói", -0.5, "green", 2]);
});
test("trang Giáo viên quản lý bài mẫu: sửa, ẩn, sắp xếp, thay notebook, khôi phục gốc; trang học áp đúng", { timeout: 240000 }, async () => {
  await page.evaluate(() => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gvb@test.local", name: "gv", role: "teacher" }) }));
  await page.goto(S.base + "/admin"); await page.waitForFunction(() => !document.querySelector("#tabs").hidden, null, { timeout: 30000 });
  page.on("dialog", d => d.accept()); await page.evaluate(() => showTab("lessons"));
  const rowsNow = () => page.evaluate(() => [...document.querySelectorAll("#lessonList .row")].map(r => r.dataset.k));
  assert.deepEqual((await rowsNow()).filter(k => /^l\d+$/.test(k)).length, 17);   // đủ 17 bài mẫu trong danh sách
  const click = (k, a) => page.evaluate(([k, a]) => document.querySelector(`#lessonList .row[data-k="${k}"] button[data-a="${a}"]`).click(), [k, a]);
  const saved = () => page.waitForFunction(() => !document.querySelector("#toast").textContent.startsWith("Đang"), null, { timeout: 20000 }).then(() => page.waitForTimeout(800));
  // sửa bài 2: tên, cấp độ, tiêu chí
  await click("l2", "edit"); await page.waitForSelector("#vLessonEdit:not([hidden])");
  assert.equal(await page.inputValue("#fLesson [name=id]"), "l2");
  await page.fill("#fLesson [name=title]", "2. Hình vuông (GV sửa)"); await page.selectOption("#fLesson [name=level]", "2"); await page.selectOption("#fLesson [name=cGoal]", "green");
  await page.evaluate(() => document.querySelector("#fLesson").requestSubmit()); await page.waitForSelector("#vLessons:not([hidden])"); await saved();
  // ẩn bài 3, đưa bài 5 lên trên bài 4
  await click("l3", "hide"); await saved(); await click("l5", "up"); await saved();
  // thay notebook bài 1
  await click("l1", "edit"); await page.waitForSelector("#vLessonEdit:not([hidden])");
  const nb = { cells: [{ cell_type: "markdown", source: ["# Bài 1 của thầy"] }, { cell_type: "code", source: ["print('xin chao')"] }] };
  await page.setInputFiles("#leFile", { name: "bai1-gv.ipynb", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(nb)) });
  await page.waitForFunction(() => /2 ô/.test(document.querySelector("#leFileInfo").textContent));
  await page.evaluate(() => document.querySelector("#fLesson").requestSubmit()); await page.waitForSelector("#vLessons:not([hidden])"); await saved();
  const d = await page.evaluate(() => ({ b: DATA.builtin, order: DATA.order, rows: [...document.querySelectorAll("#lessonList .row")].map(r => r.dataset.k) }));
  assert.equal(d.b.l2.title, "2. Hình vuông (GV sửa)"); assert.equal(d.b.l2.level, 2); assert.equal(d.b.l2.criteria.goal, "green"); assert.equal(d.b.l2.cells, undefined);
  assert.equal(d.b.l3.hidden, true); assert.equal(d.b.l1.cells.length, 2);
  assert.ok(d.rows.indexOf("l5") < d.rows.indexOf("l4"), d.rows.join());
  // trang học: áp bản sửa
  const look = () => page.evaluate(async () => { await REMOTE_READY; const ids = LESSONS.map(l => l.id), l2 = findLesson("l2");
    return { ids, l2: [l2.title, l2.level, l2.criteria && l2.criteria.goal], l3hidden: !ids.includes("l3") && !!findLesson("l3"), l1: findLesson("l1").cells.map(c => c[1]), l1en: lessonIn(findLesson("l1"), "en").cells.map(c => c[1]) }; });
  await page.goto(S.base + "/"); await page.waitForFunction(() => typeof REMOTE_READY !== "undefined", null, { timeout: 60000 });
  let s = await look();
  assert.deepEqual(s.l2, ["2. Hình vuông (GV sửa)", 2, "green"]); assert.equal(s.l3hidden, true);
  assert.ok(s.ids.indexOf("l5") < s.ids.indexOf("l4"));
  assert.deepEqual(s.l1, ["# Bài 1 của thầy", "print('xin chao')"]); assert.deepEqual(s.l1en, s.l1);   // notebook thầy thay dùng cho cả tiếng Anh
  // khôi phục gốc bài 2
  await page.goto(S.base + "/admin"); await page.waitForFunction(() => !document.querySelector("#tabs").hidden, null, { timeout: 30000 }); await page.evaluate(() => showTab("lessons"));
  await click("l2", "reset"); await saved();
  await page.goto(S.base + "/"); await page.waitForFunction(() => typeof REMOTE_READY !== "undefined", null, { timeout: 60000 });
  s = await look(); assert.equal(s.l2[0], "2. Vòng lặp: đi hình vuông"); assert.equal(s.l2[1], 1);
});
test("phân công dạy: admin chọn lớp ở tab Giáo viên; giáo viên thấy lớp, không có nút xoá lớp", async () => {
  const dev = (p, email, role) => p.evaluate(([e, r]) => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: e, name: e.split("@")[0], role: r }) }), [email, role]);
  // giáo viên đã đăng nhập một lần (để có tên), admin tạo lớp
  const cg = await B.newContext(), g = await newPageIn(cg); await dev(g, "gvpc@test.local", "teacher");
  await dev(page, "admin@test.local");
  await page.evaluate(() => fetch("/api/class?a=teachers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gvpc@test.local" }) }));
  const cid = await page.evaluate(() => fetch("/api/class?a=classes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Lop Phan Cong" }) }).then(r => r.json()).then(j => j.id));
  await page.goto(S.base + "/admin?tab=teachers"); const T = '#teacherList .row[data-t="gvpc@test.local"]'; await page.waitForSelector(T + " select[data-on]");
  assert.match(await page.textContent(T), /chưa phân công/); assert.match(await page.textContent("#tchNote"), /Lop Phan Cong/);
  await page.selectOption(T + " select[data-on]", String(cid)); await page.waitForFunction(t => /Lop Phan Cong/.test(document.querySelector(t + " .chip")?.textContent || ""), T);
  // giáo viên mở trang Giáo viên: thấy lớp, mở được, không có nút xoá
  await g.goto(S.base + "/admin?tab=classes"); await g.waitForSelector(`#classList .row[data-id="${cid}"]`);
  assert.match(await g.textContent(`#classList .row[data-id="${cid}"]`), /được admin phân công/);
  await g.click(`#classList .row[data-id="${cid}"] button[data-a=open]`); await g.waitForSelector("#clsBox .joinbox", { state: "attached" });
  assert.ok(await g.isHidden("#clsDelete")); assert.ok(await g.isHidden('#tabs [data-tab="teachers"]'));   // menu Giáo viên chỉ admin thấy
  const nav = await g.locator("#clsTabs").boundingBox(), pane = await g.locator(".clsmain").boundingBox(); assert.ok(nav.x + nav.width <= pane.x && nav.height > 200, "menu lớp nằm dọc bên trái"); assert.ok(await g.evaluate(() => { const y = s => document.querySelector(s).getBoundingClientRect(); return y("#tabs [data-tab=classes]").bottom <= y("#clsTabs").top && y("#clsTabs").bottom <= y("#tabs [data-tab=lessons]").top; }), "mục của lớp nằm ngay dưới Lớp học, cùng một cột"); await g.click("#tabs [data-tab=lessons]"); assert.ok(await g.isHidden("#clsTabs")); await g.click("#tabs [data-tab=classes]"); await g.click(`#classList .row[data-id="${cid}"] button[data-a=open]`); await g.waitForSelector("#clsTabs");
  assert.match(await g.textContent("#filesDrive"), /admin phân công bạn dạy/);   // ghi chú Google Drive nằm ở tab Tài liệu
  // admin gỡ phân công: giáo viên không còn thấy lớp
  page.once("dialog", d => d.accept()); await page.click(T + " .chip .x"); await page.waitForFunction(t => /chưa phân công/.test(document.querySelector(t).textContent), T);
  await g.goto(S.base + "/admin?tab=classes"); await g.waitForSelector("#classList .row, #classList .empty");
  assert.equal(await g.$(`#classList .row[data-id="${cid}"]`), null);
  await cg.close();
});

test("giáo viên không thấy nút Vào lớp", async () => {
  await page.evaluate(async () => { await fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "gvz@test.local", name: "gv", role: "teacher" }) }); await loadMe(); });
  assert.equal(await page.isVisible("#bJoin"), false);
});

test("link mở thẳng một bài không bị bài đã lưu đè", async () => {
  await write(page, "# DANG LAM"); await page.goto(S.base + "/?lesson=l5"); await page.waitForFunction(() => typeof KHO !== "undefined" && KHO.ns !== null && CUR_LESSON && CUR_LESSON.id === "l5"); await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => CUR_LESSON.id), "l5");
});

test("dữ liệu bản cũ (localStorage) tự chuyển vào kho khách, không mất gì", async () => {
  await page.evaluate(async () => {
    await KHO.flush(); await KHO.clear("guest");
    localStorage.setItem("jetbotlab.nb.v1", JSON.stringify({ title: "cu.ipynb", map: "open", lesson: null, cells: [["code", "# BAI CU"]] }));
    localStorage.setItem("jetbotlab.vfs.v1", JSON.stringify({ d: { k: "dir", t: 1 }, "d/x.txt": { k: "text", size: 2, t: 1 } })); localStorage.setItem("jetbotlab.vfs.f:d/x.txt", "xy");
    localStorage.setItem("jetbotlab.ds.v1.bo", "[]"); localStorage.setItem("jetbotlab.lang", '"vi"'); removeEventListener("pagehide", saveNow);
  });
  const b = await newPage();
  assert.equal(await src(b), "# BAI CU"); assert.equal(await b.evaluate(() => PF._api.vfs_read_text("d/x.txt")), "xy");
  assert.deepEqual(await b.evaluate(() => Object.keys(localStorage).filter(k => /nb\.v1|vfs|ds\.v1/.test(k))), []); assert.equal(await b.evaluate(() => localStorage.getItem("jetbotlab.lang")), '"vi"');
});

test("bài làm khi chưa đăng nhập: hỏi rồi mới chuyển; bấm Chuyển thì vào tài khoản và không còn ở kho khách", async () => {
  await write(page, "# LAM TRUOC"); await page.evaluate(() => PF._api.vfs_write_text("k.txt", "K"));
  await login(page, "c@test.local"); await page.waitForSelector("#adoptBar:not([hidden])");
  assert.doesNotMatch(await src(page), /LAM TRUOC/); assert.deepEqual(await txt(page), []);
  await page.click("#adoptYes"); await page.waitForFunction(() => CELLS[0].src === "# LAM TRUOC"); assert.deepEqual(await txt(page), ["k.txt"]);
  await logout(page); assert.doesNotMatch(await src(page), /LAM TRUOC/); assert.deepEqual(await txt(page), []);
  await login(page, "c@test.local"); assert.equal(await src(page), "# LAM TRUOC");
});

test("bài làm khi chưa đăng nhập: tài khoản đã có bài thì không bị đè; từ chối thì không hỏi lại", async () => {
  await login(page, "d@test.local"); await write(page, "# BAI D"); await page.evaluate(() => PF._api.vfs_write_text("k.txt", "cua D")); await logout(page);
  await write(page, "# CUA KHACH"); await page.evaluate(() => PF._api.vfs_write_text("k.txt", "cua khach"));
  await login(page, "e@test.local"); await page.waitForSelector("#adoptBar:not([hidden])"); await page.click("#adoptNo"); await logout(page);
  await login(page, "e@test.local"); await page.waitForTimeout(300); assert.equal(await page.isVisible("#adoptBar"), false); await logout(page);
  assert.equal(await src(page), "# CUA KHACH");
  await login(page, "d@test.local"); await page.waitForSelector("#adoptBar:not([hidden])"); await page.click("#adoptYes"); await page.waitForTimeout(600);
  assert.equal(await src(page), "# BAI D");
  const f = await page.evaluate(() => [PF._api.vfs_read_text("k.txt"), PF._api.vfs_read_text("k_1.txt"), PF._api.vfs_glob("*.ipynb").map(p => PF._api.vfs_read_text(p)).join()]);
  assert.deepEqual(f.slice(0, 2), ["cua D", "cua khach"]); assert.match(f[2], /CUA KHACH/);
});

test("chuyển bài mà ghi hỏng giữa chừng thì bản gốc còn nguyên", async () => {
  await write(page, "# QUY"); await login(page, "f@test.local"); await page.waitForSelector("#adoptBar:not([hidden])"); await page.waitForTimeout(600);
  await page.evaluate(() => { window.put0 = IDBObjectStore.prototype.put; window.puts = 0; IDBObjectStore.prototype.put = function(){ puts++; throw new DOMException("full", "QuotaExceededError"); }; });
  await page.click("#adoptYes"); await page.waitForFunction(() => puts > 0 && /CHƯA/.test(document.querySelector("#toast").textContent)); await page.waitForTimeout(300);
  await page.evaluate(() => { IDBObjectStore.prototype.put = put0; }); assert.match(JSON.stringify(await page.evaluate(() => KHO.read("guest"))), /QUY/); await logout(page); assert.equal(await src(page), "# QUY");
});

test("bảng Tệp: nút Xoá tất cả xoá mọi tệp và thư mục trong thư mục đang mở (hỏi trước), thư mục trống thì không hiện nút", async () => {
  page.on("dialog", d => d.accept());
  const r = await page.evaluate(async () => {
    PF._api.vfs_makedirs("ds/free", true); PF._api.vfs_write_frame("ds/free/a.jpg", aiCapture()); PF._api.vfs_write_text("ds/b.txt", "B"); PF._api.vfs_write_text("m.txt", "M");
    openDrawer("files"); await wait(200);
    const btn = () => document.querySelector('#drawer [data-fm="clear"]');
    // vào thư mục ds: chỉ xoá trong ds
    document.querySelector('#drawer .fm-row[data-p="ds"] .fm-open').click(); await wait(100);
    btn().click(); await wait(200);
    const inDs = { ds: PF._api.vfs_listdir("ds"), root: PF._api.vfs_listdir("").sort(), hidden: !btn() };
    document.querySelector('#drawer [data-cd=""]').click(); await wait(100);
    btn().click(); await wait(200);
    return { inDs, root: PF._api.vfs_listdir(""), hidden: !btn(), empty: !!document.querySelector("#drawer .fm-empty") };
  });
  assert.deepEqual(r.inDs, { ds: [], root: ["ds", "m.txt"], hidden: true });
  assert.deepEqual(r.root, []); assert.equal(r.hidden, true); assert.equal(r.empty, true);
});

test("xoá thư mục ảnh trong bảng Tệp: chạy lại ô tạo thư mục, hoặc chụp luôn, đều có thư mục mới để lưu ảnh", async () => {
  page.on("dialog", d => d.accept());
  const src = `from jetbot import Camera, bgr8_to_jpeg
import os
free_dir = 'ds/free'
blocked_dir = 'ds/blocked'
try:
    os.makedirs(free_dir)
    os.makedirs(blocked_dir)  # hai thư mục
except FileExistsError:
    print('da co')
camera = Camera.instance(width=224, height=224)
print(len(os.listdir(free_dir)), len(os.listdir(blocked_dir)))`;
  const shot = "n = len(os.listdir('ds')) if os.path.exists('ds') else 0\nfor d in [free_dir, blocked_dir]:\n    with open(os.path.join(d, 'a.jpg'), 'wb') as f:\n        f.write(bgr8_to_jpeg(camera.value))\nprint('luu', len(os.listdir(free_dir)), len(os.listdir(blocked_dir)))";
  const run = s => page.evaluate(async s => { loadCells(s.map(x => ["code", x]), "t.ipynb"); await runMore(CELLS); return outs(); }, s);
  const del = (dir, name) => page.evaluate(async ([dir, name]) => { if (!document.querySelector("#drawer .fm-foot")) openDrawer("files"); await wait(150); const root = document.querySelector('#drawer [data-cd=""]'); if (root){ root.click(); await wait(80); } if (dir){ document.querySelector(`#drawer .fm-row[data-p="${dir}"] .fm-open`).click(); await wait(80); } document.querySelector(`#drawer .fm-row[data-p="${name}"] [data-fm="del"]`).click(); await wait(120); return PF._api.vfs_exists(name); }, [dir, name]);
  assert.match((await run([src, shot])).join("|"), /^0 0\s*\|luu 1 1/);
  assert.equal(await del("ds", "ds/blocked"), false); assert.match((await run([src, shot])).join("|"), /^da co\s+1 0\s*\|luu 1 1/);
  assert.equal(await del("ds", "ds/free"), false); assert.match((await run([src, shot])).join("|"), /^da co\s+0 1\s*\|luu 1 1/);
  assert.equal(await del("", "ds"), false); assert.match((await run([shot])).join("|"), /^luu 1 1/);   // chưa chạy lại ô tạo thư mục
  assert.equal(await del("", "ds"), false); assert.match((await run([src, shot])).join("|"), /^0 0\s*\|luu 1 1/);
  // Xoá tất cả ở thư mục gốc, chỉ chạy lại ô sau (đếm ảnh): thư mục có lại, bảng Tệp hiện ngay; chạy lại cả ô tạo thư mục cũng được
  const clear = () => page.evaluate(async () => { const r = document.querySelector('#drawer [data-cd=""]'); if (r){ r.click(); await wait(80); } document.querySelector('#drawer [data-fm="clear"]').click(); await wait(150); return PF._api.vfs_exists("ds"); });
  const count = "print('dem', len(os.listdir(free_dir)), len(os.listdir(blocked_dir)))", rows = () => page.evaluate(async () => { await wait(400); return [...document.querySelectorAll("#drawer .fm-row")].map(r => r.dataset.p); });
  assert.equal(await clear(), false); assert.match((await run([count, shot])).join("|"), /^dem 0 0\s*\|luu 1 1/); assert.deepEqual(await rows(), ["ds"]);
  assert.equal(await clear(), false); assert.match((await run([src, count])).join("|"), /^0 0\s*\|dem 0 0/); assert.deepEqual(await rows(), ["ds"]);
  assert.match((await run(["!rm -r ds\nos.listdir(free_dir)"])).join("|"), /FileNotFoundError/);   // code tự xoá thì đúng như Python
  // tệp thường vẫn đúng như Python: thiếu thư mục là lỗi
  assert.match((await run(["open('khongco/x.txt', 'w')"])).join("|"), /FileNotFoundError/);
});

test("Dataset của Bài 11 / đề kiểm tra: có thư mục free, blocked trong bảng Tệp, ảnh còn sau khi tải lại, xoá trong bảng Tệp thì bớt; mô hình .pth cũng là tệp", { timeout: 120000 }, async () => {
  const D = "from jetbot import Dataset, CollisionModel\ndataset = Dataset('kiem_tra')\nprint(dataset.count('free'), dataset.count('blocked'))", n = () => page.evaluate(() => [AIJS.count("kiem_tra", "free"), AIJS.count("kiem_tra", "blocked")]);
  const dirs = () => page.evaluate(() => ["free", "blocked"].map(l => PF._api.vfs_listdir("kiem_tra/" + l).length));
  assert.match((await page.evaluate(async d => { await runAll([d]); return outs(); }, D))[0], /^0 0/); assert.deepEqual(await dirs(), [0, 0]);   // vừa tạo bộ dữ liệu là có thư mục
  await page.evaluate(async () => { await runAll(["dataset.widget()"]); for (let i = 0; i < 6; i++){ SIM.x = -0.6 + i*0.05; document.querySelector(".aiw .free").click(); SIM.x += 0.3; document.querySelector(".aiw .blocked").click(); } });
  assert.deepEqual(await n(), [6, 6]); assert.deepEqual(await dirs(), [6, 6]);
  await page.evaluate(() => document.querySelector(".aiw .undo").click()); assert.deepEqual(await n(), [6, 5]);
  await page.evaluate(() => PF._api.vfs_remove("kiem_tra/free/" + PF._api.vfs_listdir("kiem_tra/free")[0], false)); assert.deepEqual(await n(), [5, 5]);
  const o = await page.evaluate(async () => { await runAll(["from jetbot import Camera\nmodel = CollisionModel(hidden=32)\na = model.train(dataset, epochs=2)\nmodel.save('kt.pth')\nprint('P', model.predict(Camera().value))"]); return outs()[0]; }); assert.match(o, /P [01]\.?\d*/);
  assert.ok(await page.evaluate(() => PF._api.vfs_listdir("").includes("kt.pth")));
  // bản cũ cất ảnh và mô hình ở kho riêng: mở bộ dữ liệu là chuyển thành tệp, không mất ảnh
  await page.evaluate(async () => { const f = b64e(new Uint8Array(768).fill(90)); KHO.set("ds:cu", [{ l: "free", f, t: "" }, { l: "blocked", f, t: "" }, { l: "blocked", f, t: "" }]); await runAll(["c = Dataset('cu')\nprint(c.count('free'), c.count('blocked'))\nc.show(3)"]); await KHO.flush(); });
  assert.deepEqual(await page.evaluate(() => [outs()[0].slice(0, 3), KHO.has("ds:cu"), PF._api.vfs_listdir("cu/blocked").length]), ["1 2", false, 2]);
  await page.reload(); await page.waitForFunction(() => K.ready && window.PF && KHO.ns !== null); assert.deepEqual(await n(), [5, 5]);
  await page.evaluate(async () => { loadCells([["code", "from jetbot import CollisionModel, Dataset\nm = CollisionModel()\nm.load('kt.pth')\nprint('nap duoc')\nd = Dataset('kiem_tra')\nd.clear()\nprint(len(d))"]], "t.ipynb"); runCells(CELLS); while (K.running || !CELLS[0].count) await new Promise(r => setTimeout(r, 50)); });
  assert.match(await page.evaluate(() => CELLS[0].out.textContent), /nap duoc\s+0/); assert.deepEqual(await dirs(), [0, 0]);
});

test("ảnh, đổi tên, xoá thư mục trong bảng Tệp còn đúng sau khi tải lại", async () => {
  await page.evaluate(async () => { PF._api.vfs_makedirs("d", true); PF._api.vfs_write_frame("d/a.jpg", aiCapture()); PF._api.vfs_write_text("d/b.txt", "B"); PF._api.vfs_write_text("z.txt", "Z"); PF._api.vfs_remove("z.txt", false); await KHO.flush(); });
  await page.reload(); await page.waitForFunction(() => typeof KHO !== "undefined" && KHO.ns !== null && window.PF);
  const r = await page.evaluate(async () => ({ l: PF._api.vfs_listdir("d").sort(), z: PF._api.vfs_exists("z.txt"), jpg: (await PF._fm.fileBytes("d/a.jpg")).length }));
  assert.deepEqual(r.l, ["a.jpg", "b.txt"]); assert.equal(r.z, false); assert.ok(r.jpg > 300);
});

test("thanh đầu trang học: tiếng Việt và tiếng Anh cùng số hàng, không tràn, nhãn Lớp đổi theo ngôn ngữ", async () => {
  const p = await newPage(); await p.goto(S.base + "/"); await p.waitForFunction(() => typeof KHO !== "undefined" && KHO.ns !== null && document.querySelector("#langSeg"));
  await p.evaluate(() => { ACC.me = { role: "teacher", name: "Duy Bui Thanh", email: "a@test.local" }; AS.classes = [{ id: 1, name: "10X2" }]; renderUserBox(); const b = document.querySelector("#lessonName"); b.hidden = false; b.textContent = "Thử thách 1 · Khúc cua phải"; });
  // Verdana: phông rộng như trên máy Linux, để máy Windows cũng bắt được lỗi thiếu chỗ
  for (const font of ["", "Verdana, \"DejaVu Sans\", sans-serif"]) for (const w of [1917, 1600, 1536, 1501, 1500, 1421, 1366, 1280, 1201, 1100, 950]){
    await p.evaluate(f => document.documentElement.style.setProperty("--f-ui", f), font);
    await p.setViewportSize({ width: w, height: 760 }); const m = {};
    for (const L of ["vi", "en"]){
      await p.click(`#langSeg [data-lang=${L}]`);
      m[L] = await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), h = r(".top"); return { h: Math.round(h.height), over: document.documentElement.scrollWidth > innerWidth || r("#langSeg").right > innerWidth, name: Math.round(r(".nbtext").width), cls: document.querySelector("#bMyClass span").textContent }; });
    }
    assert.equal(m.vi.h, m.en.h, w + " px: " + JSON.stringify(m)); assert.ok(!m.vi.over && !m.en.over, w + " px tràn"); assert.ok(m.vi.name > 90 && m.en.name > 90, w + " px: tên bài quá hẹp " + JSON.stringify(m));
    if (w > 1200) assert.ok(m.vi.h < 75, w + " px phải một hàng: " + m.vi.h);
    assert.deepEqual([m.vi.cls, m.en.cls], ["Lớp", "Class"]);
  }
  await p.close();
});
