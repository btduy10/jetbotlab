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
    el.innerHTML = TC.classes.length ? TC.classes.map(c => `<div class="row${c.archived ? " off" : ""}" data-id="${c.id}"><div></div>
      <div><b>${esc(c.name)}${c.archived ? '<span class="badge">đã lưu trữ</span>' : ""}<span class="badge code">${esc(c.join_code || "")}</span></b>
      <div class="a-meta">${c.members} học sinh · ${c.assignments} bài được giao${ME_USER.role === "admin" && !c.mine ? " · GV " + esc(c.teacher_email) : ""}${(c.teachers || []).length ? " · GV dạy: " + esc(c.teachers.join(", ")) : ""}${ME_USER.role !== "admin" && !c.mine ? " · được admin phân công" : ""}${c.note ? " · " + esc(c.note) : ""}</div></div>
      <div class="acts"><button data-a="open">Mở lớp</button></div></div>`).join("") : '<div class="empty">Chưa có lớp nào. Nhập tên lớp ở trên để tạo.</div>';
    if (!TC.classes.length) openForm("fClass");
  } catch (e){ el.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
$("#fClass").addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target;
  try { const j = await api("/api/class?a=classes", { method: "POST", body: JSON.stringify({ name: f.elements.name.value, note: f.elements.note.value }) }); f.reset(); openForm("fClass", false); toast("Đã tạo lớp"); await loadClasses(); openClass(j.id); }
  catch (x){ toast(x.message); }
});
$("#classList").addEventListener("click", e => { const b = e.target.closest("button[data-a=open]"); if (b) openClass(+b.closest(".row").dataset.id); });

