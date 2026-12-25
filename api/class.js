// Lớp học: CSDL, giáo viên, lớp, mã lớp, học sinh, giao bài, bài làm, tiến độ, chấm và trả bài, bảng tin, tiết học.
// Định tuyến bằng ?a=… để gói gọn trong một function (Vercel Hobby giới hạn 12 function).
const crypto = require("crypto");
const { HttpError, env, adminEmails, readJsonBody, requireRole, currentUser, sameOrigin, query, send, handle } = require("./_lib");
const { q, migrate } = require("./_db");

const EMAIL = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,190}\.[a-z]{2,24}$/i;
const LESSON_ID = /^(l\d{1,2}|c-[a-z0-9][a-z0-9-]{0,39})$/;
const STAFF = ["admin", "teacher"];
const ACTIONS = {};
const N = v => v === null || v === undefined ? null : Number(v);
const str = (v, max) => String(v === null || v === undefined ? "" : v).trim().slice(0, max);
const intId = v => { const n = Number(v); if (!Number.isSafeInteger(n) || n <= 0) throw new HttpError(400, "Mã không hợp lệ"); return n; };
const date = v => { if (v === null || v === undefined || v === "") return null; const d = new Date(v); if (isNaN(d)) throw new HttpError(400, "Ngày giờ không hợp lệ"); return d.toISOString(); };

// Giáo viên thao tác trên lớp mình tạo hoặc lớp admin phân công dạy; admin được mọi lớp.
// owner: việc chỉ người tạo lớp (hoặc admin) được làm, như xoá lớp.
async function ownClass(u, classId, owner){
  const rows = await q("SELECT id, teacher_id, name, join_code, join_open, drive_folder_id, drive_link FROM classes WHERE id = $1", [classId]);
  if (!rows.length) throw new HttpError(404, "Không có lớp này");
  if (u.role !== "admin" && N(rows[0].teacher_id) !== u.id){
    const co = !owner && u.email && (await q("SELECT 1 FROM class_teachers WHERE class_id = $1 AND email = $2", [classId, String(u.email).toLowerCase()])).length;
    if (!co) throw new HttpError(403, owner ? "Chỉ người tạo lớp hoặc admin mới làm được việc này" : "Đây không phải lớp của bạn");
  }
  return rows[0];
}
async function ownAssignment(u, id){
  const rows = await q("SELECT id, class_id, lesson_id, title, grading, q_max FROM assignments WHERE id = $1", [id]);
  if (!rows.length) throw new HttpError(404, "Không có bài được giao này");
  await ownClass(u, N(rows[0].class_id)); return rows[0];
}
// Học sinh chỉ mở được bài giao cho lớp mình (và đã tới ngày mở).
async function myAssignment(u, id){
  const rows = await q(`SELECT a.id, a.lesson_id, a.title, a.week_label, a.period_label, a.due_at, a.instructions, a.need_photo, a.grading, a.q_max, a.class_id,
      c.name AS class_name, c.teacher_id, c.drive_folder_id AS class_folder
    FROM assignments a JOIN class_members m ON m.class_id = a.class_id JOIN classes c ON c.id = a.class_id
    WHERE a.id = $1 AND m.user_id = $2 AND NOT c.archived AND (a.open_at IS NULL OR a.open_at <= now())`, [id, u.id]);
  if (!rows.length) throw new HttpError(404, "Không tìm thấy bài được giao (hoặc chưa tới ngày mở)");
  return rows[0];
}
async function needUser(req){ const u = await currentUser(req); if (!u || !u.id) throw new HttpError(401, "Cần đăng nhập Google"); if (req.method !== "GET" && !sameOrigin(req)) throw new HttpError(403, "Sai nguồn yêu cầu"); return u; }
async function needTeacher(req){ const u = await requireRole(req, STAFF); if (!u.id) throw new HttpError(400, "Hãy đăng nhập bằng Google (không dùng mật khẩu admin) để quản lý lớp"); return u; }

// Notebook học sinh: [loại, mã, null, metadata khoá?], tối đa 300 ô và ~400 KB.
function cleanNotebook(nb){
  if (!Array.isArray(nb) || nb.length > 300) throw new HttpError(400, "Notebook không hợp lệ");
  const out = nb.map(c => {
    if (!Array.isArray(c) || (c[0] !== "code" && c[0] !== "md")) throw new HttpError(400, "Ô không hợp lệ");
    const src = String(c[1] === null || c[1] === undefined ? "" : c[1]).slice(0, 100000), m = c[3] && typeof c[3] === "object" ? c[3] : null;
    return m && (m.editable === false || m.deletable === false) ? [c[0], src, null, { editable: m.editable === false ? false : undefined, deletable: m.deletable === false ? false : undefined }] : [c[0], src];
  });
  if (JSON.stringify(out).length > 400000) throw new HttpError(413, "Notebook quá lớn");
  return out;
}

// ---------- quản trị ----------
ACTIONS.migrate = { POST: async (req, res) => { await requireRole(req, ["admin"]); send(res, 200, { ok: true, statements: await migrate() }); } };

ACTIONS.teachers = {
  GET: async (req, res) => {
    await requireRole(req, ["admin"]);
    send(res, 200, { teachers: (await q("SELECT id, email, name, last_login FROM users WHERE role = 'teacher' ORDER BY email")).map(r => ({ ...r, id: N(r.id) })) });
  },
  POST: async (req, res) => {
    await requireRole(req, ["admin"]);
    const b = await readJsonBody(req, 4096), email = str(b.email, 254).toLowerCase();
    if (!EMAIL.test(email)) throw new HttpError(400, "Email không hợp lệ");
    await q(`INSERT INTO users (email, role) VALUES ($1, 'teacher') ON CONFLICT (email) DO UPDATE SET role = 'teacher'`, [email]);
    send(res, 200, { ok: true });
  },
  DELETE: async (req, res) => {
    await requireRole(req, ["admin"]);
    await q("UPDATE users SET role = 'student' WHERE email = $1", [str(query(req).get("email"), 254).toLowerCase()]);
    send(res, 200, { ok: true });
  }
};

