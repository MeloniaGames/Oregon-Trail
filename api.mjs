// Classroom API for "The Oregon Trail: Frontier Destiny".
// Accounts, class rosters and saved progress live in Netlify Blobs (zero config).
// Optional env vars: SESSION_SECRET (token signing key), TEACHER_SIGNUP_CODE (gate teacher sign-ups).
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);
export const config = { path: "/api/*" };

const store = (name) => getStore({ name: `ot-${name}`, consistency: "strong" });
const res = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
const fail = (status, error) => res({ error }, status);

/* ---------- crypto helpers ---------- */
let secretCache = null;
async function secret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (secretCache) return secretCache;
  const cfg = store("config");
  let s = await cfg.get("secret");
  if (!s) { s = crypto.randomBytes(32).toString("hex"); await cfg.set("secret", s); }
  return (secretCache = s);
}
async function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", await secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}
async function verify(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const good = crypto.createHmac("sha256", await secret()).update(body).digest("base64url");
  const a = Buffer.from(sig), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    return p.exp > Date.now() ? p : null;
  } catch { return null; }
}
async function hashPw(pw, salt) { return (await scrypt(pw, salt, 64)).toString("hex"); }

/* ---------- data helpers ---------- */
const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
async function newClassCode() {
  const classes = store("classes");
  for (let i = 0; i < 20; i++) {
    const code = Array.from(crypto.randomBytes(6), (b) => CODE_CHARS[b % CODE_CHARS.length]).join("");
    if (!(await classes.get(code))) return code;
  }
  throw new Error("Could not allocate class code");
}
const getUser = (u) => store("users").get(u, { type: "json" });
const getClass = (c) => c ? store("classes").get(c, { type: "json" }) : null;
const publicUser = (u) => ({ username: u.username, displayName: u.displayName, role: u.role, classCode: u.classCode || null });

async function authed(req) {
  const h = req.headers.get("authorization") || "";
  const p = await verify(h.replace(/^Bearer\s+/i, ""));
  if (!p) return null;
  const user = await getUser(p.u);
  return user || null;
}

function sanitizeSummary(s = {}) {
  const n = (v, max = 1e6) => Math.max(0, Math.min(max, Number(v) || 0));
  return {
    phase: ["job", "shop", "trail", "ended"].includes(s.phase) ? s.phase : "job",
    miles: n(s.miles, 2000), day: n(s.day, 1000), place: clean(s.place, 60),
    alive: n(s.alive, 5), party: n(s.party, 5), cash: n(s.cash), food: n(s.food),
    quizDone: n(s.quizDone, 50), quizRight: n(s.quizRight, 50), badges: n(s.badges, 50),
    job: clean(s.job, 30), ending: clean(s.ending, 60), decisions: n(s.decisions, 500),
    journal: n(s.journal, 500), updated: Date.now(),
  };
}

