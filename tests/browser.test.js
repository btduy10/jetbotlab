// Trang học trong trình duyệt thật (Chrome/Edge có sẵn trên máy; đặt PW_CHANNEL=msedge nếu không có Chrome).
const { test, before, after, beforeEach, afterEach } = require("node:test"), assert = require("node:assert/strict");
const { chromium } = require("playwright-core"), { start } = require("./server");
let S, B, ctx, page, problems;

async function open(viewport){
  ctx = await B.newContext({ viewport: viewport || { width: 1366, height: 768 } });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  page = await newPage();
}
async function newPage(){
  const p = await ctx.newPage();
  p.on("pageerror", e => problems.push("pageerror: " + e.message));
  p.on("console", m => { if (/Content Security Policy|Refused to/.test(m.text())) problems.push("CSP: " + m.text()); });
  await p.goto(S.base + "/"); await p.waitForFunction(() => typeof K !== "undefined" && K.ready && window.PF, null, { timeout: 30000 });
  await p.evaluate(() => {
    window.wait = ms => new Promise(r => setTimeout(r, ms));
    window.until = async (f, ms = 15000) => { const t0 = Date.now(); while (!f()){ if (Date.now() - t0 > ms) throw new Error("quá hạn: " + f); await wait(20); } };
    // chạy các ô và đợi xong (không đợi camera.observe)
    window.runAll = async srcs => { loadCells(srcs.map(s => ["code", s]), "t.ipynb"); await runMore(CELLS); };
    window.runMore = async cells => { runCells(cells); await until(() => !K.running && cells.every(c => c.count), 60000); };
    window.outs = () => CELLS.map(c => c.out.textContent);
  });
  return p;
}
before(async () => {
  S = await start();
  B = await chromium.launch({ channel: process.env.PW_CHANNEL || "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
});
after(async () => { if (B) await B.close(); S.close(); });
beforeEach(async () => { problems = []; await open(); });
afterEach(async () => { await ctx.close(); assert.deepEqual(problems, []); });

const OBSERVE = body => `from jetbot import Robot, Camera\nimport numpy\nrobot = Robot()\ncamera = Camera()\ndef execute(change):\n${body}\ncamera.observe(execute, names='value')`;
const HEAVY = OBSERVE("    s = 0\n    for i in range(60000):\n        s += i\n    robot.set_motors(0.3, 0.3)");
const SLEEPY = "import time\n" + OBSERVE("    time.sleep(0.4)\n    robot.set_motors(0.3, 0.3)");
const DRIVE = OBSERVE("    robot.set_motors(0.3, 0.3)");
const cmd = () => page.evaluate(() => SIM.cmd.slice());

test("chạy ô, in kết quả, báo lỗi Python", async () => {
  const o = await page.evaluate(async () => { await runAll(["x = 2\nprint(x + 3)"]); const a = outs(); await runAll(["1/0"]); return [...a, ...outs()]; });
  assert.equal(o[0].trim(), "5"); assert.match(o[1], /ZeroDivisionError/);
});

test("mọi bài mẫu mở được", async () => {
  const bad = await page.evaluate(() => LESSONS.filter(l => !openLesson(l.id) || CELLS.length !== l.cells.length).map(l => l.id));
  assert.deepEqual(bad, []);
});

test("Chạy từng ô đi qua cả ô ghi chú, bắt đầu từ ô đang chọn", async () => {
  const r = await page.evaluate(async () => {
    loadCells([["md", "# a"], ["code", "print('b')"], ["md", "c"], ["code", "print('d')"]], "t.ipynb");
    const at = [CELLS.indexOf(STEP_NEXT)], step = async () => { document.querySelector("#bStep").click(); await until(() => !K.running); at.push(CELLS.indexOf(STEP_NEXT)); };
    await step(); await step(); await step();
    CELLS[1].el.querySelector("pre").dispatchEvent(new MouseEvent("mousedown", { bubbles: true })); at.push(CELLS.indexOf(STEP_NEXT));
    return { at, out: outs() };
  });
  assert.deepEqual(r.at, [0, 1, 2, 3, 1]); assert.equal(r.out[1].trim(), "b");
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
    const cv = document.querySelector(".pfw-img.click canvas"), b = cv.getBoundingClientRect();
    cv.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: b.left + 60, clientY: b.top + 90 })); await wait(800);
    return { again, files: PF._api.vfs_glob("dataset_xy/*.jpg").length };
  }, DRIVE);
  assert.equal(r.again, "0.3,0.3"); assert.equal(r.files, 1);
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
    openLesson("l16"); homeRobot(); document.querySelector("#bRun").click(); await wait(300); await until(() => !K.running, 60000);
    const code = CELLS.filter(c => c.type === "code"), e16 = code.filter(c => c.out.querySelector(".err")).map(c => c.out.textContent);
    const sl = code[3].out.querySelector("input[type=range]"); sl.value = 0.1; sl.dispatchEvent(new Event("input", { bubbles: true }));
    const x0 = SIM.x, y0 = SIM.y; await until(() => Math.hypot(SIM.x - x0, SIM.y - y0) > 0.03, 20000); document.querySelector("#bStop").click(); await wait(600);
    return { e15, e16, pth: PF._api.vfs_glob("*.pth"), cmd: SIM.cmd.join() };
  });
  assert.deepEqual(r.e15, []); assert.deepEqual(r.e16, []); assert.equal(r.pth.length, 2); assert.equal(r.cmd, "0,0");
});