// ---------- lớp ----------
// Mã lớp 6 ký tự, bỏ các ký tự dễ nhầm (0/O, 1/I/L).
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]).join("");
async function setNewCode(classId){
  for (let i = 0; i < 8; i++){
    try { const c = newCode(); await q("UPDATE classes SET join_code = $2 WHERE id = $1", [classId, c]); return c; }
    catch (e){ if (e.code !== "23505") throw e; }   // trùng mã: thử mã khác
  }
  throw new HttpError(500, "Không tạo được mã lớp, hãy thử lại");
}
// Học sinh theo bảng chữ cái tiếng Việt (CSDL xếp Đ, Ấ… xuống cuối nên xếp lại ở đây); chưa có tên thì dùng email
const byName = (a, b) => (a.name || a.email).localeCompare(b.name || b.email, "vi", { numeric: true }) || a.email.localeCompare(b.email);
// Lớp: khối → 10T1, 10T2… → 10X → 10K → chữ khác theo bảng chữ cái; tên không theo mẫu "10T1" xếp sau cùng
const CLASS_LETTERS = ["T", "X", "K"];
function byClass(a, b){
  const key = c => { const m = /^\s*(\d+)\s*(\p{L}*)/u.exec(c.name), i = m ? CLASS_LETTERS.indexOf(m[2].toUpperCase()) : -1; return [m ? +m[1] : 1e9, i < 0 ? 99 : i]; };
  const x = key(a), y = key(b); return x[0] - y[0] || x[1] - y[1] || a.name.localeCompare(b.name, "vi", { numeric: true });
}
ACTIONS.classes = {
  GET: async (req, res) => {
    const u = await needTeacher(req);
    const rows = await q(`SELECT c.id, c.name, c.note, c.join_code, c.join_open, c.drive_link, c.archived, c.created_at, u.email AS teacher_email,
        (SELECT count(*) FROM class_members m WHERE m.class_id = c.id) AS members,
        (SELECT count(*) FROM assignments a WHERE a.class_id = c.id) AS assignments,
        ARRAY(SELECT t.email FROM class_teachers t WHERE t.class_id = c.id ORDER BY t.email) AS teachers
      FROM classes c JOIN users u ON u.id = c.teacher_id
      WHERE ($1::bigint IS NULL OR c.teacher_id = $1 OR EXISTS (SELECT 1 FROM class_teachers t WHERE t.class_id = c.id AND t.email = $2))
      ORDER BY c.archived, c.created_at DESC`, [u.role === "admin" ? null : u.id, String(u.email || "").toLowerCase()]);
    for (const r of rows) if (!r.join_code) r.join_code = await setNewCode(N(r.id));   // lớp tạo trước khi có mã lớp
    rows.sort((a, b) => a.archived - b.archived || byClass(a, b));
    send(res, 200, { classes: rows.map(r => ({ ...r, id: N(r.id), members: N(r.members), assignments: N(r.assignments), mine: r.teacher_email === u.email })) });
  },
  POST: async (req, res) => {
    const u = await needTeacher(req), b = await readJsonBody(req, 8192), name = str(b.name, 120);
    if (!name) throw new HttpError(400, "Hãy nhập tên lớp");
    const r = await q("INSERT INTO classes (teacher_id, name, note) VALUES ($1, $2, $3) RETURNING id", [u.id, name, str(b.note, 500)]);
    const id = N(r[0].id); await setNewCode(id);
    send(res, 200, { ok: true, id });
  },
  DELETE: async (req, res) => {
    const u = await needTeacher(req), id = intId(query(req).get("id"));
    await ownClass(u, id, true); await q("DELETE FROM classes WHERE id = $1", [id]); send(res, 200, { ok: true });
  }
};
// Admin phân công giáo viên dạy lớp: POST { class, email } để gán, DELETE ?class=&email= để gỡ.
ACTIONS.class_teachers = {
  POST: async (req, res) => {
    const u = await requireRole(req, ["admin"]); if (!sameOrigin(req)) throw new HttpError(403, "Sai nguồn yêu cầu");
    const b = await readJsonBody(req, 2048), id = intId(b.class), email = str(b.email, 254).toLowerCase(); await ownClass(u, id);
    if (!(await q("SELECT 1 FROM users WHERE email = $1 AND role = 'teacher'", [email])).length) throw new HttpError(400, "Email này chưa được cấp quyền giáo viên (tab Giáo viên)");
    await q("INSERT INTO class_teachers (class_id, email) VALUES ($1, $2) ON CONFLICT DO NOTHING", [id, email]);
    send(res, 200, { ok: true });
  },
  DELETE: async (req, res) => {
    const u = await requireRole(req, ["admin"]); if (!sameOrigin(req)) throw new HttpError(403, "Sai nguồn yêu cầu");
    const p = query(req), id = intId(p.get("class")); await ownClass(u, id);
    await q("DELETE FROM class_teachers WHERE class_id = $1 AND email = $2", [id, str(p.get("email"), 254).toLowerCase()]);
    send(res, 200, { ok: true });
  }
};
ACTIONS.class_edit = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 8192), id = intId(b.id); await ownClass(u, id);
  const name = str(b.name, 120); if (!name) throw new HttpError(400, "Hãy nhập tên lớp");
  await q("UPDATE classes SET name = $2, note = $3, archived = $4 WHERE id = $1", [id, name, str(b.note, 500), b.archived === true]);
  send(res, 200, { ok: true });
} };
// Giáo viên: đổi mã lớp, khoá / mở cho học sinh tự tham gia.
ACTIONS.class_code = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 1024), id = intId(b.class); await ownClass(u, id);
  if (b.reset === true) await setNewCode(id);
  if (typeof b.open === "boolean") await q("UPDATE classes SET join_open = $2 WHERE id = $1", [id, b.open]);
  const r = (await q("SELECT join_code, join_open FROM classes WHERE id = $1", [id]))[0];
  send(res, 200, { ok: true, join_code: r.join_code, join_open: r.join_open });
} };
// Học sinh tự vào lớp bằng mã (hoặc link /?join=MÃ).
// Mỗi học sinh chỉ ở một lớp (lớp đang hoạt động). Trả về tên lớp khác mà email / tài khoản này đang ở, nếu có.
async function otherClass(email, uid, exceptId){
  const r = await q(`SELECT c.name FROM class_members m JOIN classes c ON c.id = m.class_id AND NOT c.archived
    WHERE (m.email = $1 OR ($2::bigint IS NOT NULL AND m.user_id = $2)) AND c.id <> $3 ORDER BY m.class_id LIMIT 1`, [email, uid, exceptId]);
  return r.length ? r[0].name : null;
}
ACTIONS.join = { POST: async (req, res) => {
  const u = await needUser(req), b = await readJsonBody(req, 1024), code = str(b.code, 12).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length !== 6) throw new HttpError(400, "Mã lớp gồm 6 ký tự");
  const c = (await q("SELECT id, name, join_open, archived FROM classes WHERE join_code = $1", [code]))[0];
  if (!c || c.archived) throw new HttpError(404, "Không tìm thấy lớp có mã này");
  const already = (await q("SELECT 1 FROM class_members WHERE class_id = $1 AND (user_id = $2 OR email = $3)", [N(c.id), u.id, u.email])).length > 0;
  if (!already && !c.join_open) throw new HttpError(403, "Lớp này đang khoá, không nhận thêm học sinh. Hãy báo giáo viên.");
  const other = already ? null : await otherClass(u.email, u.id, N(c.id));
  if (other) throw new HttpError(409, `Em đang ở lớp ${other}. Mỗi học sinh chỉ ở một lớp: muốn đổi lớp, hãy nhờ giáo viên xoá em khỏi lớp ${other}.`);
  await q(`INSERT INTO class_members (class_id, email, name, user_id) VALUES ($1, $2, $3, $4)
    ON CONFLICT (class_id, email) DO UPDATE SET user_id = EXCLUDED.user_id`, [N(c.id), u.email, str(u.name, 120), u.id]);
  send(res, 200, { ok: true, class_id: N(c.id), class_name: c.name, already });
} };

