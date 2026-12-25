"use strict";
// Trang Giáo viên: lớp học, học sinh, giao bài. Dùng chung $, esc, api, toast, msg, show, VIEWS, DATA của admin.js.
// Bài mẫu (lessons.js) kèm bản sửa của giáo viên (DATA.builtin): tên đang dùng
const builtinTitle = l => (DATA.builtin && DATA.builtin[l.id] && DATA.builtin[l.id].title) || l.title;
const builtinList = () => LESSONS.map(l => [l.id, builtinTitle(l)]);
VIEWS.push("vClasses", "vClass");
const TC = { classes: [], cls: null, sub: "members" };
const fmtDate = d => d ? new Date(d).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
const toLocalInput = d => { if (!d) return ""; const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };
const fromLocalInput = v => v ? new Date(v).toISOString() : null;
function lessonTitle(id){
  const b = builtinList().find(x => x[0] === id); if (b) return b[1];
  const c = DATA.lessons.find(l => "c-" + l.id === id); return c ? c.title : id;
}
window.TEACHER_TABS = { classes: () => { show("vClasses"); loadClasses(); } };

/* ---------- danh sách lớp ---------- */
async function loadClasses(){
  const el = $("#classList");
  try {
    TC.classes = (await api("/api/class?a=classes")).classes;
    el.innerHTML = TC.classes.length ? TC.classes.map(c => `<div class="row${c.archived ? " off" : ""}" data-id="${c.id}">
      <div><b><button type="button" class="open" data-a="open">${esc(c.name)}</button>${c.archived ? '<span class="badge">đã lưu trữ</span>' : ""}<span class="badge code">${esc(c.join_code || "")}</span></b>
      <div class="a-meta">${c.members} học sinh · ${c.assignments} bài được giao${ME_USER.role === "admin" && !c.mine ? " · GV " + esc(c.teacher_email) : ""}${(c.teachers || []).length ? " · GV dạy: " + esc(c.teachers.join(", ")) : ""}${ME_USER.role !== "admin" && !c.mine ? " · được admin phân công" : ""}${c.note ? " · " + esc(c.note) : ""}</div></div>
      <div class="acts"><button data-a="rename">Đổi tên</button><button data-a="archive">${c.archived ? "Bỏ lưu trữ" : "Lưu trữ"}</button>${canDelClass(c) ? '<button data-a="del" class="danger">Xoá</button>' : ""}</div></div>`).join("") : '<div class="empty">Chưa có lớp nào. Nhập tên lớp ở trên để tạo.</div>';
    if (!TC.classes.length) openForm("fClass");
  } catch (e){ el.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
$("#fClass").addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target;
  try { const j = await api("/api/class?a=classes", { method: "POST", body: JSON.stringify({ name: f.elements.name.value, note: f.elements.note.value }) }); f.reset(); openForm("fClass", false); toast("Đã tạo lớp"); await loadClasses(); openClass(j.id); }
  catch (x){ toast(x.message); }
});
// cả thẻ lớp bấm được (nút tên phủ kín thẻ bằng CSS); các nút Đổi tên / Lưu trữ / Xoá nằm trên lớp phủ
$("#classList").addEventListener("click", async e => {
  const b = e.target.closest("button[data-a]"); if (!b) return;
  const c = TC.classes.find(x => x.id === +b.closest(".row").dataset.id), a = b.dataset.a; if (!c) return;
  if (a === "open") return openClass(c.id);
  if (await (a === "rename" ? renameClass : a === "archive" ? archiveClass : deleteClass)(c)) loadClasses();
});
const canDelClass = c => ME_USER.role === "admin" || c.mine;   // giáo viên được phân công không xoá lớp
const saveClass = (c, ch) => api("/api/class?a=class_edit", { method: "POST", body: JSON.stringify({ id: c.id, name: c.name, note: c.note, archived: c.archived, ...ch }) });
async function renameClass(c){
  const name = (prompt("Tên lớp mới", c.name) || "").trim(); if (!name || name === c.name) return false;
  try { await saveClass(c, { name }); c.name = name; toast("Đã đổi tên"); return true; } catch (x){ toast(x.message); return false; }
}
async function archiveClass(c){
  try { await saveClass(c, { archived: !c.archived }); c.archived = !c.archived; toast(c.archived ? "Đã lưu trữ lớp" : "Đã bỏ lưu trữ"); return true; } catch (x){ toast(x.message); return false; }
}
async function deleteClass(c){
  if (!confirm(`Xoá lớp "${c.name}" (mã ${c.join_code || "—"} · ${c.members} học sinh · ${c.assignments} bài được giao)?\nToàn bộ danh sách học sinh, bài được giao, bài làm và điểm của lớp sẽ bị xoá vĩnh viễn.`)) return false;
  try { await api("/api/class?a=classes&id=" + c.id, { method: "DELETE" }); toast("Đã xoá lớp"); return true; } catch (x){ toast(x.message); return false; }
}

