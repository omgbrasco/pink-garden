// Dumpling brain server. Runs on Braedon's Windows PC. Zero npm packages: Node 20+ only.
// Talks to Ollama (local AI) on this PC. Nothing goes to any AI company.
//
//   POST /chat   { phone, key, text, history:[{who,text}] }  -> { reply }
//   POST /send   { phone, key, text }                        -> { ok }   (Dumpling-to-Dumpling message)
//                 optional: id, paper, stamp, heart, sealed (keeps the words out of the notification),
//                 at (ms: hold it until then, then deliver and buzz)
//   GET  /inbox?phone=..&key=..                              -> { messages:[{from,text,ts}] } (and clears them; keep=1 waits for /got)
//   POST /got { phone, key, ids:[...] }                      -> { ok }   (the phone saved these)
//   GET  /memory?phone=..&key=..                             -> { memory:[...] }  (what Dumpling remembers about this phone's person)
//   POST /forget { phone, key }                              -> { ok }   (wipes it)
//   POST /feedback { phone, key, entries:[...] }              -> { ok }   (Ideas tab; voice memos saved to data/voice/)
//   GET  /feedback?phone=dev&key=..                          -> { entries } (dev phone only)
//   POST /push { phone, key, sub | off:true, test? }          -> { ok }   (notifications; notes to this phone buzz it)
//   GET  /health                                             -> { ok, model }
//
// Phones: "user" (her) and "dev" (Braedon). Each has its own key and its own memory file.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { loadOrMakeVapid, sendPush } from "./webpush.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
loadEnv(path.join(HERE, ".env"));

const PORT = +(process.env.PORT || 8787);
const OLLAMA = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const MODEL = process.env.MODEL || "llama3.1:8b";
const KEYS = { user: process.env.KEY_USER || "", dev: process.env.KEY_DEV || "" };
const NAMES = { user: process.env.NAME_USER || "her", dev: process.env.NAME_DEV || "Braedon" };
const ORIGINS = (process.env.ALLOW_ORIGINS || "https://omgbrasco.github.io").split(",").map(s => s.trim());
const DATA = path.join(HERE, "data");
const MEMORY_MAX = 60;
fs.mkdirSync(DATA, { recursive: true });
const VAPID = loadOrMakeVapid(path.join(DATA, "vapid.json"));
const PUSH_SUBJECT = process.env.PUSH_SUBJECT || "https://omgbrasco.github.io/pink-garden/";
const pushFile = phone => path.join(DATA, `push-${phone}.json`);
async function buzz(phone, data) {
  const subs = readJson(pushFile(phone), []);
  if (!subs.length) return;
  const keep = [];
  for (const sub of subs) {
    try {
      const st = await sendPush(sub, data, VAPID, PUSH_SUBJECT);
      if (st !== 404 && st !== 410) keep.push(sub);
      if (st >= 300) console.error(new Date().toISOString(), "push", phone, st);
    } catch (e) { keep.push(sub); console.error("push error", e.message); }
  }
  writeJson(pushFile(phone), keep);
}

function buzzNote(phone, m) {
  buzz(phone, { title: "💌 " + m.from, body: m.sealed ? "left you a note. Open Dumpling to read it." : m.text });
}
// Notes held for a morning: buzz once when their time comes.
setInterval(() => {
  for (const phone of ["user", "dev"]) {
    const box = readJson(inboxFile(phone), []), ready = box.filter(m => m.unbuzzed && m.at <= Date.now());
    if (!ready.length) continue;
    ready.forEach(m => { delete m.unbuzzed; });
    writeJson(inboxFile(phone), box);
    ready.forEach(m => buzzNote(phone, m));
  }
}, 30000).unref();

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const writeJson = (f, v) => { fs.writeFileSync(f + ".tmp", JSON.stringify(v, null, 1)); fs.renameSync(f + ".tmp", f); };
const memFile = phone => path.join(DATA, `memory-${phone}.json`);
const inboxFile = phone => path.join(DATA, `inbox-${phone}.json`);
const other = phone => (phone === "user" ? "dev" : "user");
const persona = () => { try { return fs.readFileSync(path.join(HERE, "persona.md"), "utf8"); } catch { return "You are Dumpling, a tiny cute dumpling buddy."; } };

function authed(phone, key) {
  return (phone === "user" || phone === "dev") && KEYS[phone] && key === KEYS[phone];
}

