"use strict";
// Tài khoản trên trang học (đăng nhập Google), dùng chung biến toàn cục của app.js ($, t, esc, attr, toast…).
const ACC = { me: null, google: false };
const G_ICON = '<svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true"><path fill="#4285F4" d="M17.6 9.2c0-.6-.1-1.2-.2-1.7H9v3.3h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5z"/><path fill="#34A853" d="M9 18c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.5-1.8.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H.9v2.3A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.9 10.7a5.4 5.4 0 0 1 0-3.4V5H.9a9 9 0 0 0 0 8l3-2.3z"/><path fill="#EA4335" d="M9 3.6c1.3 0 2.5.5 3.5 1.4l2.6-2.6A9 9 0 0 0 .9 5l3 2.3C4.6 5.2 6.6 3.6 9 3.6z"/></svg>';

async function api(path, opts = {}){
  const r = await fetch(path, Object.assign({ credentials: "same-origin" }, opts, { headers: Object.assign({ "Content-Type": "application/json" }, opts.headers || {}) }));
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok){ const e = new Error(j.error || "HTTP " + r.status); e.status = r.status; throw e; }
  return j;
}
function renderUserBox(){
  const el = $("#userBox"), me = ACC.me;
  // học sinh đã vào lớp: hiện tên lớp (bấm mở Bài được giao); chưa vào lớp: nút Vào lớp
  const cls = me && AS.classes && AS.classes[0];
  const joinBtn = cls ? `<button class="ubtn myclass" id="bMyClass" title="${attr(t("myClassT"))}"><span>${esc(t("myClass"))}</span><b>${esc(cls.name)}</b></button>`
    : !me || me.role === "student" ? `<button class="ubtn join" id="bJoin" data-i18n="jdBtn">${esc(t("jdBtn"))}</button>` : "";
  if (!me){
    const next = encodeURIComponent(location.pathname + location.search);
    el.innerHTML = joinBtn + (ACC.google ? `<a class="ubtn" href="/api/auth?a=google&amp;next=${next}">${G_ICON}<span data-i18n="login">${esc(t("login"))}</span></a>` : "");
    $("#bJoin").onclick = () => openJoin("");
    return;
  }
  el.innerHTML = joinBtn + (me.role !== "student" ? `<a class="ubtn ghost" href="/admin" data-i18n="teacherArea">${esc(t("teacherArea"))}</a>` : "")
    + `<span class="uname" title="${attr(me.email)}">${esc(me.name || me.email)}</span><button class="ubtn ghost" id="bSignOut" data-i18n="logout">${esc(t("logout"))}</button>`;
  if ($("#bJoin")) $("#bJoin").onclick = () => openJoin("");
  if ($("#bMyClass")) $("#bMyClass").onclick = () => openDrawer("as");
  $("#bSignOut").onclick = async () => {
    saveNow(); try { await flushAssignment(); } catch (e) {}   // gửi nốt bài đang làm trước khi mất phiên
    try { await api("/api/auth?a=logout", { method: "POST" }); } catch (e) { toast(e.message); return; }   // chưa đăng xuất được thì đừng giả vờ đã đăng xuất
    ACC.me = null; await signedOut(); if (authBC) authBC.postMessage("out");
  };
}
async function signedOut(){ $("#adoptBar").hidden = true; renderUserBox(); document.dispatchEvent(new Event("jbl:leave")); await useOwner("guest"); document.dispatchEvent(new Event("jbl:auth")); }
async function loadMe(){
  try { const j = await api("/api/auth?a=me", { signal: AbortSignal.timeout(8000) }); ACC.me = j.user; ACC.google = j.google; } catch (e) { ACC.me = null; ACC.google = false; }
  renderUserBox();
  await useOwner(ACC.me ? "u:" + (ACC.me.id || "pw") : "guest");
  document.dispatchEvent(new Event("jbl:auth")); offerAdopt();
  const err = new URLSearchParams(location.search).get("login_error"); if (err) toast(err);
}
// Đăng xuất ở tab này thì các tab khác cùng máy cũng thôi hiện bài của em.
const authBC = typeof BroadcastChannel === "function" ? new BroadcastChannel("jetbotlab-auth") : null;
if (authBC) authBC.onmessage = () => { if (ACC.me){ ACC.me = null; signedOut(); } };
// Bài làm lúc chưa đăng nhập: hỏi có chuyển vào tài khoản không (máy chung có thể là bài của bạn khác).
async function offerAdopt(){
  const el = $("#adoptBar"), ns = KHO.ns; el.hidden = true;
  if (!ACC.me || ns === "guest") return;
  let recs; try { recs = await KHO.read("guest"); } catch (e) { return; }
  const work = recs.filter(([k, v]) => k === "nb" ? !nbIsDefault(v) : k.startsWith("f:") ? v.m.k !== "dir" : true), sig = JSON.stringify(work.map(([k, v]) => [k, JSON.stringify(v).length]).sort());
  if (!work.length || KHO.get("adoptNo") === sig || KHO.ns !== ns) return;
  el.innerHTML = `<span>${esc(t("adoptQ"))}</span><span class="grow"></span><button class="go" id="adoptYes">${esc(t("adoptYes"))}</button><button id="adoptNo">${esc(t("adoptNo"))}</button>`;
  el.hidden = false;
  $("#adoptNo").onclick = () => { KHO.set("adoptNo", sig); el.hidden = true; };
  $("#adoptYes").onclick = async () => {
    el.hidden = true; saveNow(); aiFlush(); await KHO.flush();
    const pairs = [], taken = k => KHO.has(k) || pairs.some(x => x[0] === k);
    const free = k => { let nk = k, n = 1; while (taken(nk)) nk = k.replace(/(\.[^./]*)?$/, `_${n++}$1`); return nk; };
    let nb = null;
    for (const [k, v] of recs){
      if (k === "nb") nb = nbIsDefault(v) ? null : v;
      else if (k === "adoptNo") continue;
      else if (!taken(k)) pairs.push([k, v]);
      else if (k.startsWith("f:") && v.m.k !== "dir") pairs.push([free(k), v]);
    }
    // tài khoản đã có bài riêng thì không đè: cất bài kia thành tệp .ipynb trong bảng Tệp
    const open = nb && nbIsDefault(KHO.get("nb")) && !AS.cur;
    if (open) pairs.push(["nb", nb]);
    else if (nb){
      const j = JSON.stringify({ cells: nb.cells.map(c => ({ cell_type: c[0] === "md" ? "markdown" : "code", metadata: c[3] || {}, source: c[1], ...(c[0] === "md" ? {} : { outputs: [], execution_count: null }) })), metadata: {}, nbformat: 4, nbformat_minor: 5 });
      pairs.push([free("f:" + t("adoptName") + ".ipynb"), { m: { k: "text", size: j.length, t: Date.now() }, d: j }]);
    }
    if (KHO.usage + JSON.stringify(pairs).length > KHO.cap){ toast(t("diskFull")); return; }
    // ghi xong hết mới xoá bản gốc, để không bao giờ mất bài giữa chừng
    try { await KHO.putAll(ns, pairs); await KHO.clear("guest"); } catch (e) { toast(t("saveFail")); return; }
    if (KHO.ns !== ns) return;
    await KHO.open(ns); PF.diskChanged(); AI.sets = {}; if (open) restoreNotebook(); toast(t("adoptDone"));
  };
}
/* ---------- bài được giao ---------- */
const AS = { list: [], news: [], classes: [], join: new URLSearchParams(location.search).get("join"), uploading: false, cur: null, lastSaved: "", saveT: 0, savedAt: null, saving: false, failed: false, deep: new URLSearchParams(location.search).get("assignment") };
const fmtWhen = d => new Date(d).toLocaleString(LANG === "en" ? "en-GB" : "vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const nbNow = () => CELLS.map(c => c.meta ? [c.type, c.src, null, c.meta] : [c.type, c.src]);
const ranNow = () => CELLS.map(c => c.type === "code" ? c.ran || "" : "");
const asKey = () => JSON.stringify([nbNow(), ranNow()]);   // tự lưu khi code hoặc trạng thái chạy thay đổi
function asState(a){
  if (a.status === "submitted") return a.due_at && a.submitted_at && new Date(a.submitted_at) > new Date(a.due_at) ? ["late", t("asSubmitted") + " · " + t("asOverdue")] : ["sub", t("asSubmitted")];
  if (a.due_at && new Date(a.due_at) < new Date()) return ["late", t("asOverdue")];
  return a.status ? ["", t("asStarted")] : ["", t("asNew")];
}
async function loadAssignments(){
  let j = { assignments: [], news: [], classes: [] };
  try { if (ACC.me) j = await api("/api/class?a=my"); } catch (e) {}
  AS.list = j.assignments || []; AS.news = j.news || []; AS.classes = j.classes || []; AS.materials = j.materials || [];
  $("#rAs").hidden = !ACC.me; renderUserBox();
  const seen = +(store.get("jetbotlab.newsSeen") || 0), newest = AS.news.length ? Date.parse(AS.news[0].created_at) : 0;
  $("#asDot").hidden = !(AS.list.some(a => !a.status && !(a.due_at && new Date(a.due_at) < new Date())) || newest > seen);
  if (DRAWER === "as") renderDrawer("as");
}
window.renderAssignDrawer = el => {
  const news = AS.news && AS.news.length ? `<div class="news">${AS.news.slice(0, 5).map(n => `<div class="newsitem"><em>${esc(n.class_name)} · ${esc(fmtWhen(n.created_at))}</em><p>${esc(n.text)}</p></div>`).join("")}</div>` : "";
  if (AS.news && AS.news.length) store.set("jetbotlab.newsSeen", Date.parse(AS.news[0].created_at));
  const mats = (AS.materials || []).filter(m => !m.assignment_id);
  const files = mats.length ? `<h4 class="lvl">${esc(t("asFiles"))}</h4><div class="mats">${mats.slice(0, 30).map(matLink).join("")}</div>` : "";
  const join = AS.classes && AS.classes.length ? `<p class="drawer-empty myclasses">${esc(t("asMyClasses"))}: ${AS.classes.map(c => esc(c.name)).join(", ")}</p>` : `<form class="joinform" id="joinForm"><input name="code" maxlength="8" placeholder="${attr(t("asJoinPh"))}" aria-label="${attr(t("asJoinPh"))}" autocomplete="off"><button class="go">${esc(t("asJoin"))}</button></form>`;
  if (!AS.list.length){ el.innerHTML = `<h3>${esc(t("asTitle"))}</h3>${news}${join}${files}<p class="drawer-empty">${esc(t(AS.classes && AS.classes.length ? "asEmpty" : "asNoClass"))}</p>`; bindJoin(); return; }
  const weeks = [...new Set(AS.list.map(a => a.week_label || t("asNoWeek")))];
  el.innerHTML = `<h3>${esc(t("asTitle"))}</h3>${news}${join}${files}` + weeks.map(w => `<h4 class="lvl">${esc(w)}</h4>` + AS.list.filter(a => (a.week_label || t("asNoWeek")) === w).map(a => {
    const [cls, label] = asState(a), title = a.title || (findLesson(a.lesson_id) || {}).title || a.lesson_id;
    return `<button class="lesson asg" data-as="${a.id}"><em>${esc(a.class_name)}${a.period_label ? " · " + esc(a.period_label) : ""}<span class="st ${cls}">· ${esc(label)}</span>${a.completed ? `<span class="st done"> ✓ ${esc(t("asCompleted"))}</span>` : ""}</em>
      <b>${esc(title)}</b><span>${a.due_at ? esc(t("asDue")) + " " + esc(fmtWhen(a.due_at)) : ""}${a.need_photo ? ' · <span class="ic-cam"></span>' : ""}${resTxt(a) ? " · " + esc(resTxt(a)) : ""}</span></button>`;
  }).join("")).join("");
  bindJoin();
};
// Tài liệu giáo viên chia sẻ: bấm để tải về máy (tệp nằm trên Google Drive của giáo viên).
const fmtBytes = n => n >= 1048576 ? (n/1048576).toFixed(n >= 10485760 ? 0 : 1) + " MB" : n >= 1024 ? Math.round(n/1024) + " KB" : n + " B";
const matLink = m => `<a class="mat" href="${attr(m.download)}" target="_blank" rel="noopener" title="${attr(t("asFileDl"))}"><b class="ic-dl">${esc(m.name)}</b><small>${esc(fmtBytes(m.size))}${m.class_name ? " · " + esc(m.class_name) : ""}${m.note ? " · " + esc(m.note) : ""}</small></a>`;
// Tài liệu chung của admin: hiện cho mọi người (kể cả chưa đăng nhập) ở bảng Tệp (không còn ở ngăn Bài mẫu).
const PUB = { list: [] };
window.publicFilesHtml = () => PUB.list.length ? `<details class="pubfiles" open><summary>${esc(t("pubFiles"))} (${PUB.list.length})</summary><div class="mats" title="${attr(t("pubFilesT"))}">${PUB.list.map(matLink).join("")}</div></details>` : "";
(async () => { try { PUB.list = (await api("/api/class?a=public_materials")).materials; if (DRAWER === "files") renderDrawer(DRAWER); } catch (e) {} })();
function bindJoin(){
  const f = $("#joinForm"); if (!f) return;
  f.onsubmit = e => { e.preventDefault(); joinClass(f.elements.code.value); };
}
// Hộp "Vào lớp": nhập mã; chưa đăng nhập thì đi đăng nhập Google với link mời (/?join=MÃ), quay về là tự vào lớp.
const cleanCode = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
function openJoin(code){
  const d = $("#joinDlg"), inp = $("#joinDlgCode"), go = $("#joinDlgGo"), err = $("#joinDlgErr");
  const sync = () => { err.textContent = ""; go.textContent = t(ACC.me ? "jdGoIn" : "jdGoOut"); $("#joinDlgHint").textContent = t(ACC.me ? "jdHintIn" : "jdHintOut"); };
  inp.value = cleanCode(code); inp.placeholder = t("asJoinPh"); sync();
  inp.oninput = () => { const v = cleanCode(inp.value); if (v !== inp.value) inp.value = v; err.textContent = ""; };
  $("#joinDlgX").onclick = () => d.close();
  $("#joinDlgForm").onsubmit = async e => {
    e.preventDefault();
    const c = cleanCode(inp.value); if (c.length !== 6){ err.textContent = t("jdBad"); inp.focus(); return; }
    if (!ACC.me){
      if (!ACC.google){ err.textContent = t("jdNoGoogle"); return; }
      location.href = "/api/auth?a=google&next=" + encodeURIComponent("/?join=" + c); return;
    }
    go.disabled = true; const ok = await joinClass(c); go.disabled = false;
    if (ok) d.close(); else inp.select();
  };
  if (!d.open) d.showModal(); inp.focus();
}
async function joinClass(code){
  if (!ACC.me){ toast(t("asJoinLogin")); return false; }
  try { const j = await api("/api/class?a=join", { method: "POST", body: JSON.stringify({ code }) });
    toast(t(j.already ? "asJoinedAlready" : "asJoined").replace("{c}", j.class_name)); await loadAssignments(); if (DRAWER !== "as") openDrawer("as"); return true; }
  catch (e){ toast(e.message); return false; }
}
$("#rAs").onclick = () => openDrawer("as");
drawer.addEventListener("click", e => { const b = e.target.closest(".asg"); if (b) openAssignment(+b.dataset.as); });

async function openAssignment(id){
  if (!ACC.me) return toast(t("asNeedLogin"));
  await flushAssignment();
  let j; try { j = await api("/api/class?a=sub&assignment=" + id); } catch (e) { return toast(e.message); }
  await REMOTE_READY;
  const a = j.assignment, s = j.submission, cells = s && s.notebook ? sanitizeCells(s.notebook) : null;
  if (!openLesson(a.lesson_id, cells && cells.length ? cells : null)) return toast(t("asNoLesson"));
  const L = findLesson(a.lesson_id);
  AS.cur = { id: a.id, lesson: a.lesson_id, title: a.title || (L ? lessonIn(L, LANG).title : a.lesson_id), cls: a.class_name, due: a.due_at,
    instructions: a.instructions || "", needPhoto: !!a.need_photo, photosOn: !!a.photos, photos: s ? s.attachments || [] : [], returned: !!(s && s.returned_at),
    status: s ? s.status : null, submitted_at: s ? s.submitted_at : null, completed: s ? s.completed : false, total: s ? s.total : null, rating: s ? s.rating : null, scores: s ? s.scores : null, grading: a.grading, comment: s ? s.comment : "" };
  const runs = s && s.cell_runs && Array.isArray(s.cell_runs.list) && cells && cells.length ? s.cell_runs.list : null;
  if (runs) CELLS.forEach((c, i) => { if (c.type === "code") c.ran = runs[i] || ""; });
  AS.upd = cells && cells.length && L ? mergeNewCells(nbNow(), lessonIn(L, LANG).cells) : null;   // giáo viên cập nhật bài sau khi em đã làm
  AS.lastSaved = asKey(); AS.savedAt = null; AS.failed = false;
  renderAsBar(); closeDrawer();   // mở bài xong thì đóng ngăn để làm bài
}
function leaveAssignment(){ clearTimeout(AS.saveT); AS.cur = null; AS.upd = null; renderAsBar(); }
// Chèn các ô mới của bài (mergeNewCells trong lessons.js), giữ code và trạng thái chạy của các ô cũ.
function addNewCells(){
  const u = AS.upd, L0 = CUR_LESSON; if (!u || !AS.cur) return;
  const ran = ranNow();
  loadCells(u.cells); CUR_LESSON = L0; renderCrit();
  CELLS.forEach((c, i) => { if (c.type === "code" && u.from[i] >= 0) c.ran = ran[u.from[i]] || ""; });
  AS.upd = null; save(); renderAsBar(); toast(t("asUpdDone").replace("{n}", u.added));
  saveAssignment(false);
}
const photoUrl = id => "/api/file?a=view&id=" + id;
function renderAsBar(){
  const el = $("#asBar"), a = AS.cur;
  if (!a){ el.hidden = true; el.innerHTML = ""; return; }
  const [cls, label] = asState({ status: a.status, due_at: a.due, submitted_at: a.submitted_at });
  const photos = a.photosOn || a.photos.length ? `<div class="photos">${a.photos.map(p => `<span class="ph"><a href="${attr(photoUrl(p.id))}" target="_blank" rel="noopener"><img src="${attr(photoUrl(p.id))}" alt="${attr(p.name)}" loading="lazy"></a>${a.returned ? "" : `<button class="del" data-del="${p.id}" title="${attr(t("asPhotoDel"))}" aria-label="${attr(t("asPhotoDel"))}">×</button>`}</span>`).join("")}`
      + (a.photosOn && !a.returned && a.photos.length < 10 ? `<label class="addph ic-cam${AS.uploading ? " busy" : ""}">${esc(AS.uploading ? t("asPhotoUploading") : t("asPhotoAdd"))}<input type="file" id="asPhotoIn" accept="image/*" multiple hidden></label>` : "")
      + (a.needPhoto && !a.photos.length ? `<small class="muted">${esc(t(a.photosOn ? "asPhotoNeed" : "asPhotoOff"))}</small>` : "") + `</div>`
    : (a.needPhoto ? `<div class="photos"><small class="muted">${esc(t("asPhotoOff"))}</small></div>` : "");
  el.innerHTML = `<span class="bar-lbl">${esc(t("asLabel"))}</span><b>${esc(a.title)}</b><span class="muted">${esc(a.cls)}${a.due ? " · " + esc(t("asDue")) + " " + esc(fmtWhen(a.due)) : ""}</span>`
    + `<span class="st ${cls}">${esc(label)}</span>${a.completed ? `<span class="st done">✓ ${esc(t("asCompleted"))}</span>` : ""}${a.returned && resTxt(a) ? `<span class="st sub">${esc(resTxt(a))}</span>` : ""}`
    + `<span class="grow"></span><span class="saved">${esc(AS.saving ? t("asSaving") : AS.failed ? t("asSaveFail") : AS.savedAt ? t("asSavedAt").replace("{t}", AS.savedAt) : "")}</span>`
    + (AS.upd ? `<button class="upd" id="asUpd" title="${attr(t("asUpdT"))}">${esc(t("asUpd").replace("{n}", AS.upd.added))}</button>` : "")
    + `<button class="go" id="asSubmit">${esc(t(a.status === "submitted" ? "asResubmit" : "asSubmit"))}</button><button id="asRobot" title="${attr(t("asRobot"))}">.ipynb</button><button id="asExit">${esc(t("asExit"))}</button>`
    + (a.instructions ? `<p class="instr"><b>${esc(t("asInstr"))}:</b> ${esc(a.instructions)}</p>` : "")
    + ((AS.materials || []).some(m => m.assignment_id === a.id) ? `<div class="mats inbar"><b>${esc(t("asFiles"))}:</b>${AS.materials.filter(m => m.assignment_id === a.id).map(matLink).join("")}</div>` : "")
    + photos
    + (a.returned && a.comment ? `<p class="cmt"><b>${esc(t("asComment"))}:</b> ${esc(a.comment)}</p>` : "");
  el.hidden = false;
  $("#asSubmit").onclick = async () => {
    if (a.needPhoto && a.photosOn && !a.photos.length) return toast(t("asPhotoNeed"));
    if (confirm(t("asSubmitConfirm"))) await saveAssignment(true);
  };
  if (AS.upd) $("#asUpd").onclick = addNewCells;
  $("#asExit").onclick = async () => { await flushAssignment(); leaveAssignment(); };
  $("#asRobot").onclick = () => saveFile();
  const inp = $("#asPhotoIn"); if (inp) inp.onchange = () => { addPhotos([...inp.files]); inp.value = ""; };
  el.querySelectorAll("[data-del]").forEach(b => b.onclick = () => delPhoto(+b.dataset.del));
}
// Ảnh: thu nhỏ trên máy (cạnh dài 1600 px, JPEG) rồi gửi lên; máy chủ lưu vào Google Drive của giáo viên.
async function shrinkPhoto(file){
  const bmp = await createImageBitmap(file), k = Math.min(1, 1600/Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width*k); c.height = Math.round(bmp.height*k);
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  for (const q of [0.85, 0.75, 0.6]){ const b = await new Promise(r => c.toBlob(r, "image/jpeg", q)); if (b && b.size <= 3.3e6) return b; }
  throw new Error(t("asPhotoBig"));
}
const toB64 = buf => { const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
async function addPhotos(files){
  const a = AS.cur; if (!a || AS.uploading) return;
  files = files.filter(f => /^image\//.test(f.type)).slice(0, 10 - a.photos.length);
  if (!files.length) return;
  AS.uploading = true; renderAsBar();
  for (const f of files){
    try {
      const blob = await shrinkPhoto(f);
      const j = await api("/api/file?a=upload", { method: "POST", body: JSON.stringify({ assignment: a.id, data: toB64(await blob.arrayBuffer()) }) });
      if (AS.cur === a) a.photos.push(j.attachment);
    } catch (e){ toast(e.message); if (e.status === 409){ a.photosOn = false; break; } }
  }
  AS.uploading = false; renderAsBar(); toast(t("asPhotoDone"));
}
async function delPhoto(id){
  const a = AS.cur; if (!a || !confirm(t("asPhotoDelQ"))) return;
  try { await api("/api/file?id=" + id, { method: "DELETE" }); a.photos = a.photos.filter(p => p.id !== id); renderAsBar(); } catch (e){ toast(e.message); }
}
async function saveAssignment(final){
  const a = AS.cur; if (!a) return;
  clearTimeout(AS.saveT);
  const nb = nbNow(), ran = ranNow(), js = asKey();
  if (!final && js === AS.lastSaved) return;
  AS.saving = true; renderAsBar();
  try {
    const j = await api("/api/class?a=" + (final ? "submit" : "save"), { method: "POST", body: JSON.stringify({ assignment: a.id, notebook: nb, ran }) });
    AS.lastSaved = js; AS.failed = false; AS.savedAt = new Date().toLocaleTimeString(LANG === "en" ? "en-GB" : "vi-VN", { hour: "2-digit", minute: "2-digit" });
    if (AS.cur === a){ a.status = j.submission.status; a.submitted_at = j.submission.submitted_at; }
    if (final){ loadAssignments(); toast(t("asSubmittedToast")); }
  } catch (e){ AS.failed = !final; if (final) toast(e.message); else AS.saveT = setTimeout(() => saveAssignment(false), 30000); }
  AS.saving = false; renderAsBar();
}
const flushAssignment = () => AS.cur && asKey() !== AS.lastSaved ? saveAssignment(false) : Promise.resolve();
document.addEventListener("jbl:save", () => {
  if (RV.d && (!CUR_LESSON || CUR_LESSON.id !== RV.d.submission.lesson_id)){ RV.d = null; $("#asBar").classList.remove("review"); renderAsBar(); }
  if (!AS.cur) return;
  if (!CUR_LESSON || CUR_LESSON.id !== AS.cur.lesson){ leaveAssignment(); return; }   // em đã mở bài khác
  clearTimeout(AS.saveT); AS.saveT = setTimeout(() => saveAssignment(false), 20000);
});
document.addEventListener("jbl:run", () => { if (AS.cur) saveAssignment(false); });
// đóng tab / chuyển tab: gửi nốt bản đang sửa
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "hidden" || !AS.cur) return;
  const nb = nbNow(), js = asKey(); if (js === AS.lastSaved || js.length > 60000) return;
  fetch("/api/class?a=save", { method: "POST", keepalive: true, credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ assignment: AS.cur.id, notebook: nb, ran: ranNow() }) }).then(() => { AS.lastSaved = js; }).catch(() => {});
});
/* ---------- tiến độ: gửi lượt chạy + thời gian làm bài ---------- */
let lastAct = Date.now();
for (const ev of ["keydown", "pointerdown", "wheel"]) addEventListener(ev, () => { lastAct = Date.now(); }, { capture: true, passive: true });
document.addEventListener("jbl:run", e => {
  lastAct = Date.now();
  if (!AS.cur || !CUR_LESSON || CUR_LESSON.id !== AS.cur.lesson) return;
  const d = e.detail, a = AS.cur;
  api("/api/class?a=run", { method: "POST", body: JSON.stringify({ assignment: a.id, ok: d.ok, completed: d.completed === true, metrics: d.metrics }) })
    .then(() => { if (d.completed === true && AS.cur === a && !a.completed){ a.completed = true; renderAsBar(); loadAssignments(); } }).catch(() => {});
});
setInterval(() => {
  if (!AS.cur || document.visibilityState !== "visible" || Date.now() - lastAct > 3*60e3) return;
  api("/api/class?a=beat", { method: "POST", body: JSON.stringify({ assignment: AS.cur.id, seconds: 60 }) }).catch(() => {});
}, 60e3);

