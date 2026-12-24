// Máy chủ thử giống Vercel: tệp tĩnh + CSP + rewrites + /api/*. CSDL PGlite trong bộ nhớ, Google (OAuth + Drive) giả lập, không gọi mạng.
// Chạy tay: node tests/server.js  → http://127.0.0.1:5175   (đăng nhập thử: POST /api/auth?a=dev {"email","name","role"})
const http = require("http"), fs = require("fs"), os = require("os"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
Object.assign(process.env, {
  JBL_DATA_DIR: fs.mkdtempSync(path.join(os.tmpdir(), "jbl-test-")), JBL_PGLITE: "memory://",
  JBL_DEV_LOGIN: "1", ADMIN_EMAILS: "admin@test.local", ADMIN_USERNAME: "admin", ADMIN_PASSWORD: "local-test-pass",
  AUTH_SECRET: "local-test-secret-0123456789", TOKEN_ENC_KEY: "local-test-enc-key-0123456789",
  GOOGLE_CLIENT_ID: "local-fake.apps.googleusercontent.com", GOOGLE_CLIENT_SECRET: "local-fake", GROQ_API_KEY: "gsk-test"
});

/* ---------- Google giả lập ---------- */
const MOCK = { files: {}, sessions: {}, data: {}, next: 1 };
const jres = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "Content-Type": "application/json" } });
const b64u = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const realFetch = global.fetch;
const newId = () => "f" + MOCK.next++;
async function drive(u, opt){
  const url = new URL(u), m = (opt.method || "GET") + " " + url.pathname;
  if (opt.headers && opt.headers.Authorization !== "Bearer at") return jres({ error: { message: "bad token" } }, 401);
  if (m === "POST /drive/v3/files"){ const b = JSON.parse(opt.body), id = newId(); MOCK.files[id] = { id, name: b.name, parents: b.parents || [], folder: true, shared: [] }; return jres({ id, webViewLink: "https://drive.google.com/drive/folders/" + id }); }
  if (m === "POST /upload/drive/v3/files" && url.searchParams.get("uploadType") === "resumable"){
    const b = JSON.parse(opt.body), sid = "s" + MOCK.next++;
    MOCK.sessions[sid] = { name: b.name, parents: b.parents, mime: opt.headers["X-Upload-Content-Type"] };
    return new Response("", { status: 200, headers: { location: opt.headers.Origin + "/__gup/" + sid } });
  }
  if (m === "POST /upload/drive/v3/files"){
    const raw = Buffer.from(opt.body), s = raw.toString("latin1"), i1 = s.indexOf("\r\n\r\n") + 4, j1 = s.indexOf("\r\n--", i1);
    const meta = JSON.parse(Buffer.from(s.slice(i1, j1), "latin1").toString("utf8")), i2 = s.indexOf("\r\n\r\n", j1) + 4, j2 = s.lastIndexOf("\r\n--"), id = newId();
    MOCK.files[id] = { id, name: meta.name, parents: meta.parents, size: j2 - i2, shared: [] }; MOCK.data[id] = raw.subarray(i2, j2);
    return jres({ id, webViewLink: "https://drive.google.com/file/d/" + id + "/view" });
  }
  const r = /^(GET|DELETE|POST) \/drive\/v3\/files\/([^/]+)(\/permissions)?$/.exec(m), f = r && MOCK.files[decodeURIComponent(r[2])];
  if (!r) return jres({ error: { message: "mock: không hỗ trợ " + m } }, 404);
  if (!f) return jres({ error: { message: "File not found" } }, 404);
  if (r[3]){ const b = JSON.parse(opt.body); f.shared.push(b.emailAddress || b.type); return jres({ id: "p1" }); }
  if (r[1] === "DELETE"){ delete MOCK.files[f.id]; delete MOCK.data[f.id]; return new Response(null, { status: 204 }); }
  if (url.searchParams.get("alt") === "media") return new Response(MOCK.data[f.id], { headers: { "content-type": "image/jpeg" } });
  return jres({ id: f.id, trashed: false, name: f.name, parents: f.parents, size: String(f.size || 0), mimeType: f.mime || "", webViewLink: "https://drive.google.com/file/d/" + f.id + "/view" });
}
// Groq giả lập: MOCK.groq(body) → { o: câu trả lời } | { status, headers, error }; mặc định cho 75% điểm tối đa
MOCK.groqLog = [];
function groq(opt){
  const b = JSON.parse(opt.body); MOCK.groqLog.push(b);
  const r = MOCK.groq ? MOCK.groq(b) : {};
  if (r.status) return new Response(JSON.stringify({ error: { message: r.error || "" } }), { status: r.status, headers: r.headers || {} });
  const o = {}; for (const k of b.response_format.json_schema.schema.required) o[k] = k === "inject" ? false : k === "reason" ? "Căn cứ thử" : k === "comment" ? "Em làm tốt" : 3;
  return jres({ choices: [{ message: { content: JSON.stringify(Object.assign(o, r.o)) } }] });
}
global.fetch = async (u, opt = {}) => {
  u = String(u);
  if (u === "https://api.groq.com/openai/v1/chat/completions") return groq(opt);
  if (u === "https://oauth2.googleapis.com/token"){
    const p = new URLSearchParams(opt.body);
    if (p.get("grant_type") !== "authorization_code") return String(p.get("refresh_token")).startsWith("rt-") ? jres({ access_token: "at" }) : jres({ error: "invalid_grant" }, 400);
    if (!p.get("code_verifier")) return jres({ error: "invalid_request" }, 400);
    const email = p.get("code");
    return jres({ access_token: "at", refresh_token: "rt-" + email, scope: "openid email https://www.googleapis.com/auth/drive.file",
      id_token: b64u({ alg: "none" }) + "." + b64u({ iss: "https://accounts.google.com", aud: process.env.GOOGLE_CLIENT_ID, exp: Math.floor(Date.now()/1000) + 600, email, email_verified: true, name: email, sub: "sub-" + email }) + ".sig" });
  }
  if (/^https:\/\/www\.googleapis\.com\/(upload\/)?drive\/v3\//.test(u)) return drive(u, opt);
  if (!/^http:\/\/127\.0\.0\.1:/.test(u)) throw new Error("Kiểm thử không được gọi mạng: " + u);
  return realFetch(u, opt);
};

/* ---------- HTTP ---------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".json": "application/json", ".webp": "image/webp" };
function start(port = 0){
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
  const csp = cfg.headers.find(h => h.source === "/(.*)").headers.find(h => h.key === "Content-Security-Policy").value.replace("; upgrade-insecure-requests", "");
  const srv = http.createServer((req, res) => {
    res.setHeader("Content-Security-Policy", csp); res.setHeader("X-Content-Type-Options", "nosniff");
    const u = new URL(req.url, "http://x");
    if (u.pathname.startsWith("/__gup/") && req.method === "PUT"){
      const sid = u.pathname.slice(7), se = MOCK.sessions[sid], chunks = [];
      if (!se){ res.statusCode = 404; return res.end("{}"); }
      req.on("data", c => chunks.push(c)); req.on("end", () => {
        const buf = Buffer.concat(chunks), id = newId(); MOCK.files[id] = { id, name: se.name, parents: se.parents, size: buf.length, mime: se.mime, shared: [] }; MOCK.data[id] = buf; delete MOCK.sessions[sid];
        res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify({ id, name: se.name, size: String(buf.length), mimeType: se.mime }));
      });
      return;
    }
    const m = /^\/api\/([a-z]+)$/.exec(u.pathname);
    if (m){
      const f = path.join(ROOT, "api", m[1] + ".js");
      if (!fs.existsSync(f)){ res.statusCode = 404; return res.end("no api"); }
      return require(f)(req, res);
    }
    let p = u.pathname === "/" ? "/index.html" : u.pathname;
    for (const r of cfg.rewrites || []) if (r.source === p) p = r.destination;
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()){ res.statusCode = 404; return res.end("404"); }
    res.setHeader("Content-Type", TYPES[path.extname(file)] || "application/octet-stream"); res.setHeader("Cache-Control", "no-store");
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(ok => srv.listen(port, "127.0.0.1", () => ok({ base: "http://127.0.0.1:" + srv.address().port, close: () => { srv.closeAllConnections(); srv.close(); }, MOCK })));
}

// Một người dùng có hộp cookie riêng.
function client(base){
  let jar = {};
  const call = async (url, opt = {}) => {
    const r = await realFetch(base + url, { redirect: "manual", ...opt, headers: { Origin: base, Cookie: Object.entries(jar).map(([k, v]) => k + "=" + v).join("; "), ...(opt.body ? { "Content-Type": "application/json" } : {}), ...(opt.headers || {}) } });
    for (const c of r.headers.getSetCookie()){ const [kv] = c.split(";"), i = kv.indexOf("="); jar[kv.slice(0, i)] = kv.slice(i + 1); }
    const type = r.headers.get("content-type") || "";
    return { status: r.status, body: type.includes("json") ? await r.json() : await r.text(), headers: r.headers };
  };
  const get = url => call(url), post = (url, o, opt = {}) => call(url, { method: "POST", body: JSON.stringify(o), ...opt }), del = url => call(url, { method: "DELETE" });
  const login = (email, role) => post("/api/auth?a=dev", { email, name: email.split("@")[0], role });
  // đăng nhập Google giả lập kèm quyền Drive
  const connectDrive = async email => {
    const a = await get("/api/auth?a=google&drive=1&next=/"), st = new URL(a.headers.get("location")).searchParams.get("state");
    return get(`/api/auth?a=callback&state=${st}&code=${encodeURIComponent(email)}`);
  };
  return { get, post, del, login, connectDrive };
}
module.exports = { start, client, ROOT };
if (require.main === module) start(5175).then(s => console.log(s.base));