// ---------- học sinh trong lớp ----------
// Mỗi dòng một học sinh: "email", "Tên <email>", "email, Tên", "Tên<TAB>email"… (chép từ Excel được)
function parseMembers(text){
  const out = new Map();
  for (const line of String(text || "").split(/\r?\n/).slice(0, 400)){
    const m = line.match(/[^\s<>"',;:()\[\]]+@[^\s<>"',;:()\[\]]+\.[a-z]{2,24}/i); if (!m) continue;
    const email = m[0].toLowerCase(); if (!EMAIL.test(email)) continue;
    const name = line.replace(m[0], "").replace(/[<>"\[\]()\t,;]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
    out.set(email, name);
  }
  return [...out].map(([email, name]) => ({ email, name }));
}
ACTIONS.members = {
  GET: async (req, res) => {
    const u = await needTeacher(req), id = intId(query(req).get("class")); await ownClass(u, id);
    const rows = await q(`SELECT m.email, m.name, m.group_name, m.user_id, u.name AS account_name, u.last_login
      FROM class_members m LEFT JOIN users u ON u.id = m.user_id WHERE m.class_id = $1 ORDER BY m.email`, [id]);
    send(res, 200, { members: rows.map(r => ({ email: r.email, name: r.name || r.account_name || "", group: r.group_name, joined: r.user_id !== null, last_login: r.last_login })).sort(byName) });
  },
  POST: async (req, res) => {
    const u = await needTeacher(req), b = await readJsonBody(req, 200000), id = intId(b.class); await ownClass(u, id);
    const list = parseMembers(b.text);
    if (!list.length) throw new HttpError(400, "Không tìm thấy email nào");
    const skipped = [];
    for (const m of list){
      const other = (await q("SELECT 1 FROM class_members WHERE class_id = $1 AND email = $2", [id, m.email])).length ? null : await otherClass(m.email, null, id);
      if (other){ skipped.push({ email: m.email, class: other }); continue; }
      await q(`INSERT INTO class_members (class_id, email, name, user_id) VALUES ($1, $2, $3, (SELECT id FROM users WHERE email = $2))
        ON CONFLICT (class_id, email) DO UPDATE SET name = CASE WHEN EXCLUDED.name <> '' THEN EXCLUDED.name ELSE class_members.name END`, [id, m.email, m.name]);
    }
    send(res, 200, { ok: true, added: list.length - skipped.length, skipped });
  },
  DELETE: async (req, res) => {
    const u = await needTeacher(req), p = query(req), id = intId(p.get("class")); await ownClass(u, id);
    await q("DELETE FROM class_members WHERE class_id = $1 AND email = $2", [id, str(p.get("email"), 254).toLowerCase()]);
    send(res, 200, { ok: true });
  }
};
ACTIONS.member_edit = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 4096), id = intId(b.class); await ownClass(u, id);
  await q("UPDATE class_members SET name = $3, group_name = $4 WHERE class_id = $1 AND email = $2", [id, str(b.email, 254).toLowerCase(), str(b.name, 120), str(b.group, 40)]);
  send(res, 200, { ok: true });
} };

// ---------- giao bài ----------
function assignmentFields(b){
  const lesson = str(b.lesson, 60); if (!LESSON_ID.test(lesson)) throw new HttpError(400, "Bài học không hợp lệ");
  const open = date(b.open_at), due = date(b.due_at);
  if (open && due && due < open) throw new HttpError(400, "Hạn nộp phải sau ngày mở");
  const grading = ["score", "questions"].includes(b.grading) ? b.grading : "rating";
  return [lesson, str(b.title, 160), str(b.week, 40), str(b.period, 40), open, due, str(b.instructions, 4000), b.need_photo === true, grading, grading === "questions" ? JSON.stringify(cleanQMax(b.q_max)) : null];
}
// điểm tối đa từng câu: 1–20 câu, mỗi câu > 0, bước 0,25, cộng đủ 10
function cleanQMax(v){
  if (!Array.isArray(v) || !v.length || v.length > 20) throw new HttpError(400, "Chấm theo câu: nhập điểm tối đa của 1 đến 20 câu");
  const a = v.map(Number);
  if (a.some(x => !(x > 0) || x > 10 || Math.abs(x * 4 - Math.round(x * 4)) > 1e-9)) throw new HttpError(400, "Chấm theo câu: điểm mỗi câu lớn hơn 0, không quá 10, chia hết cho 0,25");
  const sum = a.reduce((s, x) => s + x, 0);
  if (Math.abs(sum - 10) > 1e-9) throw new HttpError(400, `Chấm theo câu: tổng điểm các câu phải bằng 10 (đang là ${+sum.toFixed(2)})`);
  return a;
}
ACTIONS.assignments = {
  GET: async (req, res) => {
    const u = await needTeacher(req), id = intId(query(req).get("class")); await ownClass(u, id);
    const rows = await q(`SELECT a.id, a.lesson_id, a.title, a.week_label, a.period_label, a.open_at, a.due_at, a.instructions, a.need_photo, a.grading, a.q_max, a.created_at,
        (SELECT count(*) FROM submissions s WHERE s.assignment_id = a.id AND s.status = 'submitted') AS submitted,
        (SELECT count(*) FROM submissions s WHERE s.assignment_id = a.id AND s.completed) AS completed,
        (SELECT count(*) FROM submissions s JOIN grades g ON g.submission_id = s.id WHERE s.assignment_id = a.id) AS graded,
        (SELECT count(*) FROM submissions s JOIN grades g ON g.submission_id = s.id WHERE s.assignment_id = a.id AND g.returned_at IS NOT NULL) AS returned
      FROM assignments a WHERE a.class_id = $1 ORDER BY a.week_label, a.period_label, a.created_at`, [id]);
    send(res, 200, { assignments: rows.map(r => ({ ...r, id: N(r.id), submitted: N(r.submitted), completed: N(r.completed), graded: N(r.graded), returned: N(r.returned) })) });
  },
  POST: async (req, res) => {
    const u = await needTeacher(req), b = await readJsonBody(req, 16384), id = intId(b.class); await ownClass(u, id);
    const r = await q(`INSERT INTO assignments (class_id, lesson_id, title, week_label, period_label, open_at, due_at, instructions, need_photo, grading, q_max)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`, [id, ...assignmentFields(b)]);
    send(res, 200, { ok: true, id: N(r[0].id) });
  },
  DELETE: async (req, res) => {
    const u = await needTeacher(req), id = intId(query(req).get("id")); await ownAssignment(u, id);
    await q("DELETE FROM assignments WHERE id = $1", [id]); send(res, 200, { ok: true });
  }
};
ACTIONS.assignment_edit = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 16384), id = intId(b.id), old = await ownAssignment(u, id);
  await q(`UPDATE assignments SET lesson_id = $2, title = $3, week_label = $4, period_label = $5, open_at = $6, due_at = $7, instructions = $8, need_photo = $9, grading = $10, q_max = $11
    WHERE id = $1`, [id, ...assignmentFields(b)]);
  // đổi bài học hoặc kiểu chấm: điểm AI đề xuất trước đó không còn đúng thang
  const now = await ownAssignment(u, id), key = a => JSON.stringify([a.lesson_id, a.grading, a.q_max]);
  if (key(old) !== key(now)) await q("UPDATE submissions SET ai = NULL, ai_at = now() WHERE assignment_id = $1 AND ai IS NOT NULL", [id]);
  send(res, 200, { ok: true });
} };

