"use strict";
/* =====================================================================
   Kho: nơi lưu bài trên máy (notebook, tệp của ổ đĩa ảo, bộ ảnh, mô hình), tách riêng theo chủ.
   - Chủ ("ns"): "guest" khi chưa đăng nhập, "u:<id>" khi đã đăng nhập. Chỉ thấy dữ liệu của chủ đang mở.
   - Đọc/ghi đồng bộ trên bản sao trong bộ nhớ; ghi xuống IndexedDB ngay sau đó, mỗi khoá một bản ghi riêng
     nên hai tab ghi hai tệp khác nhau không đè nhau. Tab khác nhận thay đổi qua BroadcastChannel.
   - Trước open() mọi lệnh ghi bị bỏ qua (chưa biết ghi cho ai).
   Lựa chọn giao diện (ngôn ngữ, độ rộng ngăn…) không thuộc về ai nên vẫn ở localStorage (store trong app.js).

   createKho({ cap, onChange(key), onError(kind) })   kind: "write" = ghi không được, "off" = trình duyệt không cho lưu
   ===================================================================== */
function createKho(h){
  const DB = "jetbotlab", ST = "kv", cap = h.cap || Infinity;
  let ns = null, mem = new Map(), used = 0, dbp = null, seq = 0;
  const pending = new Set(), sizeOf = v => { try { return JSON.stringify(v).length; } catch (e){ return 0; } };
  const range = n => IDBKeyRange.bound([n], [n, []]);
  function db(){
    return dbp || (dbp = new Promise((ok, no) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: ["ns", "k"] });
      r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); };
      r.onerror = () => no(r.error); r.onblocked = () => no(new Error("blocked"));
    }));
  }
  // một giao dịch; fn(store) trả về IDBRequest nếu cần kết quả
  async function tx(mode, fn){
    const d = await db();
    return new Promise((ok, no) => { const t = d.transaction(ST, mode), r = fn(t.objectStore(ST)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error || (r && r.error)); });
  }
  function write(fn){
    const p = tx("readwrite", fn).catch(e => h.onError("write", e)).finally(() => pending.delete(p));
    pending.add(p);
  }
  const bc = typeof BroadcastChannel === "function" ? new BroadcastChannel("jetbotlab-kho") : null;
  function apply(k, v){
    const old = mem.get(k); if (old) used -= old.n;
    if (v === undefined) mem.delete(k); else { const n = sizeOf(v); mem.set(k, { v, n }); used += n; }
  }
  if (bc) bc.onmessage = e => { const m = e.data; if (m.ns !== ns) return; apply(m.k, m.v); h.onChange(m.k); };
  const S = {
    get ns(){ return ns; },
    get pending(){ return pending.size > 0; },   // còn lệnh ghi chưa xong
    get usage(){ return used; },
    get cap(){ return cap; },
    // mở kho của một chủ. Gọi chồng nhau thì lần gọi sau cùng thắng.
    async open(name){
      const my = ++seq; await S.flush();
      let recs = []; try { recs = await tx("readonly", s => s.getAll(range(name))); } catch (e){ h.onError("off", e); }
      if (my !== seq) return false;
      ns = name; mem = new Map(); used = 0; for (const r of recs) apply(r.k, r.v);
      return true;
    },
    get(k){ const r = mem.get(k); return r ? r.v : undefined; },
    has: k => mem.has(k),
    keys: prefix => [...mem.keys()].filter(k => k.startsWith(prefix || "")),
    // trả về false nếu vượt giới hạn dung lượng
    set(k, v){
      if (ns === null) return true;
      const old = mem.get(k); if (used - (old ? old.n : 0) + sizeOf(v) > cap) return false;
      apply(k, v); const rec = { ns, k, v }; write(s => s.put(rec)); if (bc) bc.postMessage(rec);
      return true;
    },
    del(k){ if (ns === null || !mem.has(k)) return; apply(k, undefined); const key = [ns, k]; write(s => s.delete(key)); if (bc) bc.postMessage({ ns, k }); },
    flush: () => Promise.all([...pending]),
    // kho của chủ khác (chuyển dữ liệu khách vào tài khoản, dữ liệu bản cũ vào kho khách)
    read: async name => (await tx("readonly", s => s.getAll(range(name)))).map(r => [r.k, r.v]),
    putAll: (name, pairs) => tx("readwrite", s => { for (const [k, v] of pairs) s.put({ ns: name, k, v }); }),
    clear: name => tx("readwrite", s => { s.delete(range(name)); })
  };
  return S;
}