/* ---------- một lớp ---------- */
async function openClass(id){
  if (!TC.classes.length) TC.classes = (await api("/api/class?a=classes")).classes;
  TC.cls = TC.classes.find(c => c.id === id); if (!TC.cls) return toast("Không có lớp này");
  $("#clsName").textContent = $("#clsNav").textContent = TC.cls.name; $("#clsArchive").textContent = TC.cls.archived ? "Bỏ lưu trữ" : "Lưu trữ lớp";
  $("#clsDelete").hidden = !canDelClass(TC.cls);
  show("vClass"); renderClsBox(); subTab(TC.sub);
}
/* ---------- mã lớp + lưu ảnh trên Google Drive ---------- */
const joinLink = c => location.origin + "/?join=" + c.join_code;
async function copyText(text, ok){
  try { await navigator.clipboard.writeText(text); toast(ok); }
  catch (e){ const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); toast(ok); } catch (x){ prompt("Sao chép", text); } ta.remove(); }
}
function renderClsBox(){
  const el = $("#clsBox"), c = TC.cls;
  const co = ME_USER.role !== "admin" && !c.mine;
  const drive = co ? `<span class="muted">Lớp do ${esc(c.teacher_email)} tạo, admin phân công bạn dạy. Ảnh học sinh nộp lưu trong Google Drive của người tạo lớp.</span>`
    : ME_USER.drive
    ? `<span class="ok">✓ Đã kết nối Google Drive</span>${c.drive_link ? ` · <a href="${esc(c.drive_link)}" target="_blank" rel="noopener">Thư mục ảnh của lớp ↗</a>` : ""}${ME_USER.driveLink ? ` · <a href="${esc(ME_USER.driveLink)}" target="_blank" rel="noopener">Thư mục gốc ↗</a>` : ""}`
    : `<span class="muted">Kết nối Google Drive để học sinh nộp được ảnh (lưu trong Drive của bạn).</span> <a class="btn" href="/api/auth?a=google&amp;drive=1&amp;next=${encodeURIComponent("/admin?tab=classes")}">Kết nối Google Drive</a>`;
  // mã lớp ngay cạnh tên lớp (bấm để chép); mời / khoá / đổi mã trong menu "Mời học sinh ▾"
  $("#clsCode").textContent = c.join_code || "——"; $("#clsCode").onclick = () => copyText(c.join_code, "Đã chép mã lớp " + c.join_code);
  el.innerHTML = `<div class="joinbox"><span class="bar-lbl">Mã lớp</span><b class="jcode">${esc(c.join_code || "——")}</b></div>
    <p class="muted">Học sinh mở link mời, hoặc vào trang học → <b>Vào lớp</b> → nhập mã.</p>
    <div class="menu-acts"><button class="btn primary" id="jcCopyLink">Chép link mời</button><button class="btn" id="jcCopyCode">Chép mã</button><button class="btn ghost" id="jcReset">Đổi mã</button></div>
    <label class="check"><input type="checkbox" id="jcOpen"${c.join_open !== false ? " checked" : ""}> Cho học sinh tự vào lớp</label>`;
  $("#filesDrive").innerHTML = drive;   // Google Drive dùng cho ảnh / tài liệu → để ở tab Tài liệu
  $("#jcCopyLink").onclick = () => copyText(joinLink(c), "Đã chép link mời: " + joinLink(c));
  $("#jcCopyCode").onclick = () => copyText(c.join_code, "Đã chép mã lớp " + c.join_code);
  $("#jcOpen").onchange = async e => { try { const j = await api("/api/class?a=class_code", { method: "POST", body: JSON.stringify({ class: c.id, open: e.target.checked }) }); c.join_open = j.join_open; toast(j.join_open ? "Học sinh có thể tự vào lớp bằng mã" : "Đã khoá: học sinh không tự vào lớp được nữa"); } catch (x){ e.target.checked = !e.target.checked; toast(x.message); } };
  $("#jcReset").onclick = async () => { if (!confirm("Đổi mã lớp? Mã và link mời cũ sẽ không dùng được nữa (học sinh đã vào lớp vẫn giữ nguyên).")) return;
    try { const j = await api("/api/class?a=class_code", { method: "POST", body: JSON.stringify({ class: c.id, reset: true }) }); c.join_code = j.join_code; renderClsBox(); toast("Mã lớp mới: " + j.join_code); } catch (x){ toast(x.message); } };
}
function subTab(s){
  TC.sub = s; $$("#clsTabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.sub === s)); window.scrollTo(0, 0);
  $$("#vClass .subpane").forEach(p => p.hidden = p.dataset.sub !== s);
  if (s === "members") loadMembers(); else if (s === "assign") loadAssignments(); else if (window.CLASS_SUBTABS && CLASS_SUBTABS[s]) CLASS_SUBTABS[s](TC.cls);
}
$("#clsTabs").addEventListener("click", e => { const b = e.target.closest("button[data-sub]"); if (b) subTab(b.dataset.sub); });
$("#clsBack").onclick = () => { show("vClasses"); loadClasses(); };
$("#clsArchive").onclick = async () => { if (await archiveClass(TC.cls)) openClass(TC.cls.id); };
$("#clsRename").onclick = async () => { if (await renameClass(TC.cls)) $("#clsName").textContent = $("#clsNav").textContent = TC.cls.name; };
$("#clsDelete").onclick = async () => { if (await deleteClass(TC.cls)){ TC.classes = []; show("vClasses"); loadClasses(); } };

/* ---------- học sinh ---------- */
async function loadMembers(){
  const el = $("#memberList");
  try {
    const m = (await api("/api/class?a=members&class=" + TC.cls.id)).members;
    $("#memberCount").textContent = m.length ? `${m.length} học sinh · ${m.filter(x => x.joined).length} đã đăng nhập` : "";
    if (!m.length) openForm("fMembers");
    el.innerHTML = m.length ? `<table class="tbl"><thead><tr><th class="stt">STT</th><th>Họ tên</th><th>Email</th><th>Nhóm</th><th>Tài khoản</th><th></th></tr></thead><tbody>`
      + m.map((x, i) => `<tr data-email="${esc(x.email)}"><td class="stt">${i + 1}</td><td><input class="cell-in" data-f="name" value="${esc(x.name)}" aria-label="Họ tên"></td><td>${esc(x.email)}</td>
        <td><input class="cell-in sm" data-f="group" value="${esc(x.group)}" placeholder="—" aria-label="Nhóm"></td>
        <td>${x.joined ? '<span class="ok">✓ đã vào lớp</span>' : '<span class="muted">chưa đăng nhập</span>'}</td>
        <td><button class="linkbtn danger" data-a="del">Xoá</button></td></tr>`).join("") + "</tbody></table>" : `<div class="empty">Lớp chưa có học sinh. Gửi <b>link mời</b> hoặc <b>mã lớp ${esc(TC.cls.join_code || "")}</b> cho học sinh, hoặc dán danh sách email ở trên.</div>`;
  } catch (e){ el.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
$("#fMembers").addEventListener("submit", async e => {
  e.preventDefault(); const ta = e.target.elements.text;
  try { const j = await api("/api/class?a=members", { method: "POST", body: JSON.stringify({ class: TC.cls.id, text: ta.value }) }); ta.value = ""; openForm("fMembers", false); toast(`Đã thêm ${j.added} học sinh` + (j.skipped.length ? `. Bỏ qua ${j.skipped.length} em đang ở lớp khác: ${j.skipped.slice(0, 3).map(x => x.email + " (" + x.class + ")").join(", ")}${j.skipped.length > 3 ? "…" : ""}` : "")); loadMembers(); }
  catch (x){ toast(x.message); }
});
$("#memberList").addEventListener("change", async e => {
  const inp = e.target.closest(".cell-in"); if (!inp) return;
  const tr = inp.closest("tr"), get = f => tr.querySelector(`[data-f=${f}]`).value;
  try { await api("/api/class?a=member_edit", { method: "POST", body: JSON.stringify({ class: TC.cls.id, email: tr.dataset.email, name: get("name"), group: get("group") }) }); toast("Đã lưu"); }
  catch (x){ toast(x.message); }
});
$("#memberList").addEventListener("click", async e => {
  const b = e.target.closest("button[data-a=del]"); if (!b) return;
  const email = b.closest("tr").dataset.email; if (!confirm(`Xoá ${email} khỏi lớp?`)) return;
  try { await api(`/api/class?a=members&class=${TC.cls.id}&email=${encodeURIComponent(email)}`, { method: "DELETE" }); loadMembers(); } catch (x){ toast(x.message); }
});

/* ---------- tiến độ & chấm bài ---------- */
window.CLASS_SUBTABS = Object.assign(window.CLASS_SUBTABS || {}, { progress: loadProgress });
// one: id bài đang chấm ("" = bảng tổng quan mọi bài); filter: lọc học sinh theo trạng thái; edit: { sid, … } em đang được chấm tay
const PG = { d: null, cls: null, week: "", one: "", chosen: false, filter: "all", edit: null, fresh: new Map(), since: null, sig: "", act: Date.now(), timer: 0, busy: false };
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m])/2; };
const subKey = (aid, email) => aid + "|" + email;
const subMap = () => new Map(PG.d.subs.map(s => [subKey(s.assignment_id, s.email), s]));
async function loadProgress(target){
  PG.el = target instanceof Element ? target : $("#progressTable");
  const el = PG.el, cid = TC.cls.id;
  if (PG.cls !== cid) Object.assign(PG, { cls: cid, d: null, week: "", one: "", chosen: false, filter: "all", edit: null, fresh: new Map() });
  let d; try { d = await api("/api/class?a=progress&class=" + cid); } catch (e){ if (!PG.d) el.innerHTML = `<div class="empty">${esc(e.message)}</div>`; pgLive(false); pgNext(5000); return; }
  if (!TC.cls || TC.cls.id !== cid) return;
  PG.d = d; PG.since = d.now; PG.sig = d.sig;
  const weeks = [...new Set(d.assignments.map(a => a.week_label || "—"))], sel = $("#pgWeek");
  sel.innerHTML = `<option value="">Tất cả các tuần</option>` + weeks.map(w => `<option>${esc(w)}</option>`).join("");
  if (weeks.includes(PG.week)) sel.value = PG.week; else PG.week = "";
  if (!PG.chosen && !PG.one) PG.one = firstToGrade();
  pgLive(true); renderProgress(); pgNext();
}
// Mở tab lần đầu: vào thẳng bài có nhiều em chờ chấm nhất (chưa ai nộp thì xem bảng tổng quan)
function firstToGrade(){
  const n = new Map(); for (const s of PG.d.subs) if (s.status === "submitted") n.set(s.assignment_id, (n.get(s.assignment_id) || 0) + (gradeState(s) === "wait" ? 1000 : 1));
  const top = [...n].sort((a, b) => b[1] - a[1])[0]; return top ? String(top[0]) : "";
}
/* ---- cập nhật trực tiếp: hỏi máy chủ mỗi giây, chỉ nhận bài vừa đổi; không ai thao tác và lớp yên 1 phút thì giãn ra 3 giây; tab bị ẩn thì dừng ---- */
const pgOn = () => TC.sub === "progress" && !$("#vClass").hidden && PG.d && TC.cls && TC.cls.id === PG.cls;
function pgNext(ms){ clearTimeout(PG.timer); if (TC.sub === "progress") PG.timer = setTimeout(pgPoll, ms || (Date.now() - PG.act < 60e3 ? 1000 : 3000)); }
function pgLive(ok){ const e = $("#pgLive"); e.classList.toggle("off", !ok); e.textContent = ok ? "Trực tiếp" : "Mất kết nối, đang thử lại…"; }
async function pgPoll(){
  if (TC.sub !== "progress" || $("#vClass").hidden) return;
  if (document.visibilityState !== "visible") return;      // quay lại tab thì visibilitychange gọi tiếp
  if (!pgOn()) return loadProgress();
  if (PG.busy) return pgNext();
  const cid = PG.cls; PG.busy = true; let j = null, err = null;
  try { j = await api(`/api/class?a=progress&class=${cid}&since=${encodeURIComponent(PG.since)}`); } catch (e){ err = e; }
  PG.busy = false;
  if (!pgOn() || PG.cls !== cid) return;
  if (err){ pgLive(false); return pgNext(5000); }
  if (j.sig !== PG.sig) return loadProgress();
  PG.since = j.now; pgLive(true);
  if (mergeSubs(j.subs)) renderProgress();
  pgNext();
}
function mergeSubs(list){
  const at = new Map(PG.d.subs.map((s, i) => [s.id, i])), names = []; let changed = false;
  for (const s of list){
    const i = at.get(s.id), old = i === undefined ? null : PG.d.subs[i];
    if (old && JSON.stringify(old) === JSON.stringify(s)) continue;
    changed = true; if (old) PG.d.subs[i] = s; else PG.d.subs.push(s);
    if (s.status === "submitted" && (!old || old.submitted_at !== s.submitted_at)){ PG.fresh.set(s.id, Date.now()); const m = PG.d.members.find(x => x.email === s.email); names.push(m && m.name || s.email); }
  }
  if (names.length){ PG.act = Date.now(); toast(names.length === 1 ? `${names[0]} vừa nộp bài` : `${names.length} em vừa nộp bài`); setTimeout(() => { if (pgOn()) renderProgress(); }, 6000); }
  return changed;
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && TC.sub === "progress" && !$("#vClass").hidden) pgNext(50); });
for (const ev of ["pointerdown", "keydown", "pointermove"]) document.addEventListener(ev, () => { PG.act = Date.now(); }, { passive: true });