// ---------- phía học sinh ----------
// Điểm và nhận xét chỉ hiện cho học sinh sau khi giáo viên "Trả bài".
ACTIONS.my = { GET: async (req, res) => {
  const u = await needUser(req);
  const rows = await q(`SELECT a.id, a.lesson_id, a.title, a.week_label, a.period_label, a.open_at, a.due_at, a.need_photo, c.name AS class_name,
      s.status, s.completed, s.runs_count, s.submitted_at, s.last_at,
      CASE WHEN g.returned_at IS NOT NULL THEN g.total END AS total, CASE WHEN g.returned_at IS NOT NULL THEN g.rating END AS rating, CASE WHEN g.returned_at IS NOT NULL THEN g.comment END AS comment, g.returned_at,
      CASE WHEN g.returned_at IS NOT NULL THEN g.scores END AS scores, a.grading, a.q_max
    FROM class_members m JOIN classes c ON c.id = m.class_id AND NOT c.archived JOIN assignments a ON a.class_id = c.id
    LEFT JOIN submissions s ON s.assignment_id = a.id AND s.user_id = $1 LEFT JOIN grades g ON g.submission_id = s.id
    WHERE m.user_id = $1 AND (a.open_at IS NULL OR a.open_at <= now())
    ORDER BY a.week_label DESC, a.period_label DESC, a.created_at DESC`, [u.id]);
  const news = await q(`SELECT n.id, n.text, n.created_at, c.name AS class_name FROM announcements n
    JOIN class_members m ON m.class_id = n.class_id AND m.user_id = $1 JOIN classes c ON c.id = n.class_id AND NOT c.archived
    ORDER BY n.created_at DESC LIMIT 10`, [u.id]);
  const classes = await q(`SELECT c.id, c.name FROM class_members m JOIN classes c ON c.id = m.class_id AND NOT c.archived WHERE m.user_id = $1 ORDER BY c.name`, [u.id]);
  send(res, 200, { assignments: rows.map(r => ({ ...r, id: N(r.id), runs_count: N(r.runs_count), total: N(r.total) })),
    news: news.map(n => ({ ...n, id: N(n.id) })), classes: classes.map(c => ({ id: N(c.id), name: c.name })), materials: await myMaterials(u.id) });
} };
const listAttachments = async sid => (await q("SELECT id, name, size, link, created_at FROM attachments WHERE submission_id = $1 ORDER BY id", [sid])).map(a => ({ ...a, id: N(a.id) }));
ACTIONS.sub = { GET: async (req, res) => {
  const u = await needUser(req), id = intId(query(req).get("assignment")), a = await myAssignment(u, id);
  const s = await q(`SELECT s.id, s.notebook, s.cell_runs, s.status, s.completed, s.runs_count, s.submitted_at, g.returned_at,
      CASE WHEN g.returned_at IS NOT NULL THEN g.total END AS total, CASE WHEN g.returned_at IS NOT NULL THEN g.rating END AS rating, CASE WHEN g.returned_at IS NOT NULL THEN g.comment END AS comment,
      CASE WHEN g.returned_at IS NOT NULL THEN g.scores END AS scores
    FROM submissions s LEFT JOIN grades g ON g.submission_id = s.id WHERE s.assignment_id = $1 AND s.user_id = $2`, [id, u.id]);
  const D = require("./_drive");
  send(res, 200, { assignment: { id: N(a.id), lesson_id: a.lesson_id, title: a.title, week_label: a.week_label, period_label: a.period_label, due_at: a.due_at,
      class_name: a.class_name, instructions: a.instructions, need_photo: a.need_photo, grading: a.grading, q_max: a.q_max, photos: await D.hasDrive(N(a.teacher_id)) },
    submission: s[0] ? { ...s[0], id: N(s[0].id), runs_count: N(s[0].runs_count), total: N(s[0].total), attachments: await listAttachments(N(s[0].id)) } : null });
} };
// Trạng thái chạy của từng ô (máy học sinh gửi kèm): chỉ nhận "ok" / "err" / "" cho ô code; đếm theo notebook đã làm sạch.
function cleanCellRuns(ran, nb){
  if (!Array.isArray(ran)) return null;
  const list = nb.map((c, i) => c[0] === "code" && (ran[i] === "ok" || ran[i] === "err") ? ran[i] : "");
  const code = nb.filter(c => c[0] === "code").length;
  return { list, ok: list.filter(x => x === "ok").length, err: list.filter(x => x === "err").length, total: code };
}
async function upsertSubmission(u, id, notebook, submit, ran){
  await myAssignment(u, id);
  const nb = cleanNotebook(notebook), runs = cleanCellRuns(ran, nb);
  const r = await q(`INSERT INTO submissions (assignment_id, user_id, notebook, status, submitted_at, last_at, cell_runs)
      VALUES ($1, $2, $3, CASE WHEN $4 THEN 'submitted' ELSE 'started' END, CASE WHEN $4 THEN now() END, now(), $5)
    ON CONFLICT (assignment_id, user_id) DO UPDATE SET notebook = EXCLUDED.notebook, last_at = now(), cell_runs = COALESCE(EXCLUDED.cell_runs, submissions.cell_runs), auto_stats = NULL,
      ai = CASE WHEN submissions.notebook IS DISTINCT FROM EXCLUDED.notebook OR submissions.cell_runs IS DISTINCT FROM COALESCE(EXCLUDED.cell_runs, submissions.cell_runs) THEN NULL ELSE submissions.ai END,
      status = CASE WHEN $4 THEN 'submitted' ELSE submissions.status END,
      submitted_at = CASE WHEN $4 THEN now() ELSE submissions.submitted_at END
    RETURNING id, status, submitted_at`, [id, u.id, JSON.stringify(nb), !!submit, runs && JSON.stringify(runs)]);
  return { ...r[0], id: N(r[0].id) };
}
ACTIONS.save = { POST: async (req, res) => {
  const u = await needUser(req), b = await readJsonBody(req, 600000);
  send(res, 200, { ok: true, submission: await upsertSubmission(u, intId(b.assignment), b.notebook, false, b.ran) });
} };
ACTIONS.submit = { POST: async (req, res) => {
  const u = await needUser(req), b = await readJsonBody(req, 600000), id = intId(b.assignment), a = await myAssignment(u, id);
  if (a.need_photo){
    const n = await q("SELECT count(*) AS n FROM attachments t JOIN submissions s ON s.id = t.submission_id WHERE s.assignment_id = $1 AND s.user_id = $2", [id, u.id]);
    if (!N(n[0].n)) throw new HttpError(400, "Bài này cần nộp kèm ít nhất 1 ảnh (bấm “Thêm ảnh”)");
  }
  send(res, 200, { ok: true, submission: await upsertSubmission(u, id, b.notebook, true, b.ran) });
} };

// ---------- tiến độ: lượt chạy, thời gian làm bài ----------
function cleanMetrics(m){
  m = m && typeof m === "object" ? m : {};
  const n = (v, hi) => Number.isFinite(+v) ? Math.max(0, Math.min(hi, +v)) : 0;
  return { time: n(m.time, 86400), dist: n(m.dist, 1e5), coll: Math.round(n(m.coll, 1e5)), reached: m.reached === true,
    reachT: m.reachT === null || m.reachT === undefined ? null : n(m.reachT, 86400), left: m.left === true, err: m.err === true, stopped: m.stopped === true };
}
const keyTime = m => m.reachT !== null ? m.reachT : m.time;
async function ensureSubmission(u, id){
  await myAssignment(u, id);
  const r = await q(`INSERT INTO submissions (assignment_id, user_id) VALUES ($1, $2)
    ON CONFLICT (assignment_id, user_id) DO UPDATE SET last_at = now() RETURNING id, completed, best, runs_count`, [id, u.id]);
  return r[0];
}
ACTIONS.run = { POST: async (req, res) => {
  const u = await needUser(req), b = await readJsonBody(req, 8192), id = intId(b.assignment);
  const s = await ensureSubmission(u, id);
  if (N(s.runs_count) >= 5000) return send(res, 200, { ok: true, ignored: true });
  const m = cleanMetrics(b.metrics), done = b.completed === true && !m.err, best = s.best;
  // kết quả tốt nhất: ưu tiên lượt đạt tiêu chí, rồi thời gian ngắn hơn, rồi quãng đường ngắn hơn
  const better = !best || (done && !best.completed) || (done === !!best.completed && (keyTime(m) < keyTime(best) || (keyTime(m) === keyTime(best) && m.dist < best.dist)));
  await q("INSERT INTO runs (submission_id, ok, completed, metrics) VALUES ($1, $2, $3, $4)", [N(s.id), b.ok !== false && !m.err, done, JSON.stringify(m)]);
  await q(`UPDATE submissions SET runs_count = runs_count + 1, completed = completed OR $2, last_at = now(),
    best = CASE WHEN $3 THEN $4::jsonb ELSE best END WHERE id = $1`, [N(s.id), done, better, JSON.stringify(Object.assign({ completed: done, at: new Date().toISOString() }, m))]);
  send(res, 200, { ok: true });
} };
ACTIONS.beat = { POST: async (req, res) => {
  const u = await needUser(req), b = await readJsonBody(req, 1024), id = intId(b.assignment);
  const sec = Math.round(Math.max(0, Math.min(70, Number(b.seconds) || 0)));   // gửi mỗi phút khi em đang làm bài
  const s = await ensureSubmission(u, id);
  await q("UPDATE submissions SET active_seconds = active_seconds + $2, last_at = now() WHERE id = $1", [N(s.id), sec]);
  send(res, 200, { ok: true });
} };

