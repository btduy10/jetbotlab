"use strict";
/* =====================================================================
   Phiên chạy: nơi duy nhất biết "Python có đang điều khiển robot không" và làm cho Dừng có hiệu lực.

   Một phiên bắt đầu khi có ô chạy, kéo dài qua thời gian camera.observe còn điều khiển robot, kết thúc khi cả hai đã xong.
   Mọi đoạn Python (ô code, hàm camera, nút bấm) phải đi qua exec(). Mỗi đoạn mang thẻ của phiên lúc nó bắt đầu;
   stop() huỷ thẻ, nên đoạn đang dở (time.sleep, vòng lặp dài bị Skulpt chia nhỏ) không bao giờ được tiếp tục
   – kể cả trong try/except của học sinh, vì lỗi dừng ném ra ngoài Python.

   createSession(h):
     h.run(thunk, handlers)  → Promise (Sk.misceval.asyncToPromise)
     h.enter(cell)           gọi ngay trước mỗi lát Python: đặt ô nhận kết quả in ra
     h.watching()            còn hàm camera.observe nào không
     h.halt()                tắt động cơ, camera, hàng đợi; đánh thức các lệnh sleep
     h.onStart() / h.onEnd(stopped) / h.onChange()
   ===================================================================== */
function createSession(h){
  let token = null, busy = false, active = false, stopped = false;
  const STOP = { __stop: true };
  const S = {
    get busy(){ return busy; },          // có ô code đang chạy hoặc chờ
    get active(){ return active; },      // phiên đang mở (ô đang chạy hoặc camera đang điều khiển)
    isStop: e => !!(e && e.__stop),
    // thẻ của phiên hiện tại (tạo mới nếu thẻ cũ đã bị huỷ)
    token(){ if (!token || token.dead) token = { dead: false }; return token; },
    check(tk){ if (tk.dead) throw STOP; },
    // chạy Python dưới thẻ tk; kết quả in ra thuộc về cell (null = ô đang chạy)
    exec(thunk, cell, tk){
      tk = tk || S.token();
      return h.run(() => { S.check(tk); h.enter(cell); return thunk(); }, { "*": susp => {
        S.check(tk);
        const resume = susp.resume;
        susp.resume = function(){ S.check(tk); h.enter(cell); return resume.apply(this, arguments); };
      } });
    },
    setBusy(b){ busy = b; S.update(); },
    // gọi khi busy hoặc danh sách hàm camera thay đổi
    update(){
      const now = busy || h.watching();
      if (now && !active){ active = true; stopped = false; h.onStart(); }
      else if (!now && active){ active = false; h.onEnd(stopped); }
      h.onChange();
    },
    stop(){
      if (active) stopped = true;
      if (token) token.dead = true;
      h.halt();
      S.update();
    }
  };
  return S;
}
if (typeof module !== "undefined") module.exports = { createSession };