/* ---------- routes ---------- */
export default async (req) => {
  try {
    const url = new URL(req.url);
    const path = url.pathname.replace(/^\/api/, "").replace(/\/$/, "") || "/";
    const method = req.method;
    let body = {};
    if (method !== "GET" && method !== "HEAD") {
      const text = await req.text();
      if (text.length > 200000) return fail(413, "Request too large");
      try { body = text ? JSON.parse(text) : {}; } catch { return fail(400, "Invalid JSON"); }
    }

    if (method === "POST" && path === "/signup") {
      const username = clean(body.username, 24).toLowerCase();
      const displayName = clean(body.displayName, 40) || username;
      const password = String(body.password || "");
      const role = body.role === "teacher" ? "teacher" : "student";
      if (!/^[a-z0-9_]{3,24}$/.test(username)) return fail(400, "Username must be 3-24 letters, numbers or underscores.");
      if (password.length < 6 || password.length > 100) return fail(400, "Password must be at least 6 characters.");
      const users = store("users");
      if (await users.get(username)) return fail(409, "That username is taken. Try another.");
      const user = { username, displayName, role, createdAt: Date.now(), fails: 0 };
      if (role === "teacher") {
        const need = process.env.TEACHER_SIGNUP_CODE;
        if (need && clean(body.teacherKey, 80) !== need) return fail(403, "That teacher access code is not correct.");
        const className = clean(body.className, 60) || `${displayName}'s Class`;
        const code = await newClassCode();
        await store("classes").setJSON(code, { code, teacher: username, name: className, students: [], announcement: "", createdAt: Date.now() });
        user.classCode = code;
      } else if (body.classCode) {
        const code = clean(body.classCode, 12).toUpperCase();
        const cls = await getClass(code);
        if (!cls) return fail(404, "We could not find that class code. Ask your teacher to check it.");
        cls.students = [...new Set([...cls.students, username])];
        await store("classes").setJSON(code, cls);
        user.classCode = code;
      }
      const salt = crypto.randomBytes(16).toString("hex");
      user.salt = salt; user.hash = await hashPw(password, salt);
      await users.setJSON(username, user);
      const token = await sign({ u: username, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 });
      return res({ token, user: publicUser(user) }, 201);
    }

    if (method === "POST" && path === "/login") {
      const username = clean(body.username, 24).toLowerCase();
      const user = await getUser(username);
      const bad = () => fail(401, "Wrong username or password.");
      if (!user) return bad();
      if (user.lockUntil && user.lockUntil > Date.now()) return fail(429, "Too many tries. Please wait a few minutes and try again.");
      const hash = await hashPw(String(body.password || ""), user.salt);
      const ok = hash.length === user.hash.length && crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(user.hash));
      if (!ok) {
        user.fails = (user.fails || 0) + 1;
        if (user.fails >= 8) { user.lockUntil = Date.now() + 5 * 60 * 1000; user.fails = 0; }
        await store("users").setJSON(username, user);
        return bad();
      }
      if (user.fails || user.lockUntil) { user.fails = 0; delete user.lockUntil; await store("users").setJSON(username, user); }
      const token = await sign({ u: username, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 });
      return res({ token, user: publicUser(user) });
    }

    const user = await authed(req);
    if (!user) return fail(401, "Please log in.");

    if (method === "GET" && path === "/me") {
      const cls = await getClass(user.classCode);
      const prog = await store("progress").get(user.username, { type: "json" });
      return res({
        user: publicUser(user),
        class: cls ? { code: cls.code, name: cls.name, announcement: cls.announcement || "" } : null,
        progress: prog ? prog.state : null,
      });
    }

    if (method === "PUT" && path === "/progress") {
      const state = body.state;
      if (!state || typeof state !== "object") return fail(400, "Missing progress.");
      if (JSON.stringify(state).length > 150000) return fail(413, "Progress too large");
      await store("progress").setJSON(user.username, { state, summary: sanitizeSummary(body.summary), updatedAt: Date.now() });
      return res({ ok: true });
    }

    if (method === "DELETE" && path === "/progress") {
      await store("progress").delete(user.username);
      return res({ ok: true });
    }

    if (method === "POST" && path === "/join") {
      if (user.role !== "student") return fail(403, "Only students can join a class.");
      const code = clean(body.classCode, 12).toUpperCase();
      const cls = await getClass(code);
      if (!cls) return fail(404, "We could not find that class code.");
      cls.students = [...new Set([...cls.students, user.username])];
      await store("classes").setJSON(code, cls);
      user.classCode = code;
      await store("users").setJSON(user.username, user);
      return res({ user: publicUser(user), class: { code: cls.code, name: cls.name, announcement: cls.announcement || "" } });
    }

    /* ----- teacher routes ----- */
    if (path.startsWith("/teacher")) {
      if (user.role !== "teacher") return fail(403, "Teachers only.");
      const cls = await getClass(user.classCode);
      if (!cls) return fail(404, "Class not found.");
      const classes = store("classes");
      const belongs = (u) => cls.students.includes(u);

      if (method === "GET" && path === "/teacher/overview") {
        const students = await Promise.all(cls.students.map(async (u) => {
          const [usr, prog] = await Promise.all([getUser(u), store("progress").get(u, { type: "json" })]);
          if (!usr) return null;
          return { username: u, displayName: usr.displayName, joined: usr.createdAt, summary: prog ? prog.summary : null, updatedAt: prog ? prog.updatedAt : null, quiz: ((prog && prog.state && prog.state.quiz) || []).slice(0, 20).map((q) => [clean(q.id, 20), q.correct ? 1 : 0]) };
        }));
        return res({ class: { code: cls.code, name: cls.name, announcement: cls.announcement || "" }, students: students.filter(Boolean) });
      }

      if (method === "GET" && path === "/teacher/student") {
        const u = clean(url.searchParams.get("u"), 24).toLowerCase();
        if (!belongs(u)) return fail(404, "Student not in your class.");
        const prog = await store("progress").get(u, { type: "json" });
        const usr = await getUser(u);
        return res({ username: u, displayName: usr?.displayName, summary: prog?.summary || null, state: prog?.state || null });
      }

      if (method === "POST" && path === "/teacher/announcement") {
        cls.announcement = clean(body.text, 500);
        await classes.setJSON(cls.code, cls);
        return res({ ok: true, announcement: cls.announcement });
      }

      if (method === "POST" && path === "/teacher/rename") {
        cls.name = clean(body.name, 60) || cls.name;
        await classes.setJSON(cls.code, cls);
        return res({ ok: true, name: cls.name });
      }

      if (method === "POST" && path === "/teacher/reset") {
        const u = clean(body.u, 24).toLowerCase();
        if (!belongs(u)) return fail(404, "Student not in your class.");
        await store("progress").delete(u);
        return res({ ok: true });
      }

      if (method === "POST" && path === "/teacher/remove") {
        const u = clean(body.u, 24).toLowerCase();
        if (!belongs(u)) return fail(404, "Student not in your class.");
        cls.students = cls.students.filter((s) => s !== u);
        await classes.setJSON(cls.code, cls);
        const usr = await getUser(u);
        if (usr) { delete usr.classCode; await store("users").setJSON(u, usr); }
        return res({ ok: true });
      }

      if (method === "POST" && path === "/teacher/newcode") {
        const code = await newClassCode();
        const next = { ...cls, code };
        await classes.setJSON(code, next);
        await classes.delete(cls.code);
        await Promise.all(cls.students.map(async (u) => {
          const usr = await getUser(u);
          if (usr) { usr.classCode = code; await store("users").setJSON(u, usr); }
        }));
        user.classCode = code;
        await store("users").setJSON(user.username, user);
        return res({ ok: true, code });
      }
    }

    return fail(404, "Not found");
  } catch (err) {
    console.error("api error", err);
    return fail(500, "Something went wrong on the server. Please try again.");
  }
};