// Ô "Xem một bài": danh sách bài trong tuần đang lọc; chọn một bài để chấm, hoặc xem bảng tổng quan
function fillOne(){
  const sel = $("#pgOne"); if (!sel || !PG.d) return;
  const as = PG.d.assignments.filter(a => !PG.week || (a.week_label || "—") === PG.week);
  if (!as.some(a => String(a.id) === PG.one)) PG.one = "";
  const wait = a => PG.d.subs.filter(s => s.assignment_id === a.id && gradeState(s) === "wait").length;
  const html = `<option value="">Tất cả các bài (${as.length})</option>` + as.map(a => { const n = wait(a); return `<option value="${a.id}">${esc(aName(a))}${n ? ` · ${n} chờ chấm` : ""}</option>`; }).join("");
  if (sel.dataset.html !== html && document.activeElement !== sel){ sel.innerHTML = html; sel.dataset.html = html; }
  sel.value = PG.one; sel.hidden = !as.length;
}
// Cờ gợi ý: cần hỗ trợ / có thể nâng cấp độ (theo các bài đang xem)
function studentFlags(m, as, map, med){
  const now = Date.now(); let help = [], up = 0, graded = [];
  for (const a of as){
    const s = map.get(subKey(a.id, m.email));
    if (a.due_at && new Date(a.due_at) < now && (!s || s.status !== "submitted")) help.push("quá hạn chưa nộp");
    if (s && !s.completed && s.runs_count >= 8) help.push("chạy nhiều lần chưa đạt");
    if (s && !s.completed && med.get(a.id) && s.active_seconds > 2*med.get(a.id) && s.active_seconds > 600) help.push("làm lâu hơn 2× cả lớp");
    if (s && s.total !== null) graded.push(s.total);
    if (s && s.rating === "C") help.push("xếp loại Chưa đạt");
    if (s && s.completed && s.runs_count <= Math.max(2, median(PG.d.subs.filter(x => x.assignment_id === a.id && x.completed).map(x => x.runs_count)))) up++;
  }
  const avg = graded.length ? graded.reduce((x, y) => x + y, 0)/graded.length : null;
  if (avg !== null && avg < 5) help.push("điểm TB " + avg.toFixed(1));
  const canUp = !help.length && as.length && up === as.length && (avg === null || avg >= 8);
  return { help: [...new Set(help)], up: canUp };
}
// Vẽ lại bảng mà không làm mất ô đang gõ, vị trí cuộn: khung (đầu bảng) đổi mới dựng lại, còn lại chỉ thay những dòng khác trước.
function patchTable(el, sig, head, rows, top, foot){
  let tb = el.querySelector("tbody");
  if (!tb || el.dataset.sig !== sig + head){
    el.innerHTML = `<div class="pgtop"></div><div class="tblwrap"><table class="${sig}"><thead>${head}</thead><tbody></tbody></table></div><div class="pgfoot"></div>`;
    el.dataset.sig = sig + head; tb = el.querySelector("tbody");
  }
  const set = (n, html) => { if (n._html !== html){ n.innerHTML = html; n._html = html; } };
  set(el.querySelector(".pgtop"), top); set(el.querySelector(".pgfoot"), foot);
  const have = new Map([...tb.children].map(r => [r.dataset.key, r])); let at = tb.firstChild;
  for (const [key, cls, html] of rows){
    let r = have.get(key); have.delete(key);
    if (!r){ r = document.createElement("tr"); r.dataset.key = key; }
    if (r.className !== cls) r.className = cls;
    set(r, html);
    if (r === at) at = at.nextSibling; else tb.insertBefore(r, at);
  }
  for (const r of have.values()) r.remove();
}
function renderProgress(){
  const d = PG.d, el = PG.el || $("#progressTable"); if (!d) return;
  fillOne();
  const live = el.id !== "progressTable", as = d.assignments.filter(a => (!PG.week || (a.week_label || "—") === PG.week) && (live || !PG.one || String(a.id) === PG.one));
  if (!d.members.length || !as.length){ delete el.dataset.sig; el.innerHTML = `<div class="empty">${!d.members.length ? "Lớp chưa có học sinh. Mở tab Học sinh để thêm, hoặc gửi mã lớp cho các em." : "Chưa có bài được giao trong tuần này."}</div>`; return; }
  if (!live && PG.one) renderGrading(el, as[0]); else renderMatrix(el, as, live);
}
/* ---- bảng tổng quan: học sinh × bài ---- */
function renderMatrix(el, as, live){
  const d = PG.d, map = subMap(), med = new Map(as.map(a => [a.id, median(d.subs.filter(s => s.assignment_id === a.id).map(s => s.active_seconds))]));
  const cell = (a, m) => {
    const s = map.get(subKey(a.id, m.email));
    if (!s) return `<td class="pc none" title="Chưa mở bài">—</td>`;
    const late = isLate(a, s), icon = s.completed ? "★" : s.status === "submitted" ? "✓" : "◐", cls = s.completed ? "done" : s.status === "submitted" ? "sub" : "wip";
    const cellTxt = s.cells_total ? `${s.cells_ok}/${s.cells_total} ô` : "";
    const tip = gradeTip(a, s).slice(3) + (qDetail(a, s) ? " · " : "") + `${s.status === "submitted" ? "Đã nộp" + (late ? " (muộn)" : "") : "Đang làm"} · ${s.runs_count} lần chạy · ${Math.round(s.active_seconds/60)} phút${s.cells_total ? ` · ${s.cells_ok}/${s.cells_total} ô code đã chạy${s.cells_err ? `, ${s.cells_err} ô lỗi` : ""}` : ""}${s.photos ? ` · ${s.photos} ảnh` : ""}${s.best ? ` · tốt nhất ${(s.best.reachT ?? s.best.time).toFixed(1)} s` : ""}${s.robot_verified ? " · đã kiểm chứng robot thật" : ""}${hasGrade(s) ? (s.returned_at ? " · đã trả bài" : " · chưa trả bài") : ""}`;
    return `<td class="pc ${cls}${late ? " late" : ""}${PG.fresh.has(s.id) && Date.now() - PG.fresh.get(s.id) < 5000 ? " fresh" : ""}" title="${esc(tip)}"><a href="/?review=${s.id}" target="_blank" rel="noopener"><span class="ic">${icon}</span>${hasGrade(s) ? `<b class="${s.returned_at ? "ret" : "draft"}${s.rating ? " rt rt-" + s.rating : ""}">${esc(String(gradeTxt(s)))}</b>` : ""}<small>${s.runs_count}× · ${Math.round(s.active_seconds/60)}′${cellTxt ? ` · <span class="pcc${s.cells_ok < s.cells_total || s.cells_err ? " part" : ""}">${cellTxt}</span>` : ""}${s.photos ? ` · ảnh ${s.photos}` : ""}${s.robot_verified ? " · robot thật ✓" : ""}</small></a></td>`;
  };
  const colHead = a => { const n = d.subs.filter(s => s.assignment_id === a.id && gradeState(s) === "wait").length, name = esc(aName(a)), sub = esc([a.period_label, a.due_at ? "hạn " + fmtDate(a.due_at) : ""].filter(Boolean).join(" · "));
    return `<th title="${esc(lessonTitle(a.lesson_id))}">${name}<small>${sub}</small>${live ? "" : `<button type="button" class="btn sm${n ? " primary" : " ghost"}" data-one="${a.id}">${n ? `Chấm ${n} bài` : "Xem bài này"}</button>`}</th>`; };
  const head = `<tr><th class="stt">STT</th><th>Nhóm</th><th>Học sinh</th>${as.map(colHead).join("")}<th>Gợi ý</th></tr>`;
  const rows = d.members.map((m, i) => { const f = studentFlags(m, as, map, med);
    return [m.email, "", `<td class="stt">${i + 1}</td><td class="grp">${esc(m.group || "")}</td><td><b>${esc(m.name || m.email)}</b><small>${esc(m.email)}${m.joined ? "" : " · chưa đăng nhập"}</small></td>${as.map(a => cell(a, m)).join("")}
      <td class="flags">${flagHtml(f)}</td>`]; });
  rows.push(["__sum", "sum", `<td></td><td></td><td>Tổng</td>${as.map(a => { const ss = d.subs.filter(s => s.assignment_id === a.id); return `<td>${ss.filter(s => s.status === "submitted").length}/${d.members.length} nộp · ${ss.filter(s => s.completed).length} ★</td>`; }).join("")}<td></td>`]);
  patchTable(el, "tbl prog", head, rows, "", `<p class="a-hint">— chưa mở · ◐ đang làm · ✓ đã nộp · ★ đạt tiêu chí · kết quả in <b class="draft">nghiêng</b> = chưa trả, học sinh chưa thấy. “3× · 12′ · 7/9 ô” = 3 lần chạy, 12 phút, 7 trên 9 ô code đã chạy được. Bấm vào ô để xem code của em đó.</p>`);
}
const flagHtml = f => (f.help.length ? `<span class="flag help" title="${esc(f.help.join(", "))}">Cần hỗ trợ</span>` : "") + (f.up ? '<span class="flag up">Có thể nâng cấp độ</span>' : "");

/* ---- kết quả bài làm: xếp loại (bài thường) hoặc điểm /10 (bài kiểm tra) ---- */
const RATE = { T: "Tốt", K: "Khá", D: "Đạt", C: "Chưa đạt" };
const aName = a => a.title || lessonTitle(a.lesson_id);
const isLate = (a, s) => !!(s.submitted_at && a.due_at && new Date(s.submitted_at) > new Date(a.due_at));
const hasGrade = s => !!s && (s.total !== null || !!s.rating);
const gradeTxt = s => !s ? "" : s.rating ? RATE[s.rating] || "" : s.total !== null ? s.total : "";
const gradeTip = (a, s) => { const q = qDetail(a, s); return q ? " · " + q.map((v, i) => "C" + (i + 1) + " " + vn(v)).join(" · ") : ""; };
// none chưa mở · doing đang làm · wait chờ chấm (vừa nộp, hoặc nộp lại sau khi đã chấm) · graded đã chấm, chưa trả · returned đã trả
const resubmitted = s => hasGrade(s) && s.submitted_at && new Date(s.submitted_at) > new Date(s.graded_at);
const gradeState = s => !s ? "none" : resubmitted(s) ? "wait" : hasGrade(s) ? (s.returned_at ? "returned" : "graded") : s.status === "submitted" ? "wait" : "doing";
// điểm theo câu: "1,5; 2; 2; 3; 1,5" → [1.5, 2, 2, 3, 1.5]; hiện số kiểu Việt (dấu phẩy)
const parseQ = s => String(s || "").replace(/,/g, ".").split(/[;|/\s]+/).filter(Boolean).map(Number);
const vn = n => String(+(+n).toFixed(2)).replace(".", ",");
const qDetail = (a, s) => a && a.grading === "questions" && s && s.scores && Array.isArray(s.scores.q) ? s.scores.q : null;
const critOf = a => { const c = DATA.lessons.find(l => "c-" + l.id === a.lesson_id); return c ? c.criteria : LESSONS.some(l => l.id === a.lesson_id) ? builtinView(a.lesson_id).criteria : null; };
const suggest = (a, s) => proposeGrade(s, critOf(a), a.grading, a.q_max);
const suggestBody = (a, g) => a.grading === "rating" ? { rating: g.rating } : { scores: g.scores };
/* ---- AI chấm thử: lần lượt từng bài vì gói miễn phí giới hạn theo phút; kết quả lưu ngay nên đóng trang giữa chừng không mất bài đã chấm ---- */
const AIQ = { aid: 0, i: 0, n: 0, msg: "", stop: false, sid: 0, left: new Set(), done: null };   // sid: đang chấm · left: đang xếp hàng · done: { aid, text } báo kết quả lượt vừa xong
const SPIN = '<span class="spin" aria-hidden="true"></span>';
const aiTodo = a => PG.d.subs.filter(s => s.assignment_id === a.id && gradeState(s) === "wait" && (!s.ai || s.ai.more) && PG.d.members.some(m => m.email === s.email));
const lessonCells = id => { const c = DATA.lessons.find(l => "c-" + l.id === id), v = c || (LESSONS.some(l => l.id === id) ? builtinView(id) : null); return v && Array.isArray(v.cells) ? v.cells.map(x => [x[0], x[1]]) : []; };
const aiSay = msg => { AIQ.msg = msg; if (pgOn()) renderProgress(); };
async function aiRun(a, subs, force){
  if (AIQ.aid) return toast("AI đang chấm bài khác, chờ xong hoặc bấm Dừng");
  Object.assign(AIQ, { aid: a.id, i: 0, n: subs.length, stop: false, msg: "", done: null, left: new Set(subs.map(s => s.id)) }); const lesson = lessonCells(a.lesson_id); let ok = 0, end = ""; const bad = [];
  for (const s of subs){
    if (AIQ.stop) break; AIQ.i++; AIQ.sid = s.id; AIQ.left.delete(s.id); aiSay("");
    try {
      for (let k = 0; ; k++){
        const j = await api("/api/class?a=ai_grade", { method: "POST", body: JSON.stringify({ submission: s.id, lesson, force: force && k === 0 }) });
        // điểm vào ngay ô của em đó, không chờ nhịp cập nhật kế
        if (j.ai && pgOn()){ const x = PG.d.subs.find(y => y.id === s.id); if (x){ x.ai = j.ai; if (!j.wait) PG.fresh.set(s.id, Date.now()); } }
        if (!j.wait){ if (!j.ai) continue; ok++; break; }
        if (j.day){ end = "Hết lượt AI miễn phí hôm nay. Các bài còn lại chấm tiếp vào ngày mai, hoặc chấm tay."; break; }
        if (k >= 6){ bad.push("chờ hạn mức quá lâu"); break; }
        aiSay(`chờ hạn mức miễn phí khoảng ${j.wait} giây`);
        for (let t = 0; t <= j.wait && !AIQ.stop; t++) await new Promise(r => setTimeout(r, 1000));
        if (AIQ.stop) break; aiSay("");
      }
    } catch (e){ if (e.status === 400 && /GROQ_API_KEY/.test(e.message) || e.status === 401 || e.status === 403){ end = e.message; break; } bad.push(e.message); }
    if (end) break;
  }
  const full = ok === subs.length, text = `${full ? "AI đã chấm xong" : AIQ.stop ? "Đã dừng, AI chấm được" : "AI chấm được"} ${full ? ok : ok + "/" + subs.length} bài lúc ${clock(Date.now())}.${end ? " " + end : bad.length ? " Lỗi: " + bad[0] + "." : ""}`;
  Object.assign(AIQ, { aid: 0, sid: 0, left: new Set(), done: { aid: a.id, text, ok: full } }); if (pgOn()){ renderProgress(); await pgNow(); }
  toast(text);
}
const resBadge = (rating, total, cls = "") => rating ? `<b class="res rt-${rating} ${cls}">${RATE[rating]}</b>` : `<b class="res ${total < 5 ? "rt-C" : ""} ${cls}">${vn(total)}<small>/10</small></b>`;
const clock = t => { const x = new Date(t), hm = x.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }); return x.toDateString() === new Date().toDateString() ? hm : hm + " " + x.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }); };
function whyTxt(a, s, g){
  const st = s.auto_stats || {}, w = [];
  if (!s.runs_count && !st.ok) return "chưa chạy ô code nào";
  if (g.ai) w.push(g.ai.map(x => `${x.name} ${vn(x.total)}`).join(" · "));
  if (critOf(a)) w.push(s.completed ? "đạt tiêu chí sa bàn" : s.best && s.best.reached ? "tới đích, chưa đủ tiêu chí" : "chưa tới đích");
  if (st.total) w.push(`${st.ok}/${st.total} ô code chạy được`);
  if (s.cells_err) w.push(`${s.cells_err} ô lỗi`);
  if (a.grading === "questions") w.push(g.byQuestion ? g.scores.q.map((v, i) => `C${i + 1} ${vn(v)}`).join(" · ") : "không tách được từng câu, chia theo tỉ lệ ô chạy được");
  if (a.grading === "score") w.push(`${vn(g.scores.task)} + ${vn(g.scores.optim)} + ${vn(g.scores.code)}`);
  return w.join(" · ");
}
/* ---- chấm một bài: mỗi em một dòng, máy đề xuất → giáo viên duyệt hoặc chấm tay → trả ---- */
const okAuto = (a, s) => { if (draftOf(s) !== null) return true; const w = suggest(a, s).warn; return !(w && w.length); };
// Điểm gợi ý sửa ngay tại chỗ: PG.draft giữ giá trị đang sửa (theo lần nộp) để bảng tự cập nhật không làm mất
const draftOf = s => { const d = (PG.draft || (PG.draft = new Map())).get(s.id); return d && d.at === s.submitted_at ? d.v : null; };
const sugInput = (a, s, m, g) => a.grading === "rating"
  ? `<select class="res gedit rt-${g.rating}" data-draft="${s.id}" data-def="${g.rating}" aria-label="Xếp loại cho ${esc(m.name || m.email)}">${Object.entries(RATE).map(([k, v]) => `<option value="${k}"${k === g.rating ? " selected" : ""}>${v}</option>`).join("")}</select>`
  : `<label class="res gedit${g.total < 5 ? " rt-C" : ""}" title="Bấm để sửa điểm, Enter để chấm"><input type="text" inputmode="decimal" maxlength="5" data-draft="${s.id}" data-def="${vn(g.total)}" value="${vn(g.total)}" aria-label="Điểm cho ${esc(m.name || m.email)}"><small>/10</small></label>`;