async function think(phone, text, history) {
  const memory = readJson(memFile(phone), []);
  const sys = [
    persona(),
    `You are talking with ${NAMES[phone]}.`,
    memory.length ? "Things you remember about them:\n- " + memory.join("\n- ") : "You don't know much about them yet.",
    'Answer ONLY as JSON: {"reply": "<your short reply>", "remember": ["<new lasting fact about them, if any>"]}.',
    'Only put real, lasting facts in "remember" (names, likes, plans, dates). Usually it is an empty list.'
  ].join("\n\n");
  const msgs = [{ role: "system", content: sys }];
  for (const h of (history || []).slice(-12)) {
    if (h && typeof h.text === "string") msgs.push({ role: h.who === "me" ? "user" : "assistant", content: h.text.slice(0, 500) });
  }
  msgs.push({ role: "user", content: text.slice(0, 800) });

  const r = await fetch(OLLAMA + "/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model: MODEL, messages: msgs, stream: false, format: "json", think: false,
      options: { temperature: 0.8, num_predict: 200 }, keep_alive: "30m" }),
    signal: AbortSignal.timeout(45000)
  });
  if (!r.ok) throw new Error("ollama " + r.status);
  const out = await r.json();
  let parsed = {};
  try { parsed = JSON.parse(out.message?.content || "{}"); } catch { parsed = { reply: out.message?.content || "" }; }
  const reply = String(parsed.reply || "").trim().slice(0, 600);
  const learn = (Array.isArray(parsed.remember) ? parsed.remember : [])
    .map(x => String(x).trim()).filter(x => x.length > 2 && x.length < 160);
  if (learn.length) {
    const have = new Set(memory.map(m => m.toLowerCase()));
    for (const f of learn) if (!have.has(f.toLowerCase())) memory.push(f);
    writeJson(memFile(phone), memory.slice(-MEMORY_MAX));
  }
  return reply;
}

function send(res, code, obj, origin) {
  const h = { "content-type": "application/json", "cache-control": "no-store" };
  if (origin && ORIGINS.includes(origin)) {
    h["access-control-allow-origin"] = origin;
    h["vary"] = "origin";
  }
  res.writeHead(code, h);
  res.end(JSON.stringify(obj));
}