// Số liệu của bài làm để máy đề xuất điểm (autoGrade trong lessons.js): ô có code thật và chạy được, chất lượng code, theo từng "Câu n".
function codeStats(nb, runs){
  const list = runs && Array.isArray(runs.list) ? runs.list : [], qs = new Map(); let ok = 0, total = 0, cur = null; const src = [];
  (Array.isArray(nb) ? nb : []).forEach((c, i) => {
    const text = String(c[1] || "");
    if (c[0] !== "code"){ const m = /(?:^|\n)[#*\s>]*(?:Câu|Question)\s*(\d{1,2})\b/i.exec(text); if (m) cur = +m[1]; return; }
    const lines = text.split("\n").filter(l => l.trim() && !l.trim().startsWith("#")), good = lines.length > 0 && list[i] === "ok";
    total++; if (good) ok++; if (lines.length) src.push(text);
    if (cur){ const x = qs.get(cur) || [0, 0]; if (good) x[0]++; x[1]++; qs.set(cur, x); }
  });
  const code = src.join("\n"), n = code.split("\n").filter(l => l.trim() && !l.trim().startsWith("#")).length;
  const cq = n ? Math.min(3, 1.5 + (/\b(def|for|while)\b/.test(code) ? 1 : 0) + (/#/.test(code) ? 0.5 : 0) + (n <= 40 ? 0.5 : 0)) : 0;
  return { ok, total, code: cq, q: Object.fromEntries(qs) };
}
// Tính bù cho các bài vừa lưu (auto_stats = NULL) của một lớp / một bài làm
async function fillStats(where, id){
  const rows = await q(`SELECT s.id, md5(s.notebook::text) AS m, s.notebook, s.cell_runs FROM submissions s JOIN assignments a ON a.id = s.assignment_id
    WHERE s.auto_stats IS NULL AND s.notebook IS NOT NULL AND ${where} = $1 LIMIT 300`, [id]);
  if (!rows.length) return;
  const st = rows.map(r => ({ id: N(r.id), m: r.m, v: codeStats(r.notebook, r.cell_runs) }));
  // chỉ ghi khi bài chưa bị lưu đè trong lúc tính
  await q(`UPDATE submissions s SET auto_stats = x.v FROM jsonb_to_recordset($1::jsonb) AS x(id BIGINT, m TEXT, v JSONB)
    WHERE s.id = x.id AND s.auto_stats IS NULL AND md5(s.notebook::text) = x.m`, [JSON.stringify(st)]);
}
// ?since=<now của lần trước>: chỉ trả các bài làm vừa thay đổi (trang Tiến độ hỏi mỗi giây). sig đổi = danh sách lớp / bài giao đổi → tải lại hết.
ACTIONS.progress = { GET: async (req, res) => {
  const u = await needTeacher(req), qs = query(req), id = intId(qs.get("class")); await ownClass(u, id);
  const since = qs.get("since"), from = since ? new Date(since) : null;
  if (from && isNaN(from)) throw new HttpError(400, "Mốc thời gian không hợp lệ");
  const meta = (await q(`SELECT now() AS now,
      (SELECT md5(COALESCE(string_agg(concat_ws('|', email, name, group_name, user_id), ',' ORDER BY email), '')) FROM class_members WHERE class_id = $1) AS m,
      (SELECT md5(COALESCE(string_agg(concat_ws('|', id, lesson_id, title, week_label, period_label, due_at, grading, q_max, ai_guide), ',' ORDER BY id), '')) FROM assignments WHERE class_id = $1) AS a`, [id]))[0];
  const out = { now: new Date(meta.now).toISOString(), sig: meta.m + meta.a };
  const changed = from ? `AND (s.last_at >= $2 OR s.ai_at >= $2 OR g.graded_at >= $2 OR g.returned_at >= $2 OR EXISTS (SELECT 1 FROM attachments t WHERE t.submission_id = s.id AND t.created_at >= $2))` : "";
  const args = from ? [id, new Date(from.getTime() - 3000).toISOString()] : [id];   // lùi 3 giây: không sót giao dịch vừa ghi xong
  const read = () => q(`SELECT s.id, s.assignment_id, m.email, s.status, s.completed, s.runs_count, s.active_seconds, s.best, s.robot_verified,
      s.first_at, s.last_at, s.submitted_at, g.total, g.rating, g.scores, g.comment, g.graded_at, g.auto, g.returned_at, s.cell_runs->'ok' AS cells_ok, s.cell_runs->'err' AS cells_err, s.cell_runs->'total' AS cells_total,
      s.auto_stats, s.ai, (s.auto_stats IS NULL AND s.notebook IS NOT NULL) AS stale, (SELECT count(*) FROM attachments t WHERE t.submission_id = s.id) AS photos,
      (SELECT jsonb_agg(jsonb_build_object('ot', h.old_total, 'or', h.old_rating, 'nt', h.new_total, 'nr', h.new_rating, 'why', h.reason, 'at', h.at, 'by', COALESCE(NULLIF(hu.name, ''), hu.email)) ORDER BY h.id)
        FROM grade_changes h LEFT JOIN users hu ON hu.id = h.changed_by WHERE h.submission_id = s.id) AS changes
    FROM submissions s JOIN assignments a ON a.id = s.assignment_id JOIN class_members m ON m.class_id = a.class_id AND m.user_id = s.user_id
    LEFT JOIN grades g ON g.submission_id = s.id WHERE a.class_id = $1 ${changed}`, args);
  let subs = await read();
  if (subs.some(s => s.stale)){ await fillStats("a.class_id", id); subs = await read(); }
  out.subs = subs.map(({ stale, ...s }) => ({ ...s, id: N(s.id), assignment_id: N(s.assignment_id), runs_count: N(s.runs_count), active_seconds: N(s.active_seconds), total: N(s.total), photos: N(s.photos), cells_ok: N(s.cells_ok), cells_err: N(s.cells_err), cells_total: N(s.cells_total) }));
  if (from) return send(res, 200, out);
  out.assignments = (await q(`SELECT id, lesson_id, title, week_label, period_label, open_at, due_at, need_photo, grading, q_max, ai_guide FROM assignments
    WHERE class_id = $1 ORDER BY week_label, period_label, created_at`, [id])).map(r => ({ ...r, id: N(r.id) }));
  out.members = (await q(`SELECT m.email, m.name, m.group_name, m.user_id, u.name AS account_name FROM class_members m
    LEFT JOIN users u ON u.id = m.user_id WHERE m.class_id = $1 ORDER BY m.email`, [id]))
    .map(r => ({ email: r.email, name: r.name || r.account_name || "", group: r.group_name, joined: r.user_id !== null })).sort(byName);
  send(res, 200, out);
} };

// ---------- xem bài làm và chấm ----------
async function ownSubmission(u, sid){
  const rows = await q(`SELECT s.*, a.lesson_id, a.title, a.class_id, a.due_at, a.need_photo, a.grading, a.q_max, m.name AS member_name, us.email, us.name AS account_name
    FROM submissions s JOIN assignments a ON a.id = s.assignment_id JOIN users us ON us.id = s.user_id
    LEFT JOIN class_members m ON m.class_id = a.class_id AND m.user_id = s.user_id WHERE s.id = $1`, [sid]);
  if (!rows.length) throw new HttpError(404, "Không có bài làm này");
  await ownClass(u, N(rows[0].class_id)); return rows[0];
}
ACTIONS.review = { GET: async (req, res) => {
  const u = await needTeacher(req), sid = intId(query(req).get("submission")), s = await ownSubmission(u, sid);
  if (!s.auto_stats && s.notebook) s.auto_stats = codeStats(s.notebook, s.cell_runs);
  const runs = await q("SELECT at, ok, completed, metrics FROM runs WHERE submission_id = $1 ORDER BY at DESC LIMIT 30", [sid]);
  const g = await q("SELECT scores, total, rating, comment, graded_at, returned_at FROM grades WHERE submission_id = $1", [sid]);
  send(res, 200, { submission: { id: sid, assignment_id: N(s.assignment_id), lesson_id: s.lesson_id, title: s.title, due_at: s.due_at, class_id: N(s.class_id),
    student: { email: s.email, name: s.member_name || s.account_name || "" }, notebook: s.notebook, status: s.status, completed: s.completed,
    runs_count: N(s.runs_count), active_seconds: N(s.active_seconds), best: s.best, submitted_at: s.submitted_at, first_at: s.first_at, last_at: s.last_at,
    robot_verified: s.robot_verified, need_photo: s.need_photo, grading: s.grading, q_max: s.q_max, cell_runs: s.cell_runs, auto_stats: s.auto_stats, ai: s.ai, attachments: await listAttachments(sid) }, runs, grade: g[0] ? { ...g[0], total: N(g[0].total) } : null });
} };
// Bài kiểm tra: 3 tiêu chí 4 + 3 + 3 (bước 0.5), cộng thẳng ra điểm /10.
const SCORE_MAX = { task: 4, optim: 3, code: 3 }, SCORE_NAME = { task: "Hoàn thành nhiệm vụ", optim: "Tối ưu", code: "Chất lượng code" };
function cleanScores(sc){
  sc = sc || {}; const p = k => { const n = Math.round(Number(sc[k])*2)/2; if (!(n >= 0 && n <= SCORE_MAX[k])) throw new HttpError(400, `${SCORE_NAME[k]}: điểm từ 0 đến ${SCORE_MAX[k]}`); return n; };
  const scores = { task: p("task"), optim: p("optim"), code: p("code") };
  return { scores, total: scores.task + scores.optim + scores.code, rating: null };
}
// Bài thường: xếp loại T = Tốt, K = Khá, D = Đạt, C = Chưa đạt (không có điểm số)
const RATINGS = ["T", "K", "D", "C"];
function cleanGrade(grading, b, qmax){
  // giáo viên sửa thẳng điểm tổng trên bảng: chỉ lưu tổng, không tự bịa điểm từng phần
  if (grading !== "rating" && b && !b.scores && b.total !== undefined && b.total !== null && b.total !== ""){
    const n = Math.round(Number(b.total) * 4) / 4; if (!(n >= 0 && n <= 10)) throw new HttpError(400, "Điểm từ 0 đến 10");
    return { scores: {}, total: n, rating: null };
  }
  if (grading === "score") return cleanScores(b.scores);
  if (grading === "questions"){
    const q = b.scores && b.scores.q, mx = Array.isArray(qmax) ? qmax.map(Number) : [];
    if (!Array.isArray(q) || q.length !== mx.length) throw new HttpError(400, `Hãy chấm đủ ${mx.length} câu`);
    const s = q.map((v, i) => { const n = Math.round(Number(v) * 4) / 4; if (!(n >= 0 && n <= mx[i])) throw new HttpError(400, `Câu ${i + 1}: điểm từ 0 đến ${mx[i]}`); return n; });
    return { scores: { q: s }, total: Math.round(s.reduce((a, x) => a + x, 0) * 100) / 100, rating: null };
  }
  if (!RATINGS.includes(b.rating)) throw new HttpError(400, "Hãy chọn xếp loại: Tốt, Khá, Đạt hoặc Chưa đạt");
  return { scores: {}, total: null, rating: b.rating };
}
// reason khác null: ghi điểm cũ → điểm mới vào grade_changes trong cùng một lệnh với việc đổi điểm
const saveGrade = (sid, g, comment, uid, auto, reason = null) => q(`WITH h AS (INSERT INTO grade_changes (submission_id, old_total, old_rating, old_scores, new_total, new_rating, new_scores, reason, changed_by)
      SELECT submission_id, total, rating, scores, $3, $4, $2, $8::text, $6 FROM grades WHERE submission_id = $1 AND $8::text IS NOT NULL)
    INSERT INTO grades (submission_id, scores, total, rating, comment, graded_by, graded_at, auto) VALUES ($1, $2, $3, $4, $5, $6, now(), $7)
    ON CONFLICT (submission_id) DO UPDATE SET scores = EXCLUDED.scores, total = EXCLUDED.total, rating = EXCLUDED.rating, comment = EXCLUDED.comment, graded_by = EXCLUDED.graded_by, graded_at = now(), auto = EXCLUDED.auto`,
    [sid, JSON.stringify(g.scores), g.total, g.rating, comment, uid, auto === true, reason]);
// Chấm một em; auto = giáo viên duyệt điểm máy đề xuất; return = trả bài luôn
ACTIONS.grade = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 16384), sid = intId(b.submission), s = await ownSubmission(u, sid);
  const g = cleanGrade(s.grading, b, s.q_max), cur = (await q("SELECT total, rating, scores, graded_at, returned_at FROM grades WHERE submission_id = $1", [sid]))[0];
  // bài đã trả mà đổi điểm = phúc khảo: bắt buộc có lý do. Em nộp lại rồi chấm lại thì không cần, nhưng vẫn ghi lịch sử
  let reason = null; const key = x => JSON.stringify([N(x.total), x.rating, Object.entries(x.scores || {}).sort()]);
  if (cur && cur.returned_at && key(cur) !== key(g)){
    reason = str(b.reason, 1000) || (s.submitted_at && new Date(s.submitted_at) > new Date(cur.graded_at) ? "Chấm lại sau khi học sinh nộp lại" : "");
    if (!reason) throw new HttpError(400, "Bài đã trả cho học sinh: hãy ghi lý do điều chỉnh điểm (phúc khảo)");
  }
  await saveGrade(sid, g, str(b.comment, 4000), u.id, b.auto, reason);
  if (b.return === true) await q("UPDATE grades SET returned_at = now() WHERE submission_id = $1", [sid]);
  send(res, 200, { ok: true, total: g.total, rating: g.rating });
} };
// Duyệt điểm máy đề xuất cho nhiều em một bài, mỗi em một điểm: { assignment, items: [{ submission, scores | rating }] }. Không đụng bài đã chấm.
ACTIONS.grade_auto = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 1048576), aid = intId(b.assignment), A = await ownAssignment(u, aid);
  const items = new Map((Array.isArray(b.items) ? b.items : []).slice(0, 500).map(x => [intId(x && x.submission), { ...cleanGrade(A.grading, x, A.q_max), comment: str(x.comment, 1000), auto: x.auto !== false }]));
  if (!items.size) throw new HttpError(400, "Không có bài nào để duyệt");
  const rows = await q(`SELECT s.id, (g.submission_id IS NOT NULL) AS graded FROM submissions s LEFT JOIN grades g ON g.submission_id = s.id
    WHERE s.assignment_id = $1 AND s.id = ANY($2::bigint[])`, [aid, [...items.keys()]]);
  if (rows.length !== items.size) throw new HttpError(400, "Có bài làm không thuộc bài được giao này");
  const todo = rows.filter(r => !r.graded); for (const r of todo){ const g = items.get(N(r.id)); await saveGrade(N(r.id), g, g.comment, u.id, g.auto); }
  send(res, 200, { ok: true, graded: todo.length, kept: rows.length - todo.length });
} };