// Nội dung gửi khi bấm Chấm: chưa sửa thì theo điểm gợi ý, đã sửa thì theo giáo viên. Trả về null nếu gõ sai.
function gradeBody(a, s){
  const g = suggest(a, s), v = draftOf(s), base = { submission: s.id, auto: true, comment: s.comment || g.comment || "" };
  if (v === null) return Object.assign(base, suggestBody(a, g));
  if (a.grading === "rating") return Object.assign(base, { auto: false, rating: v });
  const n = Number(v.trim().replace(",", ".")); return v.trim() && n >= 0 && n <= 10 ? Object.assign(base, { auto: false, total: n }) : null;
}
const BAD_SCORE = "Điểm phải là số từ 0 đến 10";
function renderGrading(el, a){
  const d = PG.d, map = subMap(), med = new Map([[a.id, median(d.subs.filter(s => s.assignment_id === a.id).map(s => s.active_seconds))]]);
  const list = d.members.map((m, i) => { const s = map.get(subKey(a.id, m.email)); return { m, i, s, st: gradeState(s) }; });
  const n = k => list.filter(x => k === "all" || (k === "todo" ? x.st === "none" || x.st === "doing" : x.st === k)).length;
  const F = [["all", "Cả lớp"], ["todo", "Chưa nộp"], ["wait", "Chờ chấm"], ["graded", "Đã chốt, chưa trả"], ["returned", "Đã trả bài"]];
  const wait = list.filter(x => x.st === "wait" && !hasGrade(x.s)), auto = wait.filter(x => okAuto(a, x.s)).length, look = wait.length - auto, todo = aiTodo(a).length, on = AIQ.aid === a.id, ret = list.filter(x => hasGrade(x.s) && !x.s.returned_at).length;
  const fin = AIQ.done && AIQ.done.aid === a.id && !on ? AIQ.done : null;
  const top = `<div class="pgstats" role="group" aria-label="Lọc học sinh">${F.map(([k, t]) => `<button type="button" class="k-${k}" data-f="${k}" aria-pressed="${PG.filter === k}"><b>${n(k)}</b><span>${t}</span></button>`).join("")}</div>
    ${on ? `<div class="aibar" role="status">${SPIN}<div><b>AI đang chấm ${AIQ.i}/${AIQ.n}</b> <span class="muted">${esc(AIQ.msg || nameOf(AIQ.sid))}</span><progress max="${AIQ.n}" value="${AIQ.i - 1}"></progress></div></div>` : fin ? `<div class="aibar ${fin.ok ? "ok" : "part"}" role="status"><b>${fin.ok ? "✓ " : ""}${esc(fin.text)}</b><button type="button" class="btn ghost sm" data-act="aiclose">Đóng</button></div>` : ""}
    <div class="pgacts"><span class="muted">${on ? "Giữ trang này mở. Chấm xong em nào, điểm hiện ngay ở ô của em đó." : look ? `${look} bài cần thầy/cô xem kỹ, không chốt hàng loạt.${auto ? ` ${auto} bài chốt được ngay theo điểm đề xuất.` : ""}` : auto ? `Có điểm đề xuất cho ${auto} bài. Kiểm tra từng em, sửa điểm nếu cần rồi bấm Chốt.` : ret ? "Đã chốt điểm các bài đã nộp. Trả bài để học sinh thấy kết quả." : n("returned") && !n("wait") ? "Đã trả hết các bài đã chốt. Có phúc khảo thì bấm Phúc khảo ở em đó." : "Học sinh nộp bài là hiện ở đây ngay, không cần tải lại trang."}</span>
      <button type="button" class="btn ghost" data-act="guide">Tiêu chí cho AI${a.ai_guide ? " ✓" : ""}</button>${on ? `<button type="button" class="btn" data-act="aistop"${AIQ.stop ? " disabled" : ""}>Dừng AI</button>` : `<button type="button" class="btn" data-act="aiall"${todo && !AIQ.aid ? "" : " disabled"}>AI chấm (${todo})</button>`}<button type="button" class="btn${auto && !on ? " primary" : ""}" data-act="autoall"${auto && !on ? "" : " disabled"}>✓ Chốt tất cả (${auto})</button><button type="button" class="btn${!auto && ret ? " primary" : ""}" data-act="retall"${ret ? "" : " disabled"}>Trả tất cả (${ret})</button></div>`;
  const head = `<tr><th class="stt">STT</th><th>Học sinh</th><th>Bài làm<small>${esc(aName(a))}${a.due_at ? " · hạn " + esc(fmtDate(a.due_at)) : ""}</small></th><th>Điểm gợi ý</th><th>Điểm chốt của giáo viên</th><th>Trả bài</th></tr>`;
  const rows = [];
  for (const { m, i, s, st } of list){
    const editing = PG.edit && s && PG.edit.sid === s.id;
    if (!editing && PG.filter !== "all" && !(PG.filter === "todo" ? st === "none" || st === "doing" : st === PG.filter)) continue;
    const g = s && (s.status === "submitted" || s.auto_stats) ? suggest(a, s) : null, late = s && isLate(a, s);
    const pill = { none: ["none", "Chưa mở bài"], doing: ["doing", "Đang làm"] }[st] || ["sub" + (late ? " late" : ""), s.status === "submitted" ? `${resubmitted(s) ? "Nộp lại" : "Đã nộp"} ${clock(s.submitted_at)}${late ? " · muộn" : ""}` : "Đang làm"];
    const work = `<span class="pill ${pill[0]}">${pill[1]}</span>` + (s ? `${s.completed ? '<span class="pill star">★ Đạt tiêu chí</span>' : ""}<small>${s.runs_count} lần chạy · ${Math.round(s.active_seconds/60)} phút${s.cells_total ? ` · <span class="pcc${s.cells_ok < s.cells_total || s.cells_err ? " part" : ""}">${s.cells_ok}/${s.cells_total} ô</span>` : ""}${s.photos ? ` · ${s.photos} ảnh` : ""}${s.robot_verified ? " · robot thật ✓" : ""} · <a href="/?review=${s.id}" target="_blank" rel="noopener">Xem bài ↗</a></small>` : "");
    const canAuto = st === "wait";
    rows.push([m.email, `s-${st}${editing ? " editing" : ""}${s && PG.fresh.has(s.id) && Date.now() - PG.fresh.get(s.id) < 5000 ? " fresh" : ""}`,
      `<td class="stt">${i + 1}</td><td><b>${esc(m.name || m.email)}</b><small>${esc([m.group, m.email].filter(Boolean).join(" · "))}${m.joined ? "" : " · chưa đăng nhập"}</small>${flagHtml(studentFlags(m, [a], map, med))}</td>
      <td class="work">${work}</td>
      <td class="sug">${g && s.status === "submitted" ? `<div class="line">${canAuto ? sugInput(a, s, m, g) : resBadge(a.grading === "rating" ? g.rating : null, g.total, "soft")}${canAuto ? `<button type="button" class="btn sm" data-act="auto" data-sid="${s.id}">✓ Chốt</button>` : ""}</div>${AIQ.sid === s.id ? `<span class="pill airun">${SPIN}AI đang chấm…</span>` : AIQ.left.has(s.id) ? `<span class="pill">Chờ AI chấm</span>` : ""}${g.warn && g.warn.length ? `<span class="pill look">Cần xem kỹ: ${esc(g.warn.join(", "))}</span>` : g.ai ? `<span class="pill aiok">Hai AI khớp nhau</span>` : ""}<small>${esc(whyTxt(a, s, g))}</small>${g.ai ? `${g.comment ? `<small>Nhận xét: ${esc(g.comment)}</small>` : ""}<details><summary>Vì sao?</summary>${g.ai.map(x => `<p><b>${esc(x.name)}:</b> ${esc(x.reason)}</p>`).join("")}${canAuto ? `<button type="button" class="btn ghost sm" data-act="aione" data-sid="${s.id}">Cho AI chấm lại</button>` : ""}</details>` : ""}` : `<span class="muted">${st === "none" ? "—" : "chờ em nộp"}</span>`}</td>
      <td class="mine">${s ? `<div class="line">${hasGrade(s) ? resBadge(s.rating, s.total) : ""}<button type="button" class="btn ghost sm" data-act="edit" data-sid="${s.id}" aria-expanded="${!!editing}">${appeal(s) ? "Phúc khảo" : hasGrade(s) ? "Sửa" : "Chấm tay"}</button></div>${hasGrade(s) ? `<small>${resubmitted(s) ? "chấm trước khi em nộp lại" : s.auto ? "theo điểm đề xuất" : "chấm tay"}${esc(gradeTip(a, s))}${s.comment ? " · có nhận xét" : ""}</small>${chgHtml(s)}` : ""}` : `<span class="muted">—</span>`}</td>
      <td class="give">${hasGrade(s) ? s.returned_at ? `<span class="pill ret">✓ Đã trả ${clock(s.returned_at)}</span>` : `<button type="button" class="btn sm" data-act="ret" data-sid="${s.id}">Trả bài</button>` : `<span class="muted">—</span>`}</td>`]);
    if (editing) rows.push(["edit" + s.id, "editrow", editForm(a, s, m, g)]);
  }
  if (!rows.length) rows.push(["__none", "", `<td colspan="6"><div class="empty">Không có em nào ở mục “${F.find(f => f[0] === PG.filter)[1]}”.</div></td>`]);
  const foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.draft : null;
  patchTable(el, "tbl prog one", head, rows, top, `<p class="a-hint">Khi chưa bấm “AI chấm”, máy đề xuất chỉ dựa vào kết quả chạy thật (tiêu chí sa bàn, số ô code chạy được, thời gian). “AI chấm” cho hai AI đọc code và chấm độc lập, khoảng 1 bài mỗi phút; họ tên học sinh được ẩn trước khi gửi. Học sinh chỉ thấy kết quả sau khi thầy/cô trả bài.</p>`);
  for (const x of el.querySelectorAll("[data-draft]")){
    const s = d.subs.find(y => y.id === +x.dataset.draft), v = s ? draftOf(s) : null; if (v !== null && x.value !== v) x.value = v; markDraft(x);
    if (foc === x.dataset.draft && document.activeElement !== x) x.focus({ preventScroll: true });
  }
}
const nameOf = sid => { const s = PG.d.subs.find(x => x.id === sid), m = s && PG.d.members.find(x => x.email === s.email); return m ? m.name || m.email : ""; };
// Bài đã trả (em không nộp lại sau đó) mà sửa điểm = phúc khảo: phải ghi lý do, lưu điểm cũ → điểm mới
const appeal = s => hasGrade(s) && !!s.returned_at && !resubmitted(s);
const chgTxt = c => `${c.or ? RATE[c.or] : vn(c.ot)} → ${c.nr ? RATE[c.nr] : vn(c.nt)}`;
const chgHtml = s => { const h = s.changes || []; return h.length ? `<details class="chg"><summary>Đã điều chỉnh ${esc(chgTxt(h[h.length - 1]))}</summary>${h.map(c => `<p><b>${esc(chgTxt(c))}</b> · ${esc(clock(c.at))}${c.by ? " · " + esc(c.by) : ""}<br>Lý do: ${esc(c.why)}</p>`).join("")}</details>` : ""; };
function markDraft(x){
  const box = x.closest(".gedit"), ch = x.value !== x.dataset.def; box.classList.toggle("changed", ch);
  if (x.tagName === "SELECT") for (const k in RATE) box.classList.toggle("rt-" + k, k === x.value); else box.classList.toggle("rt-C", Number(x.value.replace(",", ".")) < 5);
}
const opts = (max, step, cur) => Array.from({ length: Math.round(max/step) + 1 }, (_, i) => i*step).map(v => `<option value="${v}"${v === cur ? " selected" : ""}>${vn(v)}</option>`).join("");
// HTML của ô chấm tay chỉ phụ thuộc lúc mở (PG.edit.html), nên cập nhật trực tiếp không xoá những gì đang nhập
const onlyTotal = (a, s) => a.grading !== "rating" && s.total !== null && !(s.scores && (s.scores.q || s.scores.task !== undefined));   // đã chấm thẳng điểm tổng
function editForm(a, s, m, g){
  if (PG.edit.html) return PG.edit.html;
  g = g || suggest(a, s); const cur = hasGrade(s) ? s : { rating: g.rating, scores: g.scores };
  const f = onlyTotal(a, s) ? `<label>Điểm (0–10)<input name="total" type="text" inputmode="decimal" maxlength="5" required value="${vn(s.total)}"></label>` : a.grading === "questions" ? (a.q_max || []).map((mx, i) => `<label>Câu ${i + 1} (0–${vn(mx)})<select name="q${i}">${opts(+mx, 0.25, (cur.scores.q || [])[i] ?? 0)}</select></label>`).join("")
    : a.grading === "score" ? [["task", "Hoàn thành nhiệm vụ", 4], ["optim", "Tối ưu đường đi, thời gian", 3], ["code", "Chất lượng code", 3]].map(([k, t, mx]) => `<label>${t} (0–${mx})<select name="${k}">${opts(mx, 0.5, cur.scores[k] ?? 0)}</select></label>`).join("")
    : `<div class="rates" role="radiogroup" aria-label="Xếp loại">${Object.entries(RATE).map(([k, v]) => `<label class="rt-${k}"><input type="radio" name="rating" value="${k}"${k === cur.rating ? " checked" : ""}>${v}</label>`).join("")}</div>`;
  return PG.edit.html = `<td colspan="6"><form class="gform" data-sid="${s.id}" data-aid="${a.id}"><b>${appeal(s) ? `Phúc khảo: ${esc(m.name || m.email)} <span class="muted">· điểm đang có ${s.rating ? RATE[s.rating] : vn(s.total) + "/10"}</span>` : `Chấm tay: ${esc(m.name || m.email)}`}</b><div class="gf">${f}${a.grading === "rating" || onlyTotal(a, s) ? "" : `<b class="gtotal"></b>`}</div>
    ${appeal(s) ? `<label class="why">Lý do điều chỉnh điểm (bắt buộc, chỉ giáo viên thấy)<textarea name="reason" rows="2" maxlength="1000" required placeholder="Ví dụ: Em phúc khảo Câu 2, chấm sót phần vòng lặp"></textarea></label>` : ""}
    <textarea name="comment" rows="2" maxlength="4000" placeholder="Nhận xét cho em (tuỳ chọn)">${esc(s.comment || !hasGrade(s) && g.comment || "")}</textarea>
    <div class="actions"><a class="muted" href="/?review=${s.id}" target="_blank" rel="noopener">Xem code của em ↗</a><span class="grow"></span><button type="button" class="btn ghost" data-act="cancel">Huỷ</button>${appeal(s) ? `<button class="btn primary" name="go" value="save">Lưu điểm phúc khảo</button>` : `<button class="btn" name="go" value="save">Chốt điểm</button><button class="btn primary" name="go" value="ret">Chốt và trả bài</button>`}</div></form></td>`;
}
const formScores = f => { const v = k => +f.elements[k].value; return f.elements.q0 ? { q: [...f.querySelectorAll("select[name^=q]")].map(x => +x.value) } : f.elements.task ? { task: v("task"), optim: v("optim"), code: v("code") } : null; };
function formTotal(f){ const t = f && f.querySelector(".gtotal"), s = t && formScores(f); if (s) t.textContent = vn((s.q || Object.values(s)).reduce((x, y) => x + y, 0)) + "/10"; }