async function body(req, max = 20000) {
  let s = "";
  for await (const c of req) { s += c; if (s.length > max) throw new Error("too big"); }
  return s ? JSON.parse(s) : {};
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || "";
  if (req.method === "OPTIONS") {
    res.writeHead(204, ORIGINS.includes(origin) ? {
      "access-control-allow-origin": origin, "access-control-allow-methods": "GET,POST",
      "access-control-allow-headers": "content-type", "access-control-max-age": "86400", vary: "origin"
    } : {});
    return res.end();
  }
  const url = new URL(req.url, "http://x");
  try {
    if (url.pathname === "/health") return send(res, 200, { ok: true, model: MODEL, notes: 2, names: NAMES, vapid: VAPID.publicKey }, origin);

    // Notifications: a phone hands over its push subscription (or asks to drop it).
    if (url.pathname === "/push" && req.method === "POST") {
      const b = await body(req);
      if (!authed(b.phone, b.key)) return send(res, 401, { error: "nope" }, origin);
      const sub = b.sub;
      let subs = readJson(pushFile(b.phone), []);
      if (b.off) subs = [];
      else if (sub && typeof sub.endpoint === "string" && /^https:\/\//.test(sub.endpoint) && sub.keys && sub.keys.p256dh && sub.keys.auth) {
        subs = subs.filter(s => s.endpoint !== sub.endpoint).concat([{ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }]).slice(-3);
      } else return send(res, 400, { error: "bad sub" }, origin);
      writeJson(pushFile(b.phone), subs);
      if (!b.off && b.test) buzz(b.phone, { title: "Dumpling 🔔", body: "Notifications are on!" });
      return send(res, 200, { ok: true }, origin);
    }

    if (url.pathname === "/chat" && req.method === "POST") {
      const b = await body(req);
      if (!authed(b.phone, b.key)) return send(res, 401, { error: "nope" }, origin);
      const text = String(b.text || "").trim();
      if (!text) return send(res, 400, { error: "empty" }, origin);
      const reply = await think(b.phone, text, b.history);
      return send(res, 200, { reply }, origin);
    }

    if (url.pathname === "/send" && req.method === "POST") {
      const b = await body(req);
      if (!authed(b.phone, b.key)) return send(res, 401, { error: "nope" }, origin);
      const text = String(b.text || "").trim().slice(0, 500);
      if (!text) return send(res, 400, { error: "empty" }, origin);
      const to = other(b.phone), box = readJson(inboxFile(to), []);
      const id = String(b.id || "").replace(/[^\w-]/g, "").slice(0, 60) || crypto.randomUUID();
      if (box.some(m => m.id === id)) return send(res, 200, { ok: true }, origin); // a retry
      const at = +b.at > Date.now() ? Math.min(+b.at, Date.now() + 400 * 864e5) : 0;
      const msg = { id, from: NAMES[b.phone], text, ts: at || Date.now() };
      if (/^[a-z]{1,12}$/.test(b.paper || "")) msg.paper = b.paper;
      if (Number.isInteger(b.stamp)) msg.stamp = b.stamp;
      if (b.heart) msg.heart = String(b.heart).replace(/[^\w-]/g, "").slice(0, 60);
      if (b.sealed) msg.sealed = true;
      if (at) { msg.at = at; msg.unbuzzed = true; }
      if (box.length >= 400) return send(res, 507, { error: "inbox full" }, origin); // the phone keeps it and tries again
      box.push(msg);
      writeJson(inboxFile(to), box);
      if (!at) buzzNote(to, msg);
      return send(res, 200, { ok: true }, origin);
    }

    // Feedback ("Ideas for Braedon" tab): phones drop entries here; the dev phone reads them.
    if (url.pathname === "/feedback" && req.method === "POST") {
      const b = await body(req, 4_000_000);
      if (!authed(b.phone, b.key)) return send(res, 401, { error: "nope" }, origin);
      const file = path.join(DATA, "feedback.json");
      const all = readJson(file, []);
      const have = new Set(all.map(e => e.id));
      for (const e of (Array.isArray(b.entries) ? b.entries : []).slice(0, 50)) {
        if (!e || have.has(e.id)) continue;
        let audioFile = null;
        if (typeof e.audio === "string" && e.audio.startsWith("data:")) {
          const m = e.audio.match(/^data:audio\/([a-z0-9]+)[^,]*;base64,(.+)$/i);
          if (m) {
            audioFile = `voice-${String(e.id).replace(/[^\w-]/g, "")}.${m[1] === "mp4" ? "m4a" : m[1]}`;
            fs.mkdirSync(path.join(DATA, "voice"), { recursive: true });
            fs.writeFileSync(path.join(DATA, "voice", audioFile), Buffer.from(m[2], "base64"));
          }
        }
        all.push({ id: String(e.id), ts: +e.ts || Date.now(), from: b.phone, build: e.build, text: String(e.text || "").slice(0, 4000), audio: audioFile });
      }
      writeJson(file, all.slice(-500));
      return send(res, 200, { ok: true }, origin);
    }
    if (url.pathname === "/feedback" && req.method === "GET") {
      const phone = url.searchParams.get("phone"), key = url.searchParams.get("key");
      if (phone !== "dev" || !authed(phone, key)) return send(res, 401, { error: "nope" }, origin);
      return send(res, 200, { entries: readJson(path.join(DATA, "feedback.json"), []).slice(-20) }, origin);
    }

    // She can always see and wipe what Dumpling remembers about her (from her own phone).
    if (url.pathname === "/memory" && req.method === "GET") {
      const phone = url.searchParams.get("phone"), key = url.searchParams.get("key");
      if (!authed(phone, key)) return send(res, 401, { error: "nope" }, origin);
      return send(res, 200, { memory: readJson(memFile(phone), []) }, origin);
    }
    if (url.pathname === "/forget" && req.method === "POST") {
      const b = await body(req);
      if (!authed(b.phone, b.key)) return send(res, 401, { error: "nope" }, origin);
      writeJson(memFile(b.phone), []);
      return send(res, 200, { ok: true }, origin);
    }

    if (url.pathname === "/inbox" && req.method === "GET") {
      const phone = url.searchParams.get("phone"), key = url.searchParams.get("key");
      if (!authed(phone, key)) return send(res, 401, { error: "nope" }, origin);
      const box = readJson(inboxFile(phone), []), due = box.filter(m => !(m.at > Date.now()));
      if (due.length && url.searchParams.get("keep") !== "1") writeJson(inboxFile(phone), box.filter(m => m.at > Date.now()));
      return send(res, 200, { messages: due }, origin);
    }
    if (url.pathname === "/got" && req.method === "POST") {
      const b = await body(req);
      if (!authed(b.phone, b.key)) return send(res, 401, { error: "nope" }, origin);
      const ids = new Set(Array.isArray(b.ids) ? b.ids : []);
      writeJson(inboxFile(b.phone), readJson(inboxFile(b.phone), []).filter(m => !ids.has(m.id) || m.at > Date.now()));
      return send(res, 200, { ok: true }, origin);
    }

    send(res, 404, { error: "not here" }, origin);
  } catch (e) {
    console.error(new Date().toISOString(), e.message);
    send(res, 503, { error: "brain busy" }, origin);
  }
});

server.listen(PORT, "127.0.0.1", () => console.log(`Dumpling brain on http://127.0.0.1:${PORT}  model=${MODEL}`));