/* ---------- một lớp ---------- */
async function openClass(id){
  if (!TC.classes.length) TC.classes = (await api("/api/class?a=classes")).classes;
  TC.cls = TC.classes.find(c => c.id === id); if (!TC.cls) return toast("Không có lớp này");
  $("#clsName").textContent = TC.cls.name; $("#clsArchive").textContent = TC.cls.archived ? "Bỏ lưu trữ" : "Lưu trữ lớp";
  $("#clsDelete").hidden = ME_USER.role !== "admin" && !TC.cls.mine;   // giáo viên được phân công không xoá lớp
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
  const tw = $("#tchWrap"); tw.hidden = ME_USER.role !== "admin"; tw.innerHTML = ME_USER.role === "admin" ? `<div class="drivebox tchbox" id="tchBox"></div>` : "";
  if (ME_USER.role === "admin") renderTeachBox();
  $("#jcCopyLink").onclick = () => copyText(joinLink(c), "Đã chép link mời: " + joinLink(c));
  $("#jcCopyCode").onclick = () => copyText(c.join_code, "Đã chép mã lớp " + c.join_code);
  $("#jcOpen").onchange = async e => { try { const j = await api("/api/class?a=class_code", { method: "POST", body: JSON.stringify({ class: c.id, open: e.target.checked }) }); c.join_open = j.join_open; toast(j.join_open ? "Học sinh có thể tự vào lớp bằng mã" : "Đã khoá: học sinh không tự vào lớp được nữa"); } catch (x){ e.target.checked = !e.target.checked; toast(x.message); } };
  $("#jcReset").onclick = async () => { if (!confirm("Đổi mã lớp? Mã và link mời cũ sẽ không dùng được nữa (học sinh đã vào lớp vẫn giữ nguyên).")) return;
    try { const j = await api("/api/class?a=class_code", { method: "POST", body: JSON.stringify({ class: c.id, reset: true }) }); c.join_code = j.join_code; renderClsBox(); toast("Mã lớp mới: " + j.join_code); } catch (x){ toast(x.message); } };
}
// Admin phân công giáo viên dạy lớp: giáo viên được gán thấy lớp trong trang của mình, quản lý học sinh, giao bài, chấm (không xoá lớp).
let TEACHERS = null;
async function renderTeachBox(){
  const el = $("#tchBox"), c = TC.cls; if (!el) return;
  try { TEACHERS = (await api("/api/class?a=teachers")).teachers; } catch (e){ TEACHERS = []; }   // đọc lại mỗi lần: danh sách giáo viên có thể vừa đổi
  const list = c.teachers || [], free = TEACHERS.filter(t => !list.includes(t.email) && t.email !== c.teacher_email);
  el.innerHTML = `<span class="bar-lbl">Giáo viên dạy</span>` + (list.length ? list.map(e => `<span class="chip">${esc(e)} <button class="x" data-email="${esc(e)}" title="Gỡ phân công" aria-label="Gỡ phân công ${esc(e)}">✕</button></span>`).join("") : `<span class="muted">chưa phân công</span>`)
    + (free.length ? `<select id="tchSel" aria-label="Chọn giáo viên"><option value="">Chọn giáo viên…</option>${free.map(t => `<option value="${esc(t.email)}">${esc(t.name ? t.name + " · " + t.email : t.email)}</option>`).join("")}</select><button class="btn" id="tchAdd">Phân công</button>`
      : `<span class="muted">${TEACHERS.length ? "" : "Thêm giáo viên ở tab Giáo viên trước."}</span>`);
  const add = $("#tchAdd"); if (add) add.onclick = async () => { const email = $("#tchSel").value; if (!email) return toast("Chọn một giáo viên");
    try { await api("/api/class?a=class_teachers", { method: "POST", body: JSON.stringify({ class: c.id, email }) }); c.teachers = [...list, email].sort(); renderTeachBox(); toast("Đã phân công " + email + " dạy lớp " + c.name); } catch (x){ toast(x.message); } };
  el.querySelectorAll("button.x").forEach(b => b.onclick = async () => { if (!confirm(`Gỡ phân công ${b.dataset.email} khỏi lớp ${c.name}?`)) return;
    try { await api("/api/class?a=class_teachers&class=" + c.id + "&email=" + encodeURIComponent(b.dataset.email), { method: "DELETE" }); c.teachers = list.filter(e => e !== b.dataset.email); renderTeachBox(); toast("Đã gỡ phân công"); } catch (x){ toast(x.message); } });
}
function subTab(s){
  TC.sub = s; $$("#clsTabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.sub === s));
  $$("#vClass .subpane").forEach(p => p.hidden = p.dataset.sub !== s);
  if (s === "members") loadMembers(); else if (s === "assign") loadAssignments(); else if (window.CLASS_SUBTABS && CLASS_SUBTABS[s]) CLASS_SUBTABS[s](TC.cls);
}
$("#clsTabs").addEventListener("click", e => { const b = e.target.closest("button[data-sub]"); if (b) subTab(b.dataset.sub); });
$("#clsBack").onclick = () => { show("vClasses"); loadClasses(); };
$("#clsArchive").onclick = async () => {
  const c = TC.cls; try { await api("/api/class?a=class_edit", { method: "POST", body: JSON.stringify({ id: c.id, name: c.name, note: c.note, archived: !c.archived }) }); c.archived = !c.archived; toast(c.archived ? "Đã lưu trữ lớp" : "Đã bỏ lưu trữ"); openClass(c.id); } catch (x){ toast(x.message); }
};
$("#clsRename").onclick = async () => {
  const c = TC.cls, name = prompt("Tên lớp mới", c.name); if (!name || name === c.name) return;
  try { await api("/api/class?a=class_edit", { method: "POST", body: JSON.stringify({ id: c.id, name, note: c.note, archived: c.archived }) }); c.name = name; $("#clsName").textContent = name; toast("Đã đổi tên"); } catch (x){ toast(x.message); }
};
$("#clsDelete").onclick = async () => {
  const c = TC.cls; if (!confirm(`Xoá lớp "${c.name}"? Toàn bộ danh sách học sinh, bài được giao, bài làm và điểm của lớp sẽ bị xoá vĩnh viễn.`)) return;
  try { await api("/api/class?a=classes&id=" + c.id, { method: "DELETE" }); toast("Đã xoá lớp"); TC.classes = []; show("vClasses"); loadClasses(); } catch (x){ toast(x.message); }
};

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

/* ---------- tiến độ: bảng học sinh × bài ---------- */
window.CLASS_SUBTABS = Object.assign(window.CLASS_SUBTABS || {}, { progress: loadProgress });
const PG = { d: null, week: "", one: "", sel: new Set() };   // one: id bài đang xem riêng ("" = tất cả)   // sel: email học sinh đang chọn để chấm chung
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m])/2; };
const subKey = (aid, email) => aid + "|" + email;
async function loadProgress(target){
  PG.el = target instanceof Element ? target : $("#progressTable");
  const el = PG.el;
  try { PG.d = await api("/api/class?a=progress&class=" + TC.cls.id); } catch (e){ el.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
  const weeks = [...new Set(PG.d.assignments.map(a => a.week_label || "—"))], sel = $("#pgWeek");
  sel.innerHTML = `<option value="">Tất cả các tuần</option>` + weeks.map(w => `<option>${esc(w)}</option>`).join("");
  if (weeks.includes(PG.week)) sel.value = PG.week; else PG.week = "";
  renderProgress();
}
// Ô "Xem một bài": danh sách bài trong tuần đang lọc; chọn một bài thì bảng chỉ còn cột đó (khỏi kéo ngang)
function fillOne(){
  const sel = $("#pgOne"); if (!sel || !PG.d) return;
  const as = PG.d.assignments.filter(a => !PG.week || (a.week_label || "—") === PG.week);
  if (!as.some(a => String(a.id) === PG.one)) PG.one = "";
  sel.innerHTML = `<option value="">Tất cả các bài (${as.length})</option>` + as.map(a => `<option value="${a.id}">${esc(a.title || lessonTitle(a.lesson_id))}</option>`).join("");
  sel.value = PG.one; sel.hidden = as.length < 2;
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
function renderProgress(){
  const d = PG.d, el = PG.el || $("#progressTable"); if (!d) return;
  fillOne();
  const as = d.assignments.filter(a => (!PG.week || (a.week_label || "—") === PG.week) && (!PG.one || String(a.id) === PG.one));
  if (PG.one && PG.bulk) PG.bulk.aid = +PG.one;
  if (!d.members.length || !as.length){ el.innerHTML = `<div class="empty">${!d.members.length ? "Lớp chưa có học sinh." : "Chưa có bài được giao trong tuần này."}</div>`; return; }
  const map = new Map(d.subs.map(s => [subKey(s.assignment_id, s.email), s]));
  const med = new Map(as.map(a => [a.id, median(d.subs.filter(s => s.assignment_id === a.id).map(s => s.active_seconds))]));
  const cell = (a, m) => {
    const s = map.get(subKey(a.id, m.email));
    if (!s) return `<td class="pc none" title="Chưa mở bài">—</td>`;
    const late = s.submitted_at && a.due_at && new Date(s.submitted_at) > new Date(a.due_at);
    const icon = s.completed ? "★" : s.status === "submitted" ? "✓" : "◐", cls = s.completed ? "done" : s.status === "submitted" ? "sub" : "wip";
    const cellTxt = s.cells_total ? `${s.cells_ok}/${s.cells_total} ô` : "";
    const tip = gradeTip(a, s).slice(3) + (qDetail(a, s) ? " · " : "") + `${s.status === "submitted" ? "Đã nộp" + (late ? " (muộn)" : "") : "Đang làm"} · ${s.runs_count} lần chạy · ${Math.round(s.active_seconds/60)} phút${s.cells_total ? ` · ${s.cells_ok}/${s.cells_total} ô code đã chạy${s.cells_err ? `, ${s.cells_err} ô lỗi` : ""}` : ""}${s.photos ? ` · ${s.photos} ảnh` : ""}${s.best ? ` · tốt nhất ${(s.best.reachT ?? s.best.time).toFixed(1)} s` : ""}${s.robot_verified ? " · đã kiểm chứng robot thật" : ""}${s.total !== null ? (s.returned_at ? " · đã trả bài" : " · chưa trả bài") : ""}`;
    return `<td class="pc ${cls}${late ? " late" : ""}" title="${esc(tip)}"><a href="/?review=${s.id}" target="_blank" rel="noopener"><span class="ic">${icon}</span>${hasGrade(s) ? `<b class="${s.returned_at ? "ret" : "draft"}${s.rating ? " rt rt-" + s.rating : ""}">${esc(String(gradeTxt(s)))}</b>` : ""}<small>${s.runs_count}× · ${Math.round(s.active_seconds/60)}′${cellTxt ? ` · <span class="pcc${s.cells_ok < s.cells_total || s.cells_err ? " part" : ""}">${cellTxt}</span>` : ""}${s.photos ? ` · ảnh ${s.photos}` : ""}${s.robot_verified ? " · robot thật ✓" : ""}</small></a></td>`;
  };
  const vis = d.members.map(m => m.email), all = vis.length && vis.every(e => PG.sel.has(e));
  const head = `<tr><th class="ck"><input type="checkbox" id="pgAll" aria-label="Chọn tất cả"${all ? " checked" : ""}></th><th class="stt">STT</th><th>Nhóm</th><th>Học sinh</th>${as.map(a => `<th title="${esc(lessonTitle(a.lesson_id))}">${esc(a.title || lessonTitle(a.lesson_id))}<small>${esc([a.period_label, a.due_at ? "hạn " + fmtDate(a.due_at) : ""].filter(Boolean).join(" · "))}</small></th>`).join("")}<th>Gợi ý</th></tr>`;
  const rows = d.members.map((m, i) => { const f = studentFlags(m, as, map, med);
    return `<tr${PG.sel.has(m.email) ? ' class="picked"' : ""}><td class="ck"><input type="checkbox" data-pick="${esc(m.email)}" aria-label="Chọn ${esc(m.name || m.email)}"${PG.sel.has(m.email) ? " checked" : ""}></td><td class="stt">${i + 1}</td><td class="grp">${esc(m.group || "")}</td><td><b>${esc(m.name || m.email)}</b><small>${esc(m.email)}${m.joined ? "" : " · chưa đăng nhập"}</small></td>${as.map(a => cell(a, m)).join("")}
      <td class="flags">${f.help.length ? `<span class="flag help" title="${esc(f.help.join(", "))}">Cần hỗ trợ</span>` : ""}${f.up ? '<span class="flag up">Có thể nâng cấp độ</span>' : ""}</td></tr>`; }).join("");
  const foot = `<tr class="sum"><td></td><td></td><td></td><td>Tổng</td>${as.map(a => { const ss = d.subs.filter(s => s.assignment_id === a.id); return `<td>${ss.filter(s => s.status === "submitted").length}/${d.members.length} nộp · ${ss.filter(s => s.completed).length} ★</td>`; }).join("")}<td></td></tr>`;
  el.innerHTML = bulkBar(as) + `<div class="tblwrap"><table class="tbl prog${as.length === 1 ? " one" : ""}"><thead>${head}</thead><tbody>${rows}${foot}</tbody></table></div>
    <p class="a-hint">— chưa mở · ◐ đang làm · ✓ đã nộp · ★ đạt tiêu chí · Tốt / Khá / Đạt / Chưa đạt là xếp loại, số là điểm /10 của bài kiểm tra (<b class="draft">nghiêng</b> = chưa trả bài, học sinh chưa thấy) · “3× · 12′ · 7/9 ô · ảnh 2” = 3 lần chạy, 12 phút, 7 trên 9 ô code đã chạy được với code hiện tại, 2 ảnh. Bấm vào ô để xem code, ảnh, chạy lại và chấm.</p>`;
}
$("#pgWeek").addEventListener("change", e => { PG.week = e.target.value; renderProgress(); });
$("#pgOne").addEventListener("change", e => { PG.one = e.target.value; renderProgress(); });
/* ---------- chấm chung: chọn học sinh (tất cả / theo nhóm / từng em) rồi chấm một bài cho cả nhóm ---------- */
// Kết quả một bài làm: xếp loại (bài thường) hoặc điểm /10 (bài kiểm tra)
const RATE = { T: "Tốt", K: "Khá", D: "Đạt", C: "Chưa đạt" };
const hasGrade = s => !!s && (s.total !== null || !!s.rating);
const gradeTxt = s => !s ? "" : s.rating ? RATE[s.rating] || "" : s.total !== null ? s.total : "";
const gradeTip = (a, s) => { const q = qDetail(a, s); return q ? " · " + q.map((v, i) => "C" + (i + 1) + " " + vn(v)).join(" · ") : ""; };
const RATE_OPTS = cur => Object.entries(RATE).map(([k, v]) => `<option value="${k}"${k === cur ? " selected" : ""}>${v}</option>`).join("");
// điểm theo câu: "1,5; 2; 2; 3; 1,5" → [1.5, 2, 2, 3, 1.5]; hiện số kiểu Việt (dấu phẩy)
const parseQ = s => String(s || "").replace(/,/g, ".").split(/[;|/\s]+/).filter(Boolean).map(Number);
const vn = n => String(+(+n).toFixed(2)).replace(".", ",");
const Q_OPTS = (max, cur) => Array.from({ length: Math.round(max * 4) + 1 }, (_, i) => i / 4).map(v => `<option value="${v}"${v === cur ? " selected" : ""}>${vn(v)}</option>`).join("");
const qDetail = (a, s) => a && a.grading === "questions" && s && s.scores && Array.isArray(s.scores.q) ? s.scores.q : null;
const SCORE_OPTS = (max, cur) => Array.from({ length: max*2 + 1 }, (_, i) => i/2).map(v => `<option${v === cur ? " selected" : ""}>${v}</option>`).join("");
function bulkBar(as){
  const d = PG.d, groups = [...new Set(d.members.map(m => m.group).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
  const n = PG.sel.size, b = PG.bulk || (PG.bulk = { aid: null, task: 4, optim: 3, code: 3, q: null, rating: "D", comment: "", overwrite: false, ret: false });
  if (!as.some(a => a.id === b.aid)) b.aid = as[as.length - 1].id;
  const map = new Map(d.subs.map(s => [subKey(s.assignment_id, s.email), s])), picked = [...PG.sel].map(e => map.get(subKey(b.aid, e)));
  const nSub = d.members.filter(m => { const s = map.get(subKey(b.aid, m.email)); return s && s.status === "submitted"; }).length;
  const aName = a => a.title || lessonTitle(a.lesson_id), cur = as.find(a => a.id === b.aid);
  const have = picked.filter(Boolean), none = picked.length - have.length, done = have.filter(hasGrade).length;
  const score = cur.grading === "score", qs = cur.grading === "questions" ? (cur.q_max || []) : null, total = b.task + b.optim + b.code;
  if (qs && (!b.q || b.q.length !== qs.length)) b.q = qs.slice();
  return `<div class="pgpick"><span class="muted">Chọn:</span><button type="button" class="btn ghost sm pick-sub" data-pickg="__sub" title="Học sinh đã nộp bài: ${esc(aName(cur))}"${nSub ? "" : " disabled"}>Đã nộp (${nSub})</button>${as.length > 1 ? `<select class="pick-a" aria-label="Bài để chọn và chấm">${as.map(a => `<option value="${a.id}"${a.id === b.aid ? " selected" : ""}>${esc(aName(a))}</option>`).join("")}</select>` : ""}<button type="button" class="btn ghost sm" data-pickg="*">Tất cả</button>${groups.map(g => `<button type="button" class="btn ghost sm" data-pickg="${esc(g)}">Nhóm ${esc(g)}</button>`).join("")}${n ? `<button type="button" class="btn ghost sm" data-pickg="">Bỏ chọn (${n})</button>` : ""}</div>`
    + (n ? `<form class="card bulk" id="pgBulk"><div class="bulk-h"><b>Chấm chung ${n} học sinh</b><span class="muted">${esc(aName(cur))} · ${score ? "điểm số /10" : qs ? "điểm theo câu /10" : "xếp loại"}</span></div>
      <div class="bulk-sc">${qs ? qs.map((m, i) => `<label>Câu ${i + 1} (0–${vn(m)})<select name="q${i}">${Q_OPTS(m, b.q[i])}</select></label>`).join("") + `<b class="bulk-total">${vn(b.q.reduce((x, y) => x + y, 0))}/10</b>` : score ? `<label>Hoàn thành nhiệm vụ (0–4)<select name="task">${SCORE_OPTS(4, b.task)}</select></label><label>Tối ưu quãng đường & thời gian (0–3)<select name="optim">${SCORE_OPTS(3, b.optim)}</select></label><label>Chất lượng code (0–3)<select name="code">${SCORE_OPTS(3, b.code)}</select></label><b class="bulk-total">${total}/10</b>` : `<label>Xếp loại<select name="rating">${RATE_OPTS(b.rating)}</select></label>`}</div>
      <input name="comment" maxlength="4000" placeholder="Nhận xét chung (tuỳ chọn)" value="${esc(b.comment)}">
      <div class="bulk-f"><label class="check"><input type="checkbox" name="ret"${b.ret ? " checked" : ""}> Trả bài luôn (học sinh thấy kết quả)</label>${done ? `<label class="check"><input type="checkbox" name="overwrite"${b.overwrite ? " checked" : ""}> Ghi đè ${done} bài đã chấm</label>` : ""}
      <span class="grow"></span>${none ? `<small class="muted">${none} em chưa mở bài: bỏ qua</small>` : ""}<button class="btn primary"${have.length ? "" : " disabled"}>Chấm ${have.length - (b.overwrite ? 0 : done)} bài</button></div></form>` : "");
}
PG.pick = (emails, on) => { for (const e of emails) on ? PG.sel.add(e) : PG.sel.delete(e); renderProgress(); };
$("#progressTable").addEventListener("change", e => {
  const t = e.target;
  if (t.id === "pgAll") return PG.pick(PG.d.members.map(m => m.email), t.checked);
  if (t.dataset.pick) return PG.pick([t.dataset.pick], t.checked);
  if (t.classList.contains("pick-a")){ PG.bulk.aid = +t.value; if (PG.one) PG.one = t.value; return renderProgress(); }
  const f = t.closest("#pgBulk"); if (!f) return;
  const b = PG.bulk; if (f.elements.q0) b.q = b.q.map((_, i) => +f.elements["q" + i].value); if (f.elements.task){ b.task = +f.elements.task.value; b.optim = +f.elements.optim.value; b.code = +f.elements.code.value; } if (f.elements.rating) b.rating = f.elements.rating.value;
  b.ret = f.elements.ret.checked; b.overwrite = !!(f.elements.overwrite && f.elements.overwrite.checked); b.comment = f.elements.comment.value;
  renderProgress();
});
$("#progressTable").addEventListener("input", e => { if (e.target.name === "comment" && PG.bulk) PG.bulk.comment = e.target.value; });
$("#progressTable").addEventListener("click", e => {
  const g = e.target.closest("[data-pickg]"); if (!g) return;
  const k = g.dataset.pickg;
  if (!k){ PG.sel.clear(); return renderProgress(); }
  const map = new Map(PG.d.subs.map(s => [subKey(s.assignment_id, s.email), s])), aid = PG.bulk && PG.bulk.aid;
  const ok = m => k === "*" ? true : k === "__sub" ? (s => s && s.status === "submitted")(map.get(subKey(aid, m.email))) : m.group === k;
  PG.sel.clear(); PG.pick(PG.d.members.filter(ok).map(m => m.email), true);
});
const f0 = b => { const a = PG.d.assignments.find(x => x.id === b.aid); return a && a.grading === "questions" ? { q: b.q } : { task: b.task, optim: b.optim, code: b.code }; };
$("#progressTable").addEventListener("submit", async e => {
  if (e.target.id !== "pgBulk") return; e.preventDefault();
  const b = PG.bulk, map = new Map(PG.d.subs.map(s => [subKey(s.assignment_id, s.email), s]));
  const ids = [...PG.sel].map(x => map.get(subKey(b.aid, x))).filter(Boolean).map(s => s.id);
  const btn = e.target.querySelector("button.primary"); btn.disabled = true;
  try {
    const j = await api("/api/class?a=grade_many", { method: "POST", body: JSON.stringify({ assignment: b.aid, submissions: ids, scores: f0(b), rating: b.rating, comment: b.comment, overwrite: b.overwrite, return: b.ret }) });
    toast(`Đã chấm ${j.graded} bài: ${j.rating ? RATE[j.rating] : j.total + "/10"}` + (j.kept ? ` · giữ nguyên ${j.kept} bài đã chấm` : "") + (j.returned ? ` · đã trả ${j.returned} bài` : ""));
    PG.sel.clear(); b.comment = ""; await loadProgress();
  } catch (x){ toast(x.message); btn.disabled = false; }
});
$("#pgRefresh").onclick = () => loadProgress();
$("#pgCsv").onclick = () => {
  const d = PG.d; if (!d) return;
  const as = d.assignments.filter(a => !PG.week || (a.week_label || "—") === PG.week), map = new Map(d.subs.map(s => [subKey(s.assignment_id, s.email), s]));
  const q = v => `"${String(v === null || v === undefined ? "" : v).replace(/"/g, '""')}"`;
  const head = ["STT", "Nhóm", "Họ tên", "Email", ...as.flatMap(a => { const n = a.title || lessonTitle(a.lesson_id); return [n + " · trạng thái", n + " · lần chạy", n + " · phút", n + " · ô code đã chạy", n + " · đạt tiêu chí", n + " · kết quả", ...(a.grading === "questions" ? (a.q_max || []).map((_, i) => n + " · câu " + (i + 1)) : [])]; })];
  const lines = d.members.map((m, i) => [i + 1, m.group, m.name, m.email, ...as.flatMap(a => { const s = map.get(subKey(a.id, m.email));
    return s ? [s.status === "submitted" ? "Đã nộp" : "Đang làm", s.runs_count, Math.round(s.active_seconds/60), s.cells_total ? s.cells_ok + "/" + s.cells_total : "", s.completed ? "Có" : "Không", gradeTxt(s), ...(a.grading === "questions" ? (a.q_max || []).map((_, i) => (qDetail(a, s) || [])[i] ?? "") : [])] : ["Chưa mở", 0, 0, "", "Không", "", ...(a.grading === "questions" ? (a.q_max || []).map(() => "") : [])]; })]);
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
      <div><b>${esc(a.title || lessonTitle(a.lesson_id))}</b><div class="a-meta">${a.period_label ? esc(a.period_label) + " · " : ""}${esc(lessonTitle(a.lesson_id))} · ${a.grading === "score" ? "điểm số /10" : a.grading === "questions" ? `điểm theo câu (${(a.q_max || []).map(vn).join(" + ")})` : "xếp loại"}${a.open_at ? " · mở " + fmtDate(a.open_at) : ""}${a.due_at ? " · hạn " + fmtDate(a.due_at) : ""} · ${a.submitted} đã nộp · ${a.completed} hoàn thành · ${a.graded} đã chấm${a.graded ? ` (${a.returned} đã trả)` : ""}${a.need_photo ? " · cần nộp ảnh" : ""}</div>${a.instructions ? `<div class="a-meta instr">${esc(a.instructions)}</div>` : ""}</div>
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