// ---------- AI chấm thử: chỉ đề xuất, giáo viên duyệt mới thành điểm ----------
// { submission, lesson: ô của đề gốc, force } → { ai, wait, day }. Mỗi lượt một bài; wait > 0: hết hạn mức phút, gọi lại sau wait giây.
ACTIONS.ai_grade = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 700000), sid = intId(b.submission), s = await ownSubmission(u, sid);
  if (s.status !== "submitted" || !Array.isArray(s.notebook) || !s.notebook.length) throw new HttpError(400, "Em này chưa nộp bài");
  const x = (await q(`SELECT md5(concat(s.notebook::text, s.cell_runs::text)) AS m, a.ai_guide FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE s.id = $1`, [sid]))[0];
  const names = (await q(`SELECT m.name, u.name AS account FROM class_members m LEFT JOIN users u ON u.id = m.user_id WHERE m.class_id = $1`, [N(s.class_id)])).flatMap(r => [r.name, r.account]).filter(Boolean);
  const A = require("./_ai"), prev = b.force !== true && s.ai && s.ai.more ? s.ai : null;
  const r = await A.gradeWithAi({ notebook: s.notebook, cell_runs: s.cell_runs, lesson: b.lesson, names, grading: s.grading, qMax: s.q_max, title: s.title || s.lesson_id, guide: x.ai_guide, metrics: A.metricsText(s) }, prev);
  // em nộp lại, hoặc thầy cô đổi tiêu chí trong lúc AI chấm: bỏ kết quả cũ
  if (r.ai && !(await q(`UPDATE submissions s SET ai = $2, ai_at = now() FROM assignments a WHERE s.id = $1 AND a.id = s.assignment_id AND a.ai_guide = $4 AND md5(concat(s.notebook::text, s.cell_runs::text)) = $3 RETURNING s.id`, [sid, JSON.stringify(r.ai), x.m, x.ai_guide])).length) return send(res, 200, { ok: true, ai: null, wait: 1, day: false });
  send(res, 200, { ok: true, ...r });
} };
ACTIONS.ai_guide = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 32768), id = intId(b.assignment); await ownAssignment(u, id);
  const r = await q("UPDATE assignments SET ai_guide = $2 WHERE id = $1 AND ai_guide <> $2 RETURNING id", [id, str(b.guide, 2500)]);
  // tiêu chí mới: các bài chưa chấm phải để AI chấm lại
  if (r.length) await q("UPDATE submissions s SET ai = NULL, ai_at = now() WHERE s.assignment_id = $1 AND s.ai IS NOT NULL AND NOT EXISTS (SELECT 1 FROM grades g WHERE g.submission_id = s.id)", [id]);
  send(res, 200, { ok: true, changed: r.length > 0 });
} };

