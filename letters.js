/* Notes: what Dumpling is for. He carries notes between the two phones; opened ones land in the jar.
   app.js calls DumplingLetters(api) once. If this file is missing, app.js falls back to the old home (chat box).
   Saved on this phone only, in dumpling-letters-v1. Older saved data is read once to fill the jar and never changed. */
window.DumplingLetters = function (api) {
  "use strict";
  const KEY = "dumpling-letters-v1", DRAFT = "dumpling-letter-draft-v1", MAX = 600;
  const PAPERS = ["rose", "berry", "honey", "mint", "night"], STAMPS = 6;
  const $ = function (id) { return document.getElementById(id); };
  const post = $("post"), reader = $("reader"), writer = $("writer"), text = $("wr-text"), day = $("wr-day");
  const box = load();
  let shown = null, when = 0, paper = "rose", stamp = 0, sending = false, sendAgain = false;

  function load() {
    let b = null;
    try { b = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (b && Array.isArray(b.items)) { b.hearts = Array.isArray(b.hearts) ? b.hearts : []; return b; }
    b = { items: fromChat(), hearts: [] };
    try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) {}
    return b;
  }
  function save() {
    // Over the limit, the oldest opened or sent notes go first; one still waiting is never dropped.
    while (box.items.length > MAX) {
      const i = box.items.findIndex(function (n) { return n.dir === "in" ? n.opened : n.sent; });
      if (i < 0) break;
      box.items.splice(i, 1);
    }
    try { localStorage.setItem(KEY, JSON.stringify(box)); } catch (e) {}
  }
  // Notes sent before the jar existed only live in the chat. Copy them in, once.
  function fromChat() {
    const out = [], h = api.history;
    h.forEach(function (x, i) {
      if (!x || typeof x.text !== "string") return;
      let m = x.who !== "me" && x.text.match(/^💌 (.{1,40}?) says: ([\s\S]+)$/);
      if (m) out.push(make("in", m[2], x.t, { from: m[1], opened: true }));
      const next = h[i + 1];
      if (x.who === "me" && next && next.who !== "me" && /^Sent to .+ 💌$/.test(next.text) && (m = api.noteToOther(x.text)))
        out.push(make("out", m[1], x.t, { sent: true }));
    });
    return out;
  }
  function make(dir, txt, ts, more) {
    // A note without a chosen look gets one from its words, so it always looks the same.
    let n = 0;
    for (let i = 0; i < txt.length; i++) n = (n * 31 + txt.charCodeAt(i)) >>> 0;
    return Object.assign({ id: (ts || Date.now()).toString(36) + "-" + Math.random().toString(36).slice(2, 8), dir: dir, text: txt, ts: ts || Date.now(), paper: PAPERS[n % 4], stamp: n % STAMPS }, more);
  }

  /* ---- what's waiting ---- */
  function waiting() { return box.items.filter(function (n) { return n.dir === "in" && !n.opened; }); }
  // The daily note fills quiet days: only on her phone, and not on a day with a real one.
  function dailyDue() {
    if (api.mine() || api.dailySeen() || !api.daily()) return false;
    return !box.items.some(function (n) { return n.dir === "in" && !n.daily && (!n.opened || dayOf(n.openedAt) === api.today()); });
  }
  function dayOf(ts) {
    const d = new Date(ts || 0);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function pending() { return waiting().length + (dailyDue() ? 1 : 0); }
  function paint() {
    const n = pending();
    document.body.classList.toggle("has-note", n > 0);
    post.tabIndex = n ? 0 : -1;
    post.setAttribute("aria-hidden", n ? "false" : "true");
    $("post-n").textContent = n; $("post-n").hidden = n < 2;
    $("write-to").textContent = "Write to " + api.to();
    if (api.canSchedule()) $("wr-when").hidden = false;
    drawJar();
    const total = kept().length;
    $("dr-notes-n").textContent = total; $("dr-notes-n").hidden = !total;
    if (document.body.getAttribute("data-tab") === "notes") renderWall();
  }
  function kept() { return box.items.filter(function (n) { return n.dir === "out" || n.opened; }); }
  function drawJar() {
    const n = kept().length, FILL = ["#ff8fc5", "#ffd166", "#c9a2ff", "#8fe3c4", "#ff6f9f"];
    let hearts = "";
    for (let i = 0; i < Math.min(n, 20); i++) {
      const row = Math.floor(i / 4), x = 17.5 + (i % 4) * 9.6 + (row % 2 ? 2.6 : -1), y = 60 - row * 8.2;
      hearts += '<path transform="translate(' + x + " " + y + ") rotate(" + ((i * 47) % 50 - 25) + ')" d="M0 4.6C-7-.4-4.6-5.6-1.6-4.6-.5-4.2 0-3.2 0-3.2S.5-4.2 1.6-4.6C4.6-5.6 7-.4 0 4.6Z" fill="' + FILL[i % 5] + '" stroke="#fff" stroke-opacity=".7" stroke-width=".7"/>';
    }
    $("jar-art").innerHTML = '<svg viewBox="0 0 64 74"><path d="M12 14h40c0 6 6 7 6 15v30c0 8-5 12-12 12H18C11 71 6 67 6 59V29c0-8 6-9 6-15Z" fill="#fff" fill-opacity=".5"/>' + hearts +
      '<path d="M12 14h40c0 6 6 7 6 15v30c0 8-5 12-12 12H18C11 71 6 67 6 59V29c0-8 6-9 6-15Z" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M12 30v26" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><rect x="10" y="4" width="44" height="12" rx="5" fill="#ff5eac"/><rect x="10" y="4" width="44" height="5" rx="2.5" fill="#ff9ecf"/></svg>';
    $("jar").setAttribute("aria-label", "Our notes, " + n);
  }

  /* ---- reading ---- */
  function openNext() {
    let n = waiting()[0];
    if (!n && dailyDue()) n = keepDaily();
    if (!n) return;
    n.opened = true; n.openedAt = Date.now();
    save();
    show(n, true);
  }
  function keepDaily() {
    const t = api.daily();
    api.markDaily();
    let n = box.items.find(function (x) { return x.daily && x.text === t; }); // the pack repeats: keep one copy
    if (n) { box.items.splice(box.items.indexOf(n), 1); n.ts = Date.now(); n.heart = false; }
    else n = make("in", t, 0, { from: "Braedon", daily: true });
    n.opened = true; n.openedAt = Date.now();
    box.items.push(n);
    save();
    return n;
  }
  function stampAt(el, i) { el.style.backgroundPosition = (i * 20) + "% 0"; }
  function show(n, sealed) {
    shown = n;
    api.hush();
    const p = $("rd-paper");
    p.className = "paper " + n.paper + (n.text.length > 190 ? " long" : "");
    stampAt($("rd-stamp").firstElementChild, n.stamp);
    $("rd-who").textContent = n.dir === "in" ? "from " + (n.from || api.to()) : "to " + api.to();
    $("rd-text").textContent = n.text;
    $("rd-date").textContent = nice(n.ts);
    $("rd-heart").hidden = $("rd-back").hidden = n.dir !== "in";
    $("rd-heart").classList.toggle("on", !!n.heart);
    $("rd-heart").setAttribute("aria-pressed", n.heart ? "true" : "false");
    $("rd-state").textContent = n.dir === "in" ? "" : state(n);
    reader.className = sealed ? "sealed" : "";
    reader.hidden = false;
    if (sealed) {
      void reader.offsetWidth;
      setTimeout(function () { reader.classList.add("opening"); }, 350);
      setTimeout(function () { if (shown === n) reader.className = "out"; }, 1150);
    }
    $("rd-close").focus({ preventScroll: true });
    paint();
  }
  function hide() {
    if (reader.hidden) return;
    reader.hidden = true; shown = null;
    paint();
    if (pending()) api.say("there's another one! 💌", 6000);
  }
  function state(n) {
    if (n.heart) return "💗 " + api.to() + " loved this";
    if (!n.sent) return api.linked() ? "Waiting to send" : "Goes out once this phone is linked";
    if (n.at && n.at > Date.now()) return "Arrives " + nice(n.at) + ", in the morning";
    return "Sent 💌";
  }
  function nice(ts) {
    const d = new Date(ts), now = new Date();
    if (d.toDateString() === now.toDateString()) return "today";
    return d.toLocaleDateString([], Object.assign({ month: "short", day: "numeric" }, d.getFullYear() === now.getFullYear() || Math.abs(now - d) < 15e9 ? {} : { year: "numeric" }));
  }
  function heart() {
    if (!shown || shown.dir !== "in" || shown.heart) return;
    const n = shown;
    n.heart = true;
    box.hearts.push({ id: n.id + "-h", of: n.daily ? "daily" : n.id });
    save();
    $("rd-heart").classList.add("on");
    $("rd-heart").setAttribute("aria-pressed", "true");
    const b = $("rd-heart").getBoundingClientRect();
    for (let i = 0; i < 9; i++) {
      const s = document.createElement("i");
      s.className = "float-heart"; s.textContent = "💗";
      s.style.left = (b.left + b.width / 2 + Math.random() * 90 - 45) + "px"; s.style.top = (b.top - 8) + "px";
      s.style.animationDelay = (i * 0.07) + "s";
      document.body.appendChild(s);
      setTimeout(function () { s.remove(); }, 2000);
    }
    try { navigator.vibrate && navigator.vibrate([12, 40, 12]); } catch (e) {}
    flush();
  }

  /* ---- the jar, spread out ---- */
  function renderWall() {
    const wall = $("notes-wall"), list = kept().slice().sort(function (a, b) { return b.ts - a.ts; });
    wall.innerHTML = "";
    $("notes-empty").hidden = list.length > 0;
    list.forEach(function (n) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "mini paper " + n.paper;
      const st = document.createElement("span"), art = document.createElement("i"), t = document.createElement("p"), f = document.createElement("small");
      st.className = "stamp"; st.appendChild(art); stampAt(art, n.stamp);
      t.textContent = n.text;
      f.textContent = (n.dir === "in" ? "from " + (n.from || api.to()) : "to " + api.to()) + " · " + (n.dir === "out" && !n.sent ? "waiting" : n.at > Date.now() ? "arrives " + nice(n.at) : nice(n.at || n.ts)) + (n.heart ? " 💗" : "");
      b.append(st, t, f);
      b.addEventListener("click", function () { show(n, false); });
      wall.appendChild(b);
    });
  }

  /* ---- writing ---- */
  function write() {
    reader.hidden = true; shown = null;
    $("wr-to").textContent = "To " + api.to();
    try { const d = JSON.parse(localStorage.getItem(DRAFT) || "null"); if (d && !text.value) { text.value = d.text || ""; if (PAPERS.includes(d.paper)) paper = d.paper; stamp = d.stamp % STAMPS || 0; } } catch (e) {}
    when = 0; day.value = ""; day.min = dayOf(morning(1)); day.max = dayOf(morning(365));
    $("wr-when").hidden = !api.canSchedule();
    api.refresh(); // the PC may have been unreachable when the app opened; paint() shows the days once it answers
    writer.hidden = false;
    renderWriter();
    text.focus({ preventScroll: true }); // inside the tap, so iPhone brings the keyboard up
  }
  function renderWriter() {
    $("wr-paper").className = "paper " + paper;
    stampAt($("wr-stamp").firstElementChild, stamp);
    $("wr-papers").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.paper === paper)); });
    $("wr-send").disabled = !text.value.trim();
    const t = morning(1), pickd = when && when !== t;
    $("wr-when").querySelectorAll("[data-when]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.when === (!when ? "now" : pickd ? "day" : "tomorrow")));
    });
    $("wr-day-label").textContent = pickd ? nice(when) : "Pick a day";
  }
  function morning(days) { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, 8).getTime(); }
  function keepDraft() {
    try { if (text.value.trim()) localStorage.setItem(DRAFT, JSON.stringify({ text: text.value, paper: paper, stamp: stamp })); else localStorage.removeItem(DRAFT); } catch (e) {}
  }
  function closeWriter() { keepDraft(); text.blur(); writer.hidden = true; }
  function sendNote(t, more) {
    const n = make("out", t, 0, Object.assign({ sent: false }, more));
    box.items.push(n);
    save();
    return flush().then(function () { paint(); return n; });
  }
  function submit() {
    const t = text.value.trim();
    if (!t) return;
    const at = when;
    text.value = "";
    closeWriter();
    document.body.classList.remove("flying"); void post.offsetWidth; document.body.classList.add("flying");
    setTimeout(function () { document.body.classList.remove("flying"); }, 1500);
    const going = sendNote(t, Object.assign({ paper: paper, stamp: stamp }, at ? { at: at } : {}));
    stamp = (stamp + 1) % STAMPS;
    going.then(function (n) {
      api.say(!api.linked() ? "saved! it goes out once this phone is linked" : !n.sent ? "got it! I'll deliver it as soon as I can" : n.at ? "I'll bring it " + (n.at === morning(1) ? "tomorrow morning" : nice(n.at)) + " 💌" : "off it goes! 💌", 7000);
    });
  }

  /* ---- the post office: Braedon's PC, through app.js ---- */
  // Anything unsent stays saved here and goes on the next open, the next note, or the next minute.
  function flush() {
    if (!api.linked()) return Promise.resolve();
    if (sending) { sendAgain = true; return sending; }
    sending = (async function () {
      do {
        sendAgain = false;
        for (const h of box.hearts.slice()) {
          await api.send({ id: h.id, heart: h.of, text: h.of === "daily" ? "loved today's note 💗" : "loved your note 💗" });
          box.hearts = box.hearts.filter(function (x) { return x.id !== h.id; });
          save();
        }
        for (const n of box.items.filter(function (x) { return x.dir === "out" && !x.sent; })) {
          await api.send({ id: n.id, text: n.text, paper: n.paper, stamp: n.stamp, at: n.at || 0, sealed: true });
          n.sent = true;
          save();
        }
      } while (sendAgain);
    })().catch(function () {}).then(function () { sending = false; });
    return sending;
  }
  function receive(list) {
    let fresh = 0, loved = null;
    list.forEach(function (m) {
      if (!m || typeof m.text !== "string") return;
      const from = String(m.from || api.to()).slice(0, 40);
      if (m.heart) {
        const n = box.items.find(function (x) { return x.dir === "out" && x.id === m.heart; });
        if (n) n.heart = true;
        loved = from + " " + m.text;
        return;
      }
      const id = m.id ? String(m.id).slice(0, 60) : "";
      if (id && box.items.some(function (x) { return x.dir === "in" && x.id === id; })) return;
      const n = make("in", m.text.slice(0, 1000), +m.ts || 0, { from: from, opened: false });
      if (id) n.id = id;
      if (PAPERS.includes(m.paper)) n.paper = m.paper;
      if (Number.isInteger(m.stamp) && m.stamp >= 0 && m.stamp < STAMPS) n.stamp = m.stamp;
      box.items.push(n);
      fresh++;
    });
    if (!fresh && !loved) return;
    save();
    paint();
    api.say(fresh ? "a note for you! 💌" : loved, 9000);
  }

  /* ---- wiring ---- */
  document.body.classList.add("letters");
  PAPERS.forEach(function (p) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "paper " + p; b.dataset.paper = p; b.setAttribute("aria-label", p + " paper");
    $("wr-papers").appendChild(b);
  });
  post.addEventListener("click", function (e) { e.stopPropagation(); openNext(); });
  $("write").addEventListener("click", write);
  $("jar").addEventListener("click", function () { api.go("notes"); });
  $("notes-write").addEventListener("click", function () { api.go("home"); write(); });
  $("rd-close").addEventListener("click", hide);
  $("rd-heart").addEventListener("click", heart);
  $("rd-back").addEventListener("click", function () { api.go("home"); write(); });
  reader.addEventListener("click", function (e) { if (e.target === reader && !reader.className.includes("sealed")) hide(); });
  $("wr-close").addEventListener("click", closeWriter);
  $("wr-send").addEventListener("click", submit);
  text.addEventListener("input", function () { keepDraft(); renderWriter(); });
  // Picking paper or a stamp must not drop the keyboard.
  writer.addEventListener("pointerdown", function (e) { if (e.target.closest("#wr-papers button, #wr-stamp, [data-when]:not([data-when=day])")) e.preventDefault(); });
  $("wr-papers").addEventListener("click", function (e) { const b = e.target.closest("button"); if (b) { paper = b.dataset.paper; keepDraft(); renderWriter(); } });
  $("wr-stamp").addEventListener("click", function () { stamp = (stamp + 1) % STAMPS; keepDraft(); renderWriter(); });
  $("wr-when").addEventListener("click", function (e) {
    const b = e.target.closest("button[data-when]");
    if (b) { when = b.dataset.when === "now" ? 0 : morning(1); renderWriter(); }
  });
  day.addEventListener("change", function () {
    const m = day.value.match(/^(\d+)-(\d+)-(\d+)$/);
    if (m) when = Math.max(morning(1), new Date(+m[1], m[2] - 1, +m[3], 8).getTime());
    renderWriter();
  });
  setInterval(flush, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { flush(); paint(); } });
  setTimeout(flush, 2000);
  paint();

  return {
    paint: paint, renderWall: renderWall, receive: receive, send: sendNote, pending: pending, input: text,
    busy: function () { return !writer.hidden || !reader.hidden; },
    today: function () { if (api.daily()) show(keepDaily(), true); }
  };
};
