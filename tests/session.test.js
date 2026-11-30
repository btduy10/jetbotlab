// Luật của phiên chạy (session.js), không cần trình duyệt.
const { test } = require("node:test"), assert = require("node:assert/strict");
const { createSession } = require("../session.js");
// Bộ chạy giả giống Skulpt: thunk trả về giá trị, hoặc { resume } = bị tạm dừng; tiếp tục ở lượt sau.
const run = (thunk, handlers) => new Promise((ok, no) => {
  const go = f => { try { const r = f(); if (r && r.resume){ handlers["*"](r); setImmediate(() => go(() => r.resume())); } else ok(r); } catch (e){ no(e); } }; go(thunk);
});
function make(){
  const log = [], w = { n: 0 };
  return { log, w, S: createSession({ run, enter: c => log.push("enter:" + c), watching: () => w.n > 0, halt: () => { w.n = 0; log.push("halt"); }, onStart: () => log.push("start"), onEnd: s => log.push("end:" + s), onChange(){} }) };
}
test("phiên mở khi có ô chạy, đóng khi xong", () => { const { S, log } = make(); S.setBusy(true); S.setBusy(true); S.setBusy(false); assert.deepEqual(log, ["start", "end:false"]); assert.equal(S.active, false); });
test("phiên kéo dài qua thời gian camera còn điều khiển", () => {
  const { S, log, w } = make(); S.setBusy(true); w.n = 1; S.update(); S.setBusy(false); assert.deepEqual(log, ["start"]); assert.equal(S.active, true); assert.equal(S.busy, false);
  S.setBusy(true); S.setBusy(false); assert.deepEqual(log, ["start"]); w.n = 0; S.update(); assert.deepEqual(log, ["start", "end:false"]);
});
test("stop kết thúc phiên camera và ghi nhận là bị dừng; phiên sau không dính", () => {
  const { S, log, w } = make(); w.n = 1; S.update(); S.stop(); assert.deepEqual(log, ["start", "halt", "end:true"]); S.setBusy(true); S.setBusy(false); assert.equal(log.at(-1), "end:false");
});
test("đoạn đang tạm dừng không được tiếp tục sau stop", async () => {
  const { S } = make(); let ran = false; S.setBusy(true);
  const p = S.exec(() => ({ resume(){ ran = true; return 1; } }), null); S.stop();
  await assert.rejects(p, e => S.isStop(e)); assert.equal(ran, false);
});
test("đoạn chuẩn bị từ trước stop không được bắt đầu; đoạn mới sau stop thì được", async () => {
  const { S } = make(), tk = S.token(); S.stop();
  await assert.rejects(S.exec(() => 1, null, tk), e => S.isStop(e)); assert.equal(await S.exec(() => 2, null), 2);
});
test("mỗi lát Python đặt lại ô nhận kết quả", async () => {
  const { S, log } = make(); await Promise.all([S.exec(() => ({ resume: () => 1 }), "A"), S.exec(() => ({ resume: () => 1 }), "B")]);
  assert.deepEqual(log, ["enter:A", "enter:B", "enter:A", "enter:B"]);
});