// ---------- trả bài: học sinh chỉ thấy điểm + nhận xét sau khi giáo viên trả ----------
// { submission } trả một em, hoặc { assignment } trả mọi bài đã chấm của bài được giao đó.
ACTIONS.return = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 1024);
  let r;
  if (b.submission){
    const sid = intId(b.submission); await ownSubmission(u, sid);
    r = await q("UPDATE grades SET returned_at = now() WHERE submission_id = $1 RETURNING submission_id", [sid]);
    if (!r.length) throw new HttpError(400, "Hãy lưu điểm trước khi trả bài");
  } else {
    const id = intId(b.assignment); await ownAssignment(u, id);
    r = await q(`UPDATE grades SET returned_at = now() WHERE returned_at IS NULL AND submission_id IN (SELECT id FROM submissions WHERE assignment_id = $1)
      RETURNING submission_id`, [id]);
  }
  send(res, 200, { ok: true, returned: r.length });
} };

// ---------- bảng tin lớp ----------
ACTIONS.announcements = {
  GET: async (req, res) => {
    const u = await needTeacher(req), id = intId(query(req).get("class")); await ownClass(u, id);
    send(res, 200, { list: (await q("SELECT id, text, created_at FROM announcements WHERE class_id = $1 ORDER BY created_at DESC LIMIT 50", [id])).map(n => ({ ...n, id: N(n.id) })) });
  },
  POST: async (req, res) => {
    const u = await needTeacher(req), b = await readJsonBody(req, 8192), id = intId(b.class); await ownClass(u, id);
    const text = str(b.text, 2000); if (!text) throw new HttpError(400, "Hãy nhập nội dung thông báo");
    await q("INSERT INTO announcements (class_id, text) VALUES ($1, $2)", [id, text]); send(res, 200, { ok: true });
  },
  DELETE: async (req, res) => {
    const u = await needTeacher(req), id = intId(query(req).get("id"));
    const r = (await q("SELECT class_id FROM announcements WHERE id = $1", [id]))[0]; if (!r) throw new HttpError(404, "Không có thông báo này");
    await ownClass(u, N(r.class_id)); await q("DELETE FROM announcements WHERE id = $1", [id]); send(res, 200, { ok: true });
  }
};

// ---------- tài liệu giáo viên chia sẻ cho lớp (lưu trên Google Drive của giáo viên) ----------
const MAX_MATERIAL = 500 * 1024 * 1024;
const matRow = m => ({ id: N(m.id), name: m.name, size: N(m.size), mime: m.mime, note: m.note, link: m.link, assignment_id: N(m.assignment_id), group: m.group_name || "",
  download: require("./_drive").downloadUrl(m.drive_file_id), created_at: m.created_at });