$("#pgWeek").addEventListener("change", e => { PG.week = e.target.value; PG.edit = null; renderProgress(); });
const pickOne = id => { PG.one = id; PG.chosen = true; PG.filter = "all"; PG.edit = null; renderProgress(); };
$("#pgOne").addEventListener("change", e => { e.target.blur(); pickOne(e.target.value); });
$("#progressTable").addEventListener("focusin", e => { if (e.target.matches("input[data-draft]")) e.target.select(); });
$("#progressTable").addEventListener("input", e => {
  const x = e.target; if (!x.matches("[data-draft]")) return; const s = PG.d.subs.find(y => y.id === +x.dataset.draft); if (!s) return;
  draftOf(s); if (x.value === x.dataset.def) PG.draft.delete(s.id); else PG.draft.set(s.id, { v: x.value, at: s.submitted_at }); markDraft(x);
});
$("#progressTable").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("input[data-draft]")){ e.preventDefault(); const b = e.target.closest("tr").querySelector("[data-act=auto]"); if (b) b.click(); } });
$("#progressTable").addEventListener("change", e => formTotal(e.target.closest(".gform")));
// Lấy ngay bài vừa đổi thay vì chờ nhịp kế
const pgNow = async () => { clearTimeout(PG.timer); while (PG.busy) await new Promise(r => setTimeout(r, 40)); clearTimeout(PG.timer); return pgPoll(); };
$("#progressTable").addEventListener("click", async e => {
  const one = e.target.closest("[data-one]"); if (one) return pickOne(one.dataset.one);
  const fb = e.target.closest("[data-f]"); if (fb){ PG.filter = fb.dataset.f; return renderProgress(); }
  const b = e.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act, sid = +b.dataset.sid, a = PG.d.assignments.find(x => String(x.id) === PG.one), s = PG.d.subs.find(x => x.id === sid);
  if (act === "cancel"){ PG.edit = null; return renderProgress(); }
  if (act === "edit"){ PG.edit = PG.edit && PG.edit.sid === sid ? null : { sid }; renderProgress(); const f = $("#progressTable .gform"); if (f){ formTotal(f); (f.querySelector("input:checked") || f.querySelector("select,input")).focus({ preventScroll: true }); f.scrollIntoView({ block: "nearest" }); } return; }
  if (act === "aiclose"){ AIQ.done = null; return renderProgress(); }
  if (act === "aistop"){ AIQ.stop = true; return aiSay("đang dừng"); }
  if (act === "aiall") return aiRun(a, aiTodo(a));
  if (act === "aione") return aiRun(a, [s], true);
  if (act === "guide"){ const d = $("#aiDlg"); d.dataset.aid = a.id; $("#aiGuide").value = a.ai_guide || ""; $("#aiDlgFor").textContent = aName(a); d.showModal(); return; }
  const post = (ep, body) => api("/api/class?a=" + ep, { method: "POST", body: JSON.stringify(body) });
  if (act === "retall" && !confirm("Trả tất cả bài đã chấm của bài này? Học sinh sẽ thấy kết quả và nhận xét.")) return;
  b.disabled = true;
  try {
    if (act === "auto"){ const body = gradeBody(a, s); if (!body) throw new Error(BAD_SCORE); await post("grade", body); PG.draft.delete(sid); }
    else if (act === "ret"){ await post("return", { submission: sid }); toast("Đã trả bài"); }
    else if (act === "autoall"){
      const items = PG.d.subs.filter(x => x.assignment_id === a.id && gradeState(x) === "wait" && !hasGrade(x) && okAuto(a, x) && PG.d.members.some(m => m.email === x.email)).map(x => gradeBody(a, x)); if (items.includes(null)) throw new Error(BAD_SCORE);
      const j = await post("grade_auto", { assignment: a.id, items }); toast(`Đã chốt điểm ${j.graded} bài. Kiểm tra lại rồi bấm Trả tất cả.`);
    }
    else if (act === "retall"){ const j = await post("return", { assignment: a.id }); toast(`Đã trả bài cho ${j.returned} học sinh`); }
    await pgNow();
  } catch (x){ toast(x.message); }
  b.disabled = false;
});
$("#aiForm").addEventListener("submit", async e => {
  if (e.submitter && e.submitter.value === "cancel") return; e.preventDefault();
  const d = $("#aiDlg"), id = +d.dataset.aid, guide = $("#aiGuide").value.trim();
  try { const j = await api("/api/class?a=ai_guide", { method: "POST", body: JSON.stringify({ assignment: id, guide }) }); const a = PG.d && PG.d.assignments.find(x => x.id === id); if (a) a.ai_guide = guide; d.close(); toast(j.changed ? "Đã lưu tiêu chí. Bấm AI chấm để chấm theo tiêu chí mới." : "Tiêu chí không đổi"); if (pgOn()){ renderProgress(); await pgNow(); } }
  catch (x){ toast(x.message); }
});
$("#progressTable").addEventListener("submit", async e => {
  const f = e.target.closest(".gform"); if (!f) return; e.preventDefault();
  const ret = e.submitter && e.submitter.value === "ret", sc = formScores(f), body = { submission: +f.dataset.sid, comment: f.elements.comment.value, return: ret }; if (f.elements.reason) body.reason = f.elements.reason.value.trim();
  if (f.elements.total){ const n = Number(f.elements.total.value.trim().replace(",", ".")); if (!(n >= 0 && n <= 10)) return toast(BAD_SCORE); body.total = n; }
  else if (sc) body.scores = sc; else body.rating = f.elements.rating.value;
  f.querySelectorAll("button").forEach(x => x.disabled = true);
  try { const j = await api("/api/class?a=grade", { method: "POST", body: JSON.stringify(body) }); toast(`Đã lưu: ${j.rating ? RATE[j.rating] : vn(j.total) + "/10"}${ret ? " · đã trả bài" : ""}`); PG.edit = null; renderProgress(); await pgNow(); }
  catch (x){ toast(x.message); f.querySelectorAll("button").forEach(x => x.disabled = false); }
});
$("#pgCsv").onclick = () => {
  const d = PG.d; if (!d) return;
  const as = d.assignments.filter(a => !PG.week || (a.week_label || "—") === PG.week), map = new Map(d.subs.map(s => [subKey(s.assignment_id, s.email), s]));
  const q = v => `"${String(v === null || v === undefined ? "" : v).replace(/"/g, '""')}"`;
  const head = ["STT", "Nhóm", "Họ tên", "Email", ...as.flatMap(a => { const n = a.title || lessonTitle(a.lesson_id); return [n + " · trạng thái", n + " · lần chạy", n + " · phút", n + " · ô code đã chạy", n + " · đạt tiêu chí", n + " · kết quả", n + " · điều chỉnh (phúc khảo)", ...(a.grading === "questions" ? (a.q_max || []).map((_, i) => n + " · câu " + (i + 1)) : [])]; })];
  const lines = d.members.map((m, i) => [i + 1, m.group, m.name, m.email, ...as.flatMap(a => { const s = map.get(subKey(a.id, m.email));
    return s ? [s.status === "submitted" ? "Đã nộp" : "Đang làm", s.runs_count, Math.round(s.active_seconds/60), s.cells_total ? s.cells_ok + "/" + s.cells_total : "", s.completed ? "Có" : "Không", gradeTxt(s), (s.changes || []).map(c => `${chgTxt(c)}: ${c.why}`).join(" | "), ...(a.grading === "questions" ? (a.q_max || []).map((_, i) => (qDetail(a, s) || [])[i] ?? "") : [])] : ["Chưa mở", 0, 0, "", "Không", "", "", ...(a.grading === "questions" ? (a.q_max || []).map(() => "") : [])]; })]);
  const csv = "﻿" + [head, ...lines].map(r => r.map(q).join(",")).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `tien-do-${TC.cls.name.replace(/[^\p{L}\p{N}]+/gu, "-")}${PG.week ? "-" + PG.week.replace(/\s+/g, "-") : ""}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

/* ---------- giao bài ---------- */
function fillLessonSelect(){
  const sel = $("#asLesson"), cur = sel.value;
  const custom = DATA.lessons.map(l => `<option value="c-${esc(l.id)}">${esc(l.title)}${l.kind === "challenge" ? " (thử thách)" : ""}${l.hidden ? " · ẩn" : ""}</option>`).join("");
  sel.innerHTML = (custom ? `<optgroup label="Bài của giáo viên">${custom}</optgroup>` : "") + `<optgroup label="Bài có sẵn">${builtinList().map(([id, t]) => `<option value="${id}">${esc(t)}</option>`).join("")}</optgroup>`;
  if (cur) sel.value = cur;
}
// Ngày mở mặc định là lúc này (giáo viên sửa nếu muốn mở muộn hơn)
function defaultOpenAt(force){ const f = $("#fAssign"); if (force || !f.elements.open_at.value) f.elements.open_at.value = toLocalInput(new Date()); }
async function loadAssignments(){
  defaultOpenAt(false);
  fillLessonSelect(); checkAssign();
  const el = $("#assignList");
  try {
    const list = (await api("/api/class?a=assignments&class=" + TC.cls.id)).assignments;
    if (!list.length){ el.innerHTML = '<div class="empty">Chưa giao bài nào.</div>'; openForm("fAssign"); return; }
    const weeks = [...new Set(list.map(a => a.week_label || "Không ghi tuần"))];
    el.innerHTML = weeks.map(w => `<h3 class="wk">${esc(w)}</h3>` + list.filter(a => (a.week_label || "Không ghi tuần") === w).map(a => `<div class="row" data-id="${a.id}"><div></div>
      <div><b><button type="button" class="open" data-a="open" title="Xem tiến độ và chấm bài này">${esc(a.title || lessonTitle(a.lesson_id))}</button></b><div class="a-meta">${a.period_label ? esc(a.period_label) + " · " : ""}${esc(lessonTitle(a.lesson_id))} · ${a.grading === "score" ? "điểm số /10" : a.grading === "questions" ? `điểm theo câu (${(a.q_max || []).map(vn).join(" + ")})` : "xếp loại"}${a.open_at ? " · mở " + fmtDate(a.open_at) : ""}${a.due_at ? " · hạn " + fmtDate(a.due_at) : ""} · ${a.submitted} đã nộp · ${a.completed} hoàn thành · ${a.graded} đã chấm${a.graded ? ` (${a.returned} đã trả)` : ""}${a.need_photo ? " · cần nộp ảnh" : ""}</div>${a.instructions ? `<div class="a-meta instr">${esc(a.instructions)}</div>` : ""}</div>
      <div class="acts">${a.graded > a.returned ? `<button data-a="return" class="primary">Trả bài (${a.graded - a.returned})</button>` : ""}<button data-a="link">Chép link</button><button data-a="grades" title="Chép bảng Họ tên · Email · Điểm · Nhận xét để dán vào Google Sheets">Chép điểm</button><button data-a="del" class="danger">Xoá</button></div></div>`).join("")).join("");
  } catch (e){ el.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
$("#asLesson").addEventListener("change", () => { const f = $("#fAssign"); if (!f.elements.title.dataset.touched) f.elements.title.value = lessonTitle($("#asLesson").value); });
$("#fAssign").elements.title.addEventListener("input", e => e.target.dataset.touched = "1");
// Kiểm tra form giao bài: chỉ báo đỏ ô thầy cô đã gõ / chọn (hoặc mọi ô sau khi bấm Giao bài), không báo lỗi lúc vừa mở form
const ASK = { touched: new Set(), tried: false };
function checkAssign(){
  const f = $("#fAssign"), v = k => f.elements[k].value.trim(), err = {};
  if (!v("lesson")) err.lesson = "Hãy chọn bài học";
  if (!v("week")) err.week = "Hãy nhập tuần, VD: Tuần 3";
  if (!v("period")) err.period = "Hãy nhập tiết học, VD: Tiết 1–2";
  const op = v("open_at") ? new Date(v("open_at")) : null, due = v("due_at") ? new Date(v("due_at")) : null;
  if (!due) err.due_at = "Hãy chọn hạn nộp";
  $("#qMaxRow").hidden = v("grading") !== "questions";
  if (v("grading") === "questions"){
    const q = parseQ(v("q_max")), sum = q.reduce((a, x) => a + x, 0);
    if (!q.length) err.q_max = "Hãy nhập điểm tối đa từng câu, VD: 1,5; 2; 2; 3; 1,5";
    else if (q.length > 20) err.q_max = "Tối đa 20 câu";
    else if (q.some(x => !(x > 0) || Math.abs(x * 4 - Math.round(x * 4)) > 1e-9)) err.q_max = "Điểm mỗi câu lớn hơn 0 và chia hết cho 0,25";
    else if (Math.abs(sum - 10) > 1e-9) err.q_max = `Tổng đang là ${vn(sum)}, phải bằng 10`;
    $("#qMaxInfo").textContent = q.length && !err.q_max ? `${q.length} câu · tổng 10 điểm` : "Cách nhau bằng dấu chấm phẩy, cộng đủ 10 điểm.";
  }
  else if (due <= new Date()) err.due_at = "Hạn nộp phải sau thời điểm hiện tại";
  else if (op && due <= op) err.due_at = "Hạn nộp phải sau ngày mở";
  const all = Object.keys(err).length, seen = k => ASK.tried || ASK.touched.has(k);
  for (const k of Object.keys(err)) if (!seen(k)) delete err[k];
  for (const el of f.querySelectorAll(".f-err")){ const k = el.dataset.err; el.textContent = err[k] || ""; el.parentElement.classList.toggle("invalid", !!err[k]); }
  const n = Object.keys(err).length;
  // ghi rõ ô nào sai; bấm tên ô để tới ngay ô đó (ô có thể nằm khuất phía trên)
  const NAME = { lesson: "Bài học", week: "Tuần", period: "Tiết học", due_at: "Hạn nộp", q_max: "Điểm từng câu" };
  $("#asSubmit").disabled = n > 0;
  $("#asMissing").innerHTML = n ? "Cần sửa: " + Object.keys(err).map(k => `<button type="button" class="linkbtn danger" data-go="${k}">${NAME[k] || k}</button>`).join(", ") : "";
  for (const b of $("#asMissing").querySelectorAll("[data-go]")) b.onclick = () => { const el = f.elements[b.dataset.go]; el.scrollIntoView({ block: "center" }); el.focus(); };
  return all === 0;
}
for (const ev of ["input", "change"]) $("#fAssign").addEventListener(ev, e => { if (e.target.name) ASK.touched.add(e.target.name); checkAssign(); });
$("#fAssign").addEventListener("submit", async e => {
  e.preventDefault(); ASK.tried = true; if (!checkAssign()){ const b = $("#asMissing [data-go]"); if (b) b.click(); return; } const f = e.target, v = k => f.elements[k].value;
  const body = { class: TC.cls.id, lesson: v("lesson"), title: v("title") || lessonTitle(v("lesson")), week: v("week"), period: v("period"),
    instructions: v("instructions"), grading: v("grading"), q_max: v("grading") === "questions" ? parseQ(v("q_max")) : null, need_photo: f.elements.need_photo.checked, open_at: fromLocalInput(v("open_at")), due_at: fromLocalInput(v("due_at")) };
  try { await api("/api/class?a=assignments", { method: "POST", body: JSON.stringify(body) }); toast("Đã giao bài");
    f.elements.title.value = ""; f.elements.instructions.value = ""; defaultOpenAt(true); delete f.elements.title.dataset.touched; ASK.touched.clear(); ASK.tried = false; openForm("fAssign", false); loadAssignments(); if (window.afterAssign) afterAssign(); }
  catch (x){ toast(x.message); }
});
$("#assignList").addEventListener("click", async e => {
  const b = e.target.closest("button[data-a]"); if (!b) return;
  const id = +b.closest(".row").dataset.id;
  if (b.dataset.a === "open"){ Object.assign(PG, { cls: TC.cls.id, d: PG.cls === TC.cls.id ? PG.d : null, week: "", one: String(id), chosen: true, filter: "all", edit: null }); subTab("progress"); return; }
  if (b.dataset.a === "return"){
    if (!confirm("Trả bài cho các em đã được chấm? Sau khi trả, học sinh sẽ thấy kết quả và nhận xét.")) return;
    try { const j = await api("/api/class?a=return", { method: "POST", body: JSON.stringify({ assignment: id }) }); toast(`Đã trả bài cho ${j.returned} học sinh`); loadAssignments(); } catch (x){ toast(x.message); }
    return;
  }
  if (b.dataset.a === "grades"){ copyGrades(id); return; }
  if (b.dataset.a === "link"){ const u = location.origin + "/?assignment=" + id; try { await navigator.clipboard.writeText(u); toast("Đã chép link: " + u); } catch (x){ prompt("Link bài được giao", u); } return; }
  if (!confirm("Xoá bài được giao này? Bài làm và điểm của học sinh cho bài này cũng bị xoá.")) return;
  try { await api("/api/class?a=assignments&id=" + id, { method: "DELETE" }); loadAssignments(); } catch (x){ toast(x.message); }
});

// Chép điểm một bài (dạng bảng, phân cách bằng Tab) để dán vào Google Sheets / sổ điểm của trường
const vn0 = v => v === undefined || v === null ? "" : vn(v);
async function copyGrades(aid){
  let d; try { d = await api("/api/class?a=progress&class=" + TC.cls.id); } catch (x){ toast(x.message); return; }
  const subs = new Map(d.subs.filter(s => s.assignment_id === aid).map(s => [s.email, s])), A = d.assignments.find(a => a.id === aid), nq = A && A.grading === "questions" ? (A.q_max || []).length : 0;
  const cell = v => String(v === null || v === undefined ? "" : v).replace(/[\t\r\n]+/g, " ").trim();
  const ms = [...d.members].sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email, "vi"));
  const rows = ms.map(m => { const s = subs.get(m.email);
    return [m.name, m.email, gradeTxt(s), ...Array.from({ length: nq }, (_, i) => vn0((qDetail(A, s) || [])[i])), s && s.comment ? s.comment : (!s || s.status !== "submitted" ? "Chưa nộp" : !hasGrade(s) ? "Chưa chấm" : "")].map(cell).join("\t"); });
  const text = [["Họ tên", "Email", "Kết quả", ...Array.from({ length: nq }, (_, i) => "Câu " + (i + 1)), "Nhận xét"].join("\t"), ...rows].join("\n");
  const done = () => toast(`Đã chép điểm ${ms.filter(m => { return hasGrade(subs.get(m.email)); }).length}/${ms.length} học sinh · dán vào Google Sheets`);
  try { await navigator.clipboard.writeText(text); done(); }
  catch (e){ const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (x){ toast("Không chép được, hãy dùng Tải CSV ở tab Tiến độ"); } ta.remove(); }
}

/* ---------- tài liệu chia sẻ cho học sinh ---------- */
const fmtSize = n => n >= 1048576 ? (n/1048576).toFixed(n >= 10485760 ? 0 : 1) + " MB" : n >= 1024 ? Math.round(n/1024) + " KB" : n + " B";
window.CLASS_SUBTABS.files = loadMaterials;
async function loadMaterials(){
  const el = $("#mtList"), sel = $("#mtAssign");
  $("#mtSubmit").disabled = !ME_USER.drive; msg($("#mtMsg"), ME_USER.drive ? "" : "Hãy bấm “Kết nối Google Drive” ở trên trước.", ME_USER.drive ? "" : "err");
  try {
    const [as, ms] = await Promise.all([api("/api/class?a=assignments&class=" + TC.cls.id), api("/api/class?a=materials&class=" + TC.cls.id)]);
    const cur = sel.value;
    sel.innerHTML = `<option value="">— Dùng chung cho cả lớp —</option>` + as.assignments.map(a => `<option value="${a.id}">${esc((a.week_label ? a.week_label + " · " : "") + (a.title || lessonTitle(a.lesson_id)))}</option>`).join("");
    sel.value = cur;
    const title = id => { const a = as.assignments.find(x => x.id === id); return a ? (a.title || lessonTitle(a.lesson_id)) : ""; };
    $("#mtGroups").innerHTML = [...new Set(ms.materials.map(m => m.group).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi")).map(g => `<option value="${esc(g)}">`).join("");
    const sorted = [...ms.materials].sort((a, b) => (a.group || "").localeCompare(b.group || "", "vi"));
    el.innerHTML = sorted.length ? `<table class="tbl"><thead><tr><th>Tệp</th><th>Dung lượng</th><th>Nhóm</th><th>Gắn với bài</th><th>Ghi chú</th><th>Ngày</th><th></th></tr></thead><tbody>`
      + sorted.map(m => `<tr data-id="${m.id}"><td><a href="${esc(m.download)}" target="_blank" rel="noopener" class="ic-dl">${esc(m.name)}</a>${m.link ? ` · <a href="${esc(m.link)}" target="_blank" rel="noopener">Drive ↗</a>` : ""}</td>
        <td>${fmtSize(m.size)}</td><td>${m.group ? esc(m.group) : '<span class="muted">—</span>'}</td><td>${m.assignment_id ? esc(title(m.assignment_id)) : '<span class="muted">cả lớp</span>'}</td><td>${esc(m.note || "")}</td><td>${esc(fmtDate(m.created_at))}</td>
        <td><button class="linkbtn danger" data-a="del">Xoá</button></td></tr>`).join("") + "</tbody></table>"
      : '<div class="empty">Chưa có tài liệu nào.</div>';
  } catch (e){ el.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
// Tải thẳng lên Google Drive (phiên resumable do máy chủ mở), có thanh tiến trình.
function putFile(url, file, onProgress){
  return new Promise((ok, fail) => {
    const x = new XMLHttpRequest(); x.open("PUT", url); x.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    x.upload.onprogress = e => { if (e.lengthComputable) onProgress(e.loaded/e.total); };
    x.onload = () => { if (x.status >= 200 && x.status < 300){ try { ok(JSON.parse(x.responseText)); } catch (e){ fail(new Error("Google Drive trả về dữ liệu lạ")); } } else fail(new Error("Google Drive từ chối tệp (" + x.status + ")")); };
    x.onerror = () => fail(new Error("Mất kết nối khi tải lên"));
    x.send(file);
  });
}
// Tải nhiều tệp lên một nơi: { class: id } (tài liệu của lớp) hoặc { global: true } (tài liệu chung của admin).
async function uploadMaterials(files, target, extra, prog){
  let okN = 0;
  prog.innerHTML = files.map((x, i) => `<div class="upl" data-i="${i}"><span>${esc(x.name)} <small class="muted">${fmtSize(x.size)}</small></span><progress max="1" value="0"></progress><small class="st"></small></div>`).join("");
  for (let i = 0; i < files.length; i++){
    const file = files[i], row = prog.querySelector(`[data-i="${i}"]`), bar = row.querySelector("progress"), st = row.querySelector(".st");
    try {
      if (file.size > 500*1024*1024) throw new Error("Tệp quá 500 MB");
      const s = await api("/api/class?a=material_start", { method: "POST", body: JSON.stringify(Object.assign({ name: file.name, mime: file.type, size: file.size }, target)) });
      const g = await putFile(s.upload_url, file, p => { bar.value = p; st.textContent = Math.round(p*100) + "%"; });
      await api("/api/class?a=material_done", { method: "POST", body: JSON.stringify(Object.assign({ file_id: g.id }, target, extra)) });
      bar.value = 1; st.textContent = "✓ đã chia sẻ"; row.classList.add("ok"); okN++;
    } catch (x){ st.textContent = "✗ " + x.message; row.classList.add("bad"); }
  }
  return okN;
}
$("#fFiles").addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target, files = [...f.elements.files.files]; if (!files.length) return;
  const btn = $("#mtSubmit"); btn.disabled = true;
  const okN = await uploadMaterials(files, { class: TC.cls.id, group: f.elements.group.value }, { note: f.elements.note.value, assignment: f.elements.assignment.value ? +f.elements.assignment.value : null }, $("#mtProgress"));
  btn.disabled = false; if (okN){ toast(`Đã chia sẻ ${okN} tệp cho lớp`); f.elements.files.value = ""; f.elements.group.value = ""; f.elements.note.value = ""; openForm("fFiles", false); } loadMaterials();
});
$("#mtList").addEventListener("click", async e => {
  const b = e.target.closest("button[data-a=del]"); if (!b || !confirm("Xoá tài liệu này? Tệp cũng bị xoá khỏi Google Drive của bạn.")) return;
  try { await api("/api/class?a=materials&id=" + b.closest("tr").dataset.id, { method: "DELETE" }); loadMaterials(); } catch (x){ toast(x.message); }
});

/* ---------- admin: tài liệu chung cho mọi lớp và cả người chưa đăng nhập ---------- */
window.TEACHER_TABS.shared = () => { show("vShared"); loadShared(); };
VIEWS.push("vShared");
async function loadShared(){
  const el = $("#shList");
  $("#shSubmit").disabled = !ME_USER.drive;
  $("#shDrive").innerHTML = ME_USER.drive ? `<span class="ok">✓ Đã kết nối Google Drive</span>${ME_USER.driveLink ? ` · <a href="${esc(ME_USER.driveLink)}" target="_blank" rel="noopener">Thư mục gốc ↗</a>` : ""}`
    : `<span class="muted">Kết nối Google Drive để tải tài liệu lên (lưu trong Drive của bạn).</span> <a class="btn" href="/api/auth?a=google&amp;drive=1&amp;next=${encodeURIComponent("/admin?tab=shared")}">Kết nối Google Drive</a>`;
  try {
    const ms = (await api("/api/class?a=materials&global=1")).materials;
    $("#shGroups").innerHTML = [...new Set(ms.map(m => m.group).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi")).map(g => `<option value="${esc(g)}">`).join("");
    const sorted = [...ms].sort((a, b) => (a.group || "").localeCompare(b.group || "", "vi"));
    el.innerHTML = sorted.length ? `<table class="tbl"><thead><tr><th>Tệp</th><th>Dung lượng</th><th>Nhóm</th><th>Ghi chú</th><th>Ngày</th><th></th></tr></thead><tbody>`
      + sorted.map(m => `<tr data-id="${m.id}"><td><a href="${esc(m.download)}" target="_blank" rel="noopener" class="ic-dl">${esc(m.name)}</a>${m.link ? ` · <a href="${esc(m.link)}" target="_blank" rel="noopener">Drive ↗</a>` : ""}</td>
        <td>${fmtSize(m.size)}</td><td>${m.group ? esc(m.group) : '<span class="muted">—</span>'}</td><td>${esc(m.note || "")}</td><td>${esc(fmtDate(m.created_at))}</td><td><button class="linkbtn danger" data-a="del">Xoá</button></td></tr>`).join("") + "</tbody></table>"
      : '<div class="empty">Chưa có tài liệu chung nào.</div>';
  } catch (e){ el.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
$("#fShared").addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target, files = [...f.elements.files.files]; if (!files.length) return;
  const btn = $("#shSubmit"); btn.disabled = true;
  const okN = await uploadMaterials(files, { global: true, group: f.elements.group.value }, { note: f.elements.note.value }, $("#shProgress"));
  btn.disabled = false; if (okN){ toast(`Đã chia sẻ ${okN} tệp cho mọi người`); f.elements.files.value = ""; f.elements.group.value = ""; f.elements.note.value = ""; } loadShared();
});
$("#shList").addEventListener("click", async e => {
  const b = e.target.closest("button[data-a=del]"); if (!b || !confirm("Xoá tài liệu chung này? Tệp cũng bị xoá khỏi Google Drive của bạn.")) return;
  try { await api("/api/class?a=materials&id=" + b.closest("tr").dataset.id, { method: "DELETE" }); loadShared(); } catch (x){ toast(x.message); }
});

/* ---------- bảng tin lớp ---------- */
window.CLASS_SUBTABS.news = loadNews;
async function loadNews(){
  const el = $("#newsList");
  try {
    const list = (await api("/api/class?a=announcements&class=" + TC.cls.id)).list;
    el.innerHTML = list.length ? list.map(n => `<div class="row" data-id="${n.id}"><div></div><div><div class="newstext">${esc(n.text)}</div><div class="a-meta">${esc(fmtDate(n.created_at))}</div></div>
      <div class="acts"><button class="danger" data-a="del">Xoá</button></div></div>`).join("") : '<div class="empty">Chưa có thông báo nào.</div>';
  } catch (e){ el.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
$("#fNews").addEventListener("submit", async e => {
  e.preventDefault(); const ta = e.target.elements.text;
  try { await api("/api/class?a=announcements", { method: "POST", body: JSON.stringify({ class: TC.cls.id, text: ta.value }) }); ta.value = ""; openForm("fNews", false); toast("Đã đăng thông báo cho lớp"); loadNews(); }
  catch (x){ toast(x.message); }
});
$("#newsList").addEventListener("click", async e => {
  const b = e.target.closest("button[data-a=del]"); if (!b || !confirm("Xoá thông báo này?")) return;
  try { await api("/api/class?a=announcements&id=" + b.closest(".row").dataset.id, { method: "DELETE" }); loadNews(); } catch (x){ toast(x.message); }
});

/* ---------- admin: thư mục Drive của giáo viên ---------- */
window.loadAdminExtras = async () => {
  const dv = $("#driveOverview");
  try {
    const j = await api("/api/class?a=drive_overview");
    dv.innerHTML = j.teachers.length ? `<table class="tbl"><thead><tr><th>Giáo viên</th><th>Google Drive</th><th>Lớp (thư mục ảnh)</th></tr></thead><tbody>` + j.teachers.map(t => {
      const cls = j.classes.filter(c => c.teacher_id === t.id);
      return `<tr><td><b>${esc(t.name || t.email)}</b><small class="muted"> ${esc(t.email)}</small></td>
        <td>${t.connected ? `<span class="ok">✓ đã kết nối</span>` : '<span class="muted">chưa kết nối</span>'}${t.root_link ? ` · <a href="${esc(t.root_link)}" target="_blank" rel="noopener">Thư mục gốc ↗</a>` : ""}${t.shared.length ? `<small class="muted"> · đã chia sẻ cho ${esc(t.shared.join(", "))}</small>` : ""}</td>
        <td>${cls.length ? cls.map(c => c.drive_link ? `<a href="${esc(c.drive_link)}" target="_blank" rel="noopener">${esc(c.name)} ↗</a>` : `<span class="muted">${esc(c.name)}</span>`).join(" · ") : '<span class="muted">—</span>'}</td></tr>`; }).join("") + "</tbody></table>"
      : '<div class="empty">Chưa có giáo viên nào.</div>';
  } catch (e){ dv.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
};

/* ---------- tiết học: luân phiên robot thật ---------- */
const LV = { st: null, now: null, at: 0, tick: 0, poll: 0 };
window.CLASS_SUBTABS.live = loadLive;
const mmss = s => `${String(Math.floor(s/60)).padStart(2, "0")}:${String(Math.max(0, s % 60)).padStart(2, "0")}`;
async function loadLive(){
  try { const j = await api("/api/class?a=live&class=" + TC.cls.id); LV.st = j.state; LV.now = j.now; LV.at = Date.now(); } catch (e){ toast(e.message); }
  if (!$("#lvGroups").value){
    const m = (await api("/api/class?a=members&class=" + TC.cls.id)).members, gs = [...new Set(m.map(x => x.group).filter(Boolean))];
    $("#lvGroups").value = (LV.st && LV.st.groups && LV.st.groups.length ? LV.st.groups : gs).join(", ");
  }
  if (LV.st && LV.st.minutes) $("#lvMinutes").value = LV.st.minutes;
  renderLive(); loadProgress($("#liveTable"));
  clearInterval(LV.tick); clearInterval(LV.poll);
  LV.tick = setInterval(() => { if ($("#vClass").hidden || TC.sub !== "live"){ clearInterval(LV.tick); clearInterval(LV.poll); return; } renderLive(); }, 1000);
  LV.poll = setInterval(() => { if (TC.sub === "live" && !$("#vClass").hidden && document.visibilityState === "visible") loadProgress($("#liveTable")); }, 10000);
}
function renderLive(){
  const el = $("#lvBoard"), n = LV.now;
  $("#lvStart").hidden = !!n; $("#lvNext").hidden = $("#lvStop").hidden = !n;   // chưa bắt đầu: chỉ có Bắt đầu; đang chạy: Nhóm kế + Kết thúc
  if (!n){ el.hidden = true; return; }
  const passed = Math.floor((Date.now() - LV.at)/1000), slot = n.minutes*60, rem = n.remaining - passed;
  // hết lượt → tự tính nhóm kế tiếp theo đồng hồ
  let i = n.round, r = rem; while (r <= 0){ r += slot; i++; }
  const g = n.groups[i % n.groups.length], nx = n.groups[(i + 1) % n.groups.length];
  el.innerHTML = `<div class="bar-lbl">Đang ở robot thật</div><div class="big">${esc(g)}</div><div class="clock${r <= 60 ? " warn" : ""}">${mmss(r)}</div><div class="muted">Tiếp theo: <b>${esc(nx)}</b> · ${n.minutes} phút mỗi nhóm · thứ tự: ${n.groups.map(esc).join(" → ")}</div>`;
  el.hidden = false;
}
async function saveLive(body){
  try { const j = await api("/api/class?a=live", { method: "POST", body: JSON.stringify(Object.assign({ class: TC.cls.id }, body)) }); LV.st = j.state; LV.now = j.now; LV.at = Date.now(); renderLive(); }
  catch (e){ toast(e.message); }
}
const lvGroups = () => $("#lvGroups").value.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
$("#lvStart").onclick = () => { const g = lvGroups(); if (!g.length) return toast("Hãy nhập thứ tự nhóm (VD: Nhóm 1, Nhóm 2)"); saveLive({ on: true, groups: g, minutes: +$("#lvMinutes").value, startedAt: new Date().toISOString() }); toast("Đã bắt đầu luân phiên robot thật"); };
$("#lvNext").onclick = () => {
  const n = LV.now; if (!n) return toast("Tiết học chưa bắt đầu");
  const passed = Math.floor((Date.now() - LV.at)/1000), slot = n.minutes*60; let i = n.round, r = n.remaining - passed; while (r <= 0){ r += slot; i++; }
  saveLive({ on: true, groups: n.groups, minutes: n.minutes, startedAt: new Date(Date.now() - (i + 1)*slot*1000).toISOString() });
};
$("#lvStop").onclick = () => { if (confirm("Kết thúc tiết học? Học sinh sẽ không còn thấy lịch luân phiên.")) saveLive({ on: false, groups: lvGroups(), minutes: +$("#lvMinutes").value }); };