/* ---------- giáo viên xem và chấm bài làm: /?review=<mã bài làm> ---------- */
// Kết quả học sinh thấy sau khi trả bài: xếp loại (bài thường) hoặc điểm /10 (bài kiểm tra)
const resTxt = a => a.rating ? t("asRating") + ": " + t("rate" + a.rating) : a.total !== null && a.total !== undefined ? t("asScore") + " " + numTxt(a.total) + "/10" + qTxt(a) : "";
const numTxt = v => LANG === "vi" ? String(v).replace(".", ",") : String(v);
// điểm từng câu sau khi giáo viên trả bài: (C1 1,5 · C2 2 …)
const qTxt = a => a.grading === "questions" && a.scores && Array.isArray(a.scores.q) ? " (" + a.scores.q.map((v, i) => t("asQ").replace("{n}", i + 1) + " " + numTxt(v)).join(" · ") + ")" : "";
const RV = { id: +new URLSearchParams(location.search).get("review") || null, d: null };
const keyT = m => m && (m.reachT !== null && m.reachT !== undefined ? m.reachT : m.time);
function rvSuggest(d){
  const s = d.submission, b = s.best, cr = CUR_LESSON && CUR_LESSON.criteria;
  const task = s.completed ? 4 : b && b.reached ? 3 : s.runs_count > 0 ? 2 : 0;
  let optim = null;
  if (cr && b && (cr.refTime || cr.refDistance)){
    const rs = []; if (cr.refTime) rs.push(cr.refTime/Math.max(0.1, keyT(b))); if (cr.refDistance) rs.push(cr.refDistance/Math.max(0.01, b.dist));
    optim = Math.round(3*Math.min(1, rs.reduce((x, y) => x + y, 0)/rs.length)*2)/2;
  }
  const code = CELLS.filter(c => c.type === "code" && !(c.meta && c.meta.editable === false)).map(c => c.src).join("\n"), lines = code.split("\n").filter(l => l.trim() && !l.trim().startsWith("#"));
  const cq = Math.min(3, 1.5 + (/\b(def|for|while)\b/.test(code) ? 1 : 0) + (/#/.test(code) ? 0.5 : 0) + (lines.length && lines.length <= 40 ? 0.5 : 0));
  return { task, optim, code: lines.length ? cq : 0 };
}
// Gợi ý xếp loại từ gợi ý điểm (thang 4 + 3 + 3)
function rvRate(sug){ const n = sug.task + (sug.optim === null ? 1.5 : sug.optim) + sug.code; return n >= 8.5 ? "T" : n >= 6.5 ? "K" : n >= 4.5 ? "D" : "C"; }
function renderReview(){
  const el = $("#asBar"), d = RV.d; if (!d){ el.hidden = true; return; }
  const s = d.submission, g = d.grade, sug = rvSuggest(d), b = s.best;
  const score = s.grading === "score", MAX = { task: 4, optim: 3, code: 3 }, qs = s.grading === "questions" ? (s.q_max || []) : null;
  const qcur = qs ? (g && g.scores && Array.isArray(g.scores.q) && g.scores.q.length === qs.length ? g.scores.q : qs.slice()) : null;
  const qsel = (i, m) => `<select data-q="${i}">${Array.from({ length: Math.round(m * 4) + 1 }, (_, k) => k / 4).map(n => `<option value="${n}"${n === qcur[i] ? " selected" : ""}>${n}</option>`).join("")}</select>`;
  const sel = (k, v) => `<select data-k="${k}">${Array.from({ length: MAX[k]*2 + 1 }, (_, i) => i/2).map(n => `<option${n === Math.min(MAX[k], v) ? " selected" : ""}>${n}</option>`).join("")}</select>`;
  const cur = g && g.scores && g.scores.task !== undefined ? g.scores : { task: sug.task, optim: sug.optim === null ? 1.5 : sug.optim, code: sug.code };
  const sugR = rvRate(sug), curR = g && g.rating || sugR;
  const late = s.submitted_at && s.due_at && new Date(s.submitted_at) > new Date(s.due_at);
  el.innerHTML = `<span class="bar-lbl">${esc(t("rvLabel"))}</span><b>${esc(s.student.name || s.student.email)}</b><span class="muted">${esc(s.student.email)} · ${esc(s.title || s.lesson_id)}</span>`
    + `<span class="st ${s.status === "submitted" ? (late ? "late" : "sub") : ""}">${esc(s.status === "submitted" ? t("asSubmitted") + " " + fmtWhen(s.submitted_at) + (late ? " · " + t("asOverdue") : "") : t("asStarted"))}</span>`
    + (s.completed ? `<span class="st done">✓ ${esc(t("asCompleted"))}</span>` : "")
    + `<span class="muted">${esc(t("rvStats").replace("{n}", s.runs_count).replace("{m}", Math.round(s.active_seconds/60)))}${b ? " · " + esc(t("rvBest").replace("{t}", (+keyT(b)).toFixed(1)).replace("{d}", (+b.dist).toFixed(2)).replace("{k}", b.coll)) : ""}</span>`
    + `<div class="rubric">` + (qs ? qs.map((m, i) => `<label>${esc(t("rvQ").replace("{n}", i + 1))} (0–${m}) ${qsel(i, m)}</label>`).join("") + `<b class="total" id="rvTotal"></b>` : score
      ? `<label>${esc(t("rvTask"))} (0–4) ${sel("task", cur.task)}<small>${esc(t("rvSug"))} ${sug.task}</small></label>`
      + `<label>${esc(t("rvOptim"))} (0–3) ${sel("optim", cur.optim)}<small>${esc(t("rvSug"))} ${sug.optim === null ? "—" : sug.optim}</small></label>`
      + `<label>${esc(t("rvCode"))} (0–3) ${sel("code", cur.code)}<small>${esc(t("rvSug"))} ${sug.code}</small></label>`
      + `<b class="total" id="rvTotal"></b>`
      : `<label>${esc(t("rvRating"))} <select data-k="rating">${["T", "K", "D", "C"].map(r => `<option value="${r}"${r === curR ? " selected" : ""}>${esc(t("rate" + r))}</option>`).join("")}</select><small>${esc(t("rvSug"))} ${esc(t("rate" + sugR))}</small></label>`) + `</div>`
    + `<textarea id="rvComment" rows="2" placeholder="${attr(t("rvCommentPh"))}">${esc(g ? g.comment : "")}</textarea>`
    + `<label class="vf"><input type="checkbox" id="rvVerified"${s.robot_verified ? " checked" : ""}> ${esc(t("rvVerified"))}</label>`
    + `<span class="grow"></span><span class="saved" id="rvMsg">${g ? esc(t("rvGraded").replace("{t}", fmtWhen(g.graded_at))) + " · " + esc(g.returned_at ? t("rvReturned").replace("{t}", fmtWhen(g.returned_at)) : t("rvNotReturned")) : ""}</span>`
    + `<button class="go" id="rvSave">${esc(t("rvSave"))}</button><button id="rvReturn"${g ? "" : " disabled"}>${esc(t("rvReturn"))}</button>`
    + (s.attachments && s.attachments.length ? `<div class="photos rvph"><b>${esc(t("rvPhotos"))} (${s.attachments.length})</b>${s.attachments.map(p => `<span class="ph"><a href="${attr(photoUrl(p.id))}" target="_blank" rel="noopener"><img src="${attr(photoUrl(p.id))}" alt="${attr(p.name)}" loading="lazy"></a>${p.link ? `<a class="drv" href="${attr(p.link)}" target="_blank" rel="noopener">Drive ↗</a>` : ""}</span>`).join("")}</div>` : "")
    + `<details class="runs"><summary>${esc(t("rvRuns"))} (${d.runs.length})</summary><ul>${d.runs.map(r => `<li class="${r.completed ? "ok" : ""}">${esc(fmtWhen(r.at))} · ${r.completed ? "✓" : r.ok ? "•" : "✗"} ${esc(t("critStats").replace("{t}", (+keyT(r.metrics)).toFixed(1)).replace("{d}", (+r.metrics.dist).toFixed(2)).replace("{k}", r.metrics.coll))}</li>`).join("")}</ul></details>`;
  el.hidden = false; el.classList.add("review");
  const v = k => el.querySelector(`select[data-k=${k}]`).value, qv = () => [...el.querySelectorAll("select[data-q]")].map(x => +x.value);
  const total = () => { if (qs) $("#rvTotal").textContent = t("rvTotal").replace("{n}", +qv().reduce((a, x) => a + x, 0).toFixed(2)); else if (score) $("#rvTotal").textContent = t("rvTotal").replace("{n}", (+v("task") + +v("optim") + +v("code")).toFixed(1)); };
  el.querySelectorAll("select").forEach(x => x.onchange = total); total();
  $("#rvSave").onclick = async () => {
    const comment = $("#rvComment").value, body = qs ? { submission: s.id, scores: { q: qv() }, comment } : score ? { submission: s.id, scores: { task: +v("task"), optim: +v("optim"), code: +v("code") }, comment } : { submission: s.id, rating: v("rating"), comment };
    try { const j = await api("/api/class?a=grade", { method: "POST", body: JSON.stringify(body) });
      RV.d.grade = { scores: body.scores || {}, total: j.total, rating: j.rating, comment, graded_at: new Date().toISOString(), returned_at: RV.d.grade ? RV.d.grade.returned_at : null };
      toast(j.rating ? t("rvSavedR").replace("{r}", t("rate" + j.rating)) : t("rvSaved").replace("{n}", j.total)); renderReview(); }
    catch (e){ toast(e.message); }
  };
  $("#rvReturn").onclick = async () => {
    if (!RV.d.grade) return toast(t("rvSaveFirst"));
    try { await api("/api/class?a=return", { method: "POST", body: JSON.stringify({ submission: s.id }) }); RV.d.grade.returned_at = new Date().toISOString(); toast(t("rvReturnedToast")); renderReview(); }
    catch (e){ toast(e.message); }
  };
  $("#rvVerified").onchange = async e => { try { await api("/api/class?a=verify", { method: "POST", body: JSON.stringify({ submission: s.id, value: e.target.checked }) }); s.robot_verified = e.target.checked; } catch (x){ e.target.checked = !e.target.checked; toast(x.message); } };
}
async function openReview(){
  if (!ACC.me || ACC.me.role === "student") return toast(t("rvNoRight"));
  let j; try { j = await api("/api/class?a=review&submission=" + RV.id); } catch (e) { return toast(e.message); }
  await REMOTE_READY;
  const cells = j.submission.notebook ? sanitizeCells(j.submission.notebook) : null;
  if (!openLesson(j.submission.lesson_id, cells && cells.length ? cells : null)) return toast(t("asNoLesson"));
  RV.d = j; renderReview(); markReviewRuns(j.submission.cell_runs);
}
function markReviewRuns(r){
  const list = r && Array.isArray(r.list) ? r.list : null;
  CELLS.forEach((c, i) => { c.el.classList.remove("rv-ok", "rv-no", "rv-err"); if (list && c.type === "code" && c.src.trim()) c.el.classList.add(list[i] === "ok" ? "rv-ok" : list[i] === "err" ? "rv-err" : "rv-no"); });
}

document.addEventListener("jbl:leave", () => { leaveAssignment(); });
document.addEventListener("jbl:auth", async () => {
  if (RV.id && !RV.d){ openReview(); return; }
  await loadAssignments();
  if (!ACC.me) leaveAssignment();
  // link mời /?join=MÃ: đăng nhập xong thì tự vào lớp
  if (AS.join){
    if (!ACC.me){ openJoin(AS.join); return; }   // link mời mà chưa đăng nhập: hiện hộp để đăng nhập rồi vào lớp
    const code = AS.join; AS.join = null;
    const sp = new URLSearchParams(location.search); sp.delete("join"); history.replaceState(null, "", location.pathname + (sp.toString() ? "?" + sp : ""));
    await joinClass(code);
  }
  if (AS.deep){ const id = +AS.deep; AS.deep = null; if (ACC.me) openAssignment(id); else toast(t("asNeedLogin")); }
});

loadMe();

/* ---------- tiết học trực tiếp: nhóm nào đang ở robot thật ---------- */
const LIVE = { list: [], at: 0, warned: {} };
async function pollLive(){
  if (!ACC.me || ACC.me.role !== "student" || document.visibilityState !== "visible") return;
  try { LIVE.list = (await api("/api/class?a=my_live")).live; LIVE.at = Date.now(); } catch (e) { LIVE.list = []; }
  renderLive();
}
function renderLive(){
  const el = $("#liveStrip"), x = LIVE.list[0];
  if (!x){ el.hidden = true; return; }
  const n = x.now, slot = n.minutes*60; let i = n.round, r = n.remaining - Math.floor((Date.now() - LIVE.at)/1000); while (r <= 0){ r += slot; i++; }
  const g = n.groups[i % n.groups.length], nx = n.groups[(i + 1) % n.groups.length], mine = x.my_group && x.my_group === g;
  const key = x.class_id + ":" + i;
  if (mine && !LIVE.warned[key]){ LIVE.warned[key] = 1; toast(t("lvYourTurn").replace("{g}", g)); }
  el.className = "livestrip" + (mine ? " mine" : "");
  el.innerHTML = `<span class="bar-lbl">${esc(t("lvLive"))}</span><span>${esc(x.class_name)}</span><b>${esc(t("lvAtRobot").replace("{g}", g).replace("{t}", `${Math.floor(r/60)}:${String(r % 60).padStart(2, "0")}`))}</b>`
    + `<span class="muted">${esc(t("lvNext").replace("{g}", nx))}</span>${x.my_group ? `<span class="mg">${esc(mine ? t("lvYouNow") : t("lvMine").replace("{g}", x.my_group))}</span>` : ""}`;
  el.hidden = false;
}
setInterval(() => { if (LIVE.list.length) renderLive(); }, 1000);
setInterval(pollLive, 20000);
document.addEventListener("jbl:auth", pollLive);