/* ---------- giao diện ---------- */
for (const [w, h] of [[375, 812], [768, 1024], [1180, 760], [1440, 860]])
  test(`không tràn ngang ở ${w}px`, async () => {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(200);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0);
  });

/* ---------- đợt 3: kho lưu trữ (đang lỗi, chưa sửa → todo: báo đỏ nhưng không chặn) ---------- */
test("hai tab cùng ghi tệp không làm mất tệp của nhau", { todo: "đợt 3" }, async () => {
  const b = await newPage();
  await page.evaluate(() => PF._api.vfs_write_text("a.txt", "A")); await b.evaluate(() => PF._api.vfs_write_text("b.txt", "B")); await page.evaluate(() => PF._api.vfs_write_text("c.txt", "C"));
  const names = await (await newPage()).evaluate(() => PF._api.vfs_glob("*.txt").sort());
  assert.deepEqual(names, ["a.txt", "b.txt", "c.txt"]);
});
test("đầy bộ nhớ: báo đúng là bài chưa được lưu", { todo: "đợt 3" }, async () => {
  const msg = await page.evaluate(async () => {
    loadCells([["code", "x = 1"]], "t.ipynb"); await wait(500);
    for (const size of [100000, 50]) try { for (let i = 0;; i++) localStorage.setItem("z" + size + "_" + i, "x".repeat(size)); } catch (e){}
    const c = CELLS[0]; c.ta.value = "#" + "y".repeat(3000); c.ta.dispatchEvent(new Event("input", { bubbles: true })); await wait(700); return document.querySelector("#toast").textContent;
  });
  assert.doesNotMatch(msg, /Ảnh/); assert.match(msg, /chưa được lưu|chưa lưu/);
});
test("máy dùng chung: đăng xuất thì không còn thấy bài của người trước", { todo: "đợt 3" }, async () => {
  const src = await page.evaluate(async () => {
    const login = e => fetch("/api/auth?a=dev", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: e, name: e, role: "student" }) });
    await login("a@test.local"); await loadMe(); loadCells([["code", "# BAI CUA A"]], "a.ipynb"); await wait(600); document.querySelector("#bSignOut").click(); await wait(600);
    return CELLS[0].src;
  });
  assert.doesNotMatch(src, /BAI CUA A/);
});