async function teacherDrive(u, cls){
  const D = require("./_drive"), tid = N(cls.teacher_id);
  if (!(await D.hasDrive(tid))) throw new HttpError(409, tid === u.id ? "Hãy bấm “Kết nối Google Drive” trước khi tải tài liệu lên" : "Giáo viên của lớp chưa kết nối Google Drive");
  const tu = (await q("SELECT id, email, name FROM users WHERE id = $1", [tid]))[0];
  return { D, tok: await D.token(tid), teacher: { id: tid, email: tu.email, name: tu.name } };
}
async function classForMaterials(u, id){
  await ownClass(u, id);
  return (await q("SELECT id, name, teacher_id, drive_folder_id, materials_folder_id, material_groups FROM classes WHERE id = $1", [id]))[0];
}
// Nơi lưu tệp: thư mục Tài liệu của một lớp, hoặc { global: true } = Tài liệu chung của admin (Drive của chính admin).
// b.group (tuỳ chọn): tên nhóm do giáo viên đặt, lưu vào một thư mục con riêng để dễ quản lý.
async function materialTarget(u, b){
  const group = str(b.group, 100);
  if (/^(__proto__|prototype|constructor)$/.test(group)) throw new HttpError(400, "Tên nhóm không hợp lệ");
  if (b.global === true){
    if (u.role !== "admin") throw new HttpError(403, "Chỉ admin mới tải tài liệu chung");
    const { D, tok, teacher } = await teacherDrive(u, { teacher_id: u.id });
    const folder = group ? await D.ensurePublicGroupFolder(tok, teacher, group) : await D.ensurePublicFolder(tok, teacher);
    return { D, tok, teacher, classId: null, folder, group };
  }
  const cls = await classForMaterials(u, intId(b.class)), { D, tok, teacher } = await teacherDrive(u, cls);
  const folder = group ? await D.ensureClassGroupFolder(tok, teacher, cls, group) : await D.ensureMaterialsFolder(tok, teacher, cls);
  return { D, tok, teacher, classId: N(cls.id), folder, group };
}
ACTIONS.materials = {
  GET: async (req, res) => {
    const u = await needTeacher(req), p = query(req);
    if (p.get("global") === "1"){
      if (u.role !== "admin") throw new HttpError(403, "Chỉ admin");
      return send(res, 200, { materials: (await q("SELECT * FROM materials WHERE class_id IS NULL ORDER BY created_at DESC")).map(matRow) });
    }
    const id = intId(p.get("class")); await ownClass(u, id);
    send(res, 200, { materials: (await q("SELECT * FROM materials WHERE class_id = $1 ORDER BY created_at DESC", [id])).map(matRow) });
  },
  DELETE: async (req, res) => {
    const u = await needTeacher(req), id = intId(query(req).get("id"));
    const m = (await q("SELECT * FROM materials WHERE id = $1", [id]))[0]; if (!m) throw new HttpError(404, "Không có tài liệu này");
    let owner;
    if (m.class_id === null){ if (u.role !== "admin") throw new HttpError(403, "Chỉ admin mới xoá tài liệu chung"); owner = { teacher_id: m.owner_id }; }
    else owner = await classForMaterials(u, N(m.class_id));
    try { const { D, tok } = await teacherDrive(u, owner); await D.remove(tok, m.drive_file_id); } catch (e){ if (e.status !== 409) throw e; }
    await q("DELETE FROM materials WHERE id = $1", [id]); send(res, 200, { ok: true });
  }
};
// Bước 1: mở phiên tải lên thẳng Google Drive. Bước 2 (material_done): ghi nhận tệp, mở quyền xem bằng link.
ACTIONS.material_start = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 4096);
  const name = str(b.name, 200), size = Number(b.size);
  if (!name) throw new HttpError(400, "Thiếu tên tệp");
  if (!(size > 0 && size <= MAX_MATERIAL)) throw new HttpError(413, "Tệp tối đa 500 MB");
  const { D, tok, folder } = await materialTarget(u, b);
  const origin = (req.headers.origin || "").trim() || require("./_lib").siteOrigin(req);
  send(res, 200, { ok: true, upload_url: await D.startResumable(tok, folder, name, str(b.mime, 120) || "application/octet-stream", size, origin) });
} };
ACTIONS.material_done = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 8192);
  const fid = str(b.file_id, 200); if (!/^[\w-]{1,200}$/.test(fid)) throw new HttpError(400, "Mã tệp không hợp lệ");
  const { D, tok, teacher, classId, folder } = await materialTarget(u, b);
  const f = await D.fileInfo(tok, fid);
  if (f.trashed || !(f.parents || []).includes(folder)) throw new HttpError(400, "Tệp không nằm trong thư mục Tài liệu");
  let aid = null; if (b.assignment && classId){ aid = intId(b.assignment); const a = await ownAssignment(u, aid); if (N(a.class_id) !== classId) throw new HttpError(400, "Bài được giao không thuộc lớp này"); }
  await D.makePublic(tok, fid);
  const r = await q(`INSERT INTO materials (class_id, assignment_id, owner_id, drive_file_id, name, mime, size, link, note, group_name) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
    [classId, aid, teacher.id, fid, str(f.name, 200), str(f.mimeType, 120), Number(f.size) || 0, f.webViewLink || null, str(b.note, 500), str(b.group, 100)]);
  send(res, 200, { ok: true, material: matRow(r[0]) });
} };
// Tài liệu chung của admin: ai cũng xem được, không cần đăng nhập.
ACTIONS.public_materials = { GET: async (req, res) => {
  const rows = await q("SELECT * FROM materials WHERE class_id IS NULL ORDER BY created_at DESC LIMIT 200");
  send(res, 200, { materials: rows.map(m => { const r = matRow(m); delete r.link; delete r.assignment_id; return r; }) });
} };
// Học sinh: tài liệu của các lớp em đang học.
const myMaterials = async uid => (await q(`SELECT t.*, c.name AS class_name FROM materials t JOIN class_members m ON m.class_id = t.class_id AND m.user_id = $1
  JOIN classes c ON c.id = t.class_id AND NOT c.archived ORDER BY t.created_at DESC LIMIT 200`, [uid])).map(m => ({ ...matRow(m), class_name: m.class_name }));

// ---------- admin: thư mục Drive của các giáo viên, kiểm tra cấu hình ----------
ACTIONS.drive_overview = { GET: async (req, res) => {
  await requireRole(req, ["admin"]);
  const t = await q(`SELECT u.id, u.email, u.name, d.root_link, d.shared_with, (tk.scopes LIKE '%drive.file%') AS connected,
      (SELECT count(*) FROM classes c WHERE c.teacher_id = u.id) AS classes
    FROM users u LEFT JOIN teacher_drive d ON d.user_id = u.id LEFT JOIN teacher_tokens tk ON tk.user_id = u.id
    WHERE u.role = 'teacher' OR d.user_id IS NOT NULL OR EXISTS (SELECT 1 FROM classes c WHERE c.teacher_id = u.id) ORDER BY u.email`);
  const c = await q(`SELECT c.id, c.name, c.teacher_id, c.drive_link, c.archived, (SELECT count(*) FROM class_members m WHERE m.class_id = c.id) AS members
    FROM classes c ORDER BY c.archived, c.name`);
  send(res, 200, { teachers: t.map(x => ({ id: N(x.id), email: x.email, name: x.name, connected: !!x.connected, root_link: x.root_link, shared: String(x.shared_with || "").split(",").filter(Boolean), classes: N(x.classes) })),
    classes: c.sort((a, b) => a.archived - b.archived || byClass(a, b)).map(x => ({ id: N(x.id), name: x.name, teacher_id: N(x.teacher_id), drive_link: x.drive_link, archived: x.archived, members: N(x.members) })) });
} };
ACTIONS.config = { GET: async (req, res) => {
  await requireRole(req, ["admin"]);
  let db = null; try { await q("SELECT 1 FROM users LIMIT 1"); db = true; } catch (e){ db = e.message; }
  const k = n => (env(n) || "").length;
  send(res, 200, { checks: [
    { key: "google", ok: !!(env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET")), fix: "Vercel → Environment Variables: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET (Google Cloud → Credentials → OAuth client Web)" },
    { key: "db", ok: db === true, detail: db === true ? "" : db, fix: "Vercel → Storage → Neon Postgres gắn vào dự án (biến DATABASE_URL), rồi Redeploy" },
    { key: "auth_secret", ok: k("AUTH_SECRET") >= 16, fix: "AUTH_SECRET: chuỗi ngẫu nhiên ≥ 16 ký tự" },
    { key: "token_key", ok: k("TOKEN_ENC_KEY") >= 16 && env("TOKEN_ENC_KEY") !== env("AUTH_SECRET"), fix: "TOKEN_ENC_KEY: chuỗi ngẫu nhiên ≥ 16 ký tự, khác AUTH_SECRET" },
    { key: "admins", ok: adminEmails().length > 0, detail: adminEmails().join(", "), fix: "ADMIN_EMAILS: Gmail của admin, cách nhau dấu phẩy" },
    { key: "content", ok: !!(env("GITHUB_TOKEN") && env("GITHUB_DATA_REPO")) || !!env("JBL_DATA_DIR"), fix: "GITHUB_TOKEN + GITHUB_DATA_REPO: repo riêng lưu bài học, sa bàn (không bắt buộc nếu chỉ dùng bài có sẵn)" }
  ] });
} };

// ---------- tiết học trực tiếp: luân phiên nhóm dùng robot thật ----------
// state = { on, groups: [tên nhóm theo thứ tự], minutes, startedAt, assignment }. Nhóm hiện tại tính theo đồng hồ, không cần ghi liên tục.
function liveNow(st){
  if (!st || !st.on || !Array.isArray(st.groups) || !st.groups.length || !(st.minutes > 0)) return null;
  const el = Math.max(0, (Date.now() - Date.parse(st.startedAt))/1000), slot = st.minutes*60, i = Math.floor(el/slot);
  return { group: st.groups[i % st.groups.length], next: st.groups[(i + 1) % st.groups.length], remaining: Math.round(slot - el % slot), round: i, minutes: st.minutes, groups: st.groups, assignment: st.assignment || null };
}
ACTIONS.live = {
  GET: async (req, res) => {
    const u = await needTeacher(req), id = intId(query(req).get("class")); await ownClass(u, id);
    const r = await q("SELECT state FROM live WHERE class_id = $1", [id]); const st = r[0] ? r[0].state : null;
    send(res, 200, { state: st, now: liveNow(st) });
  },
  POST: async (req, res) => {
    const u = await needTeacher(req), b = await readJsonBody(req, 8192), id = intId(b.class); await ownClass(u, id);
    const groups = (Array.isArray(b.groups) ? b.groups : []).map(g => str(g, 40)).filter(Boolean).slice(0, 20);
    const st = { on: b.on === true && groups.length > 0, groups, minutes: Math.max(1, Math.min(120, Math.round(Number(b.minutes) || 10))),
      startedAt: date(b.startedAt) || new Date().toISOString(), assignment: b.assignment ? intId(b.assignment) : null };
    await q(`INSERT INTO live (class_id, state, updated_at) VALUES ($1, $2, now()) ON CONFLICT (class_id) DO UPDATE SET state = EXCLUDED.state, updated_at = now()`, [id, JSON.stringify(st)]);
    send(res, 200, { ok: true, state: st, now: liveNow(st) });
  }
};
ACTIONS.my_live = { GET: async (req, res) => {
  const u = await needUser(req);
  const rows = await q(`SELECT c.id, c.name, m.group_name, l.state FROM class_members m JOIN classes c ON c.id = m.class_id AND NOT c.archived
    JOIN live l ON l.class_id = c.id WHERE m.user_id = $1 AND l.updated_at > now() - interval '12 hours'`, [u.id]);
  const out = rows.map(r => ({ class_id: N(r.id), class_name: r.name, my_group: r.group_name, now: liveNow(r.state) })).filter(x => x.now);
  send(res, 200, { live: out });
} };
ACTIONS.verify = { POST: async (req, res) => {
  const u = await needTeacher(req), b = await readJsonBody(req, 1024), sid = intId(b.submission); await ownSubmission(u, sid);
  await q("UPDATE submissions SET robot_verified = $2 WHERE id = $1", [sid, b.value === true]); send(res, 200, { ok: true });
} };


module.exports = handle(async (req, res) => {
  const a = query(req).get("a"), h = ACTIONS[a] && ACTIONS[a][req.method];
  if (!h) throw new HttpError(404, "Không có");
  await h(req, res);
});
module.exports.ACTIONS = ACTIONS;
module.exports.helpers = { q, N, str, intId, ownClass, ownAssignment, myAssignment, ownSubmission, ensureSubmission, needUser, needTeacher, cleanNotebook };
