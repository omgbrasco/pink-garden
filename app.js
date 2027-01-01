(function () {
  "use strict";
  const BUILD = 52;
  const PLAY_KEY = "dumpling-play-v1";
  const HIST_KEY = "dumpling-chat-v1";
  const HIST_MAX = 300;
  const STREAK_KEY = "dumpling-streak-v1";
  const NOTES_KEY = "dumpling-notes-v1";
  const NOTES_MAX = 40;
  const LIST_KEY = "dumpling-list-v1";
  const LIST_MAX = 100;
  const COUNT_KEY = "dumpling-countdowns-v1";
  const COUNT_MAX = 20;
  const FB_QUEUE_KEY = "dumpling-fb-queue-v1";
  const FB_TOKEN_KEY = "dumpling-fb-token";
  const FB_GIST_KEY = "dumpling-fb-gist";
  const FB_FILE = "dumpling-feedback.json";
  const SEEN_KEY = "dumpling-seen-v1";
  const NOTE_KEY = "dumpling-note-day";
  const BRAIN_KEY = "dumpling-brain-v1"; // { u: server url, k: this phone's key, p: "user"|"dev" }
  // Daily notes from Braedon. Lightly scrambled so they don't read as plain text in the repo
  // (stops a casual look, not a determined one). Rebuild with tools/notes.py.
  const NOTES_PACK = "XSI1OWNkdVxkMzhkdVwgeWFkIGduaXphbWEgcnVveSBodGl3IG5vIHRlZyBuYWMgdW95IG9zIHlscmFlIGV0b24gZWh0IGduaWRuRSIgLCIudW95IGV2b2wgSSB5YXMgSSAuaWggc3lhcyBnbmlscG11RCIgLCIudGFodCByb2YgdW95IGtuYWhUIC5yZXRmb3MgZWZpbCB5bSBla2FtIHVvWSIgLCIuc3JlZHJvIHMnZkIgLnlhZG90IGZsZXNydW95IHJvZiBlY2luIGduaWh0ZW1vcyBvZCBvRyIgLCIudGkgd29uayBJIHdvbmsgb3QgdW95IGRldG5hdyB0c3VKIC50aSB3b25rIEkgLnlrY3VsIG0nSSIgLCIudGFodCBlcm9mZWIgZW1pdCB5cmV2ZSBkbkEgLnVveSB3YXMgSSBlbWl0IHRzYWwgZWh0IGV0dWMgZGVrb29sIHVvWSIgLCIucmVodGVnb3QgdHVvIHRpIGVydWdpZiBsbCdldyAsdHVvYmEgZGVpcnJvdyBlcid1b3kgcmV2ZXRhaFciICwiLm1hZXQgZXRpcm92YWYgeW0gPSBlbSArIHVvWSIgLCIuc2V0dW5pbSBldmlmIHRpYXcgbmFjIGRscm93IGVoVCAudHNlciBvdCByZWJtZW1lUiIgLCIuc2VjaXRvbiB5ZG9ib24ga25paHQgdW95IHRhaHQgb2QgdW95IHNnbmlodCBlbHR0aWwgZWh0IGV2b2wgSSIgLCIub290IHVveSBodGl3IGVsdG5lZyBlYiBsbCdJIC55YWRvdCBmbGVzcnVveSBodGl3IGVsdG5lZyBlQiIgLCIuc25lcHBhaCBkb29nIGduaWh0ZW1vcyBuZWh3IGxsZXQgb3QgdG5hdyBJIGduaWh0IHRzcmlmIGVodCBlcid1b1kiICwiLnRpIG5pYWxweGUgdCduYWMgZWNuZWljUyAuc2duaWh0IHhpZiBzZ3VoIHJ1b1kiICwiLmRhZWggeW0gbmkgbndvZCBnbml0bnVvQyAubmlhZ2EgdW95IGVlcyBvdCB0aWF3IHQnbmFDIiAsIi5rbmlodCB1b3kgbmFodCByZXR0ZWIgZ25pb2QgZXIndW9ZIC55ZUgiICwiLnRvbCBhIHRvbCBhICxla2lMIC5lbSBvdCBuYWVtIHVveSBoY3VtIHdvaCB3b25rIHVveSBlcG9oIEkiICwiLm5hYyB1b3kgZmkgZW5vIGVrYVQgLnlhZCB5em9jICx3b2xzIGEgZXZyZXNlZCB1b1kiICwiLmVsaW1zIHVveSBnbmlrYW0gZWtpbCBJIGVzdWFjZWIgcHBhIGVsb2h3IHNpaHQgZWRhbSBJIiAsIi5tYWV0IHJ1b3kgbm8gbSdJICxzZW9nIHlhZG90IHdvaCByZXR0YW0gb04iICwiLmduaWh0eW5hIHlsbGFjaXNhYiBuYWh0IGVyb20gaGd1YWwgcnVveSBla2lsIEkiICwiLmVubyBodGl3IGVub2QgeWRhZXJsYSBlcid1b1kgLmV0dWMgZWIgLGh0YWVyYiBhIGVrYXQgLGtjYW5zIGEgdGFlIDpub2lzc2ltIHMneWFkb1QiICwiLnRpIGVjaXRvbiBJIC5lbSBodGl3IHRuZWl0YXAgZ25pZWIgcm9mIHVveSBrbmFoVCIgLCIuZXNsZSBlbm95cmV2ZSBvdCByaWFmbnUgeWx0c2Vub2ggcyd0aSB5dHRlcnAgb3MgZXIndW9ZIiAsIi5lbm9ocCB5bSBubyBwdSBzcG9wIGVtYW4gcnVveSBlbWl0IHlyZXZlIHlwcGFoIHRlZyBsbGl0cyBJIiAsIi5lbSBsbGV0IGVtb2MgbmVoVCAuZ25pbHBtdUQgbGxldCBlbW9jICxkcmFoIHN0ZWcgeWFkb3QgZkkiICwiLmduaWh0ZW1vcyBla2lsIGxlZWYgc3lhZCBnbmlyb2IgZWh0IGVrYW0gdW9ZIiAsIjdhY2R1XGQzOGR1XCB1b3kgdHVvYmEgZ25pa25paHQgbSdJIHdvbmsgZG5hIHJldGF3IGVtb3Mga25pckQiICwiLnRpIGVraWwgbGVlZiB0J25vZCB1b3kgc3lhZCBlaHQgbm8gbmV2RSAudW95IGZvIGR1b3JwIG0nSSIgLCIuZXRvbiBlaHQgcyd0YWhUIC50aSBzJ3RhaFQgLm5vc3JlcCBldGlyb3ZhZiB5bSBlcid1b3kgOnJlZG5pbWVyIGEgdHN1SiIgLCIudW95IG5vIHlzYWUgc2kgeWFkb3QgZXBvaCBJIC5sdWZpdHVhZWIgZ25pbnJvbSBkb29HIls=";
  const ROLE_KEY = "dumpling-role"; // "dev" on Braedon's phone; anything else = her (user)
  // What's new card: add one entry per update she'd notice. Each step is two short lines, no paragraphs.
  // She sees the newest entry she hasn't seen yet, once. `show: "menu"` makes the last button open the menu.
  // `when` (optional) hides an entry outside its season.
  const NEWS = [
    { v: 52, steps: [
      ["Look at my new garden! 🏮", "Everyone came along."],
      ["Miss the pink one?", "Tap ☰, then Pink garden."]
    ] },
    { v: 51, steps: [
      ["I'm your mail dumpling now 💌", "See an envelope? Tap it. It's a note for you."],
      ["Write one back", "Pick a paper, tap the stamp to change it."],
      ["They all stay in the jar", "Want to chat? Tap ☰, then Talk to Dumpling."]
    ] },
    { v: 49, when: isXmas, steps: [
      ["Happy holidays! 🎄", "I got a hat. So did my friends."]
    ] },
    { v: 47, show: "notify", steps: [
      ["Notes can buzz you now 🔔", "When Braedon sends you a note, your phone gets a notification."],
      ["Want that?", "Tap below, then tap Allow."]
    ] },
    { v: 40, steps: [
      ["Braedon left you notes 💌", "A new one shows up each morning."],
      ["Missed it?", "Ask me “today's note” anytime."]
    ] },
    { v: 34, steps: [
      ["I can count down now ⏳", "Ask me “how many days until Christmas?”"],
      ["Got a big day coming?", "Say “countdown to” it, plus the date."]
    ] },
    { v: 31, show: "menu", steps: [
      ["I got a little makeover!", "Tap ☰ for our chats and the garden."],
      ["I can keep your list now 📝", "Say “add milk to my list”."],
      ["And I'll remind you ⏰", "Say “remind me to call mom at 5”."]
    ] }
  ];
  const COLORS = {
    green: ["#d9ffd6", "#7dff8a", "#1fbf4a"],
    purple: ["#f0d4ff", "#c58cff", "#9b5cff"],
    pink: ["#ffe6f5", "#ff8fc5", "#ff4fbf"],
    blue: ["#d6f0ff", "#7ecbff", "#3a8dff"],
    yellow: ["#fff7c2", "#ffe45c", "#f5c400"],
    orange: ["#ffe0c2", "#ffb347", "#ff7a1a"],
    white: ["#ffffff", "#f2f2f2", "#d9d9d9"],
    red: ["#ffd6d6", "#ff6b6b", "#e03131"],
    teal: ["#d6fff8", "#5ef0d0", "#12b89a"]
  };
  const IDLE_THOUGHTS = ["...", "warm", "boop?", "moon", "zzz", "hm hm", "hi 👋", "so fluffy", "✨", "snack?", "la la la", "*wiggle*", "you're nice"];
  // A few extra thoughts that fit the time of day.
  const IDLE_BY_HOUR = [
    [5, 11, ["good morning ☀️", "coffee?", "sleepy...", "big stretch"]],
    [11, 17, ["sunny ☀️", "lunch time?", "nap time?", "drink water 💧"]],
    [17, 22, ["cozy time", "pretty sky", "dinner?", "long day?"]],
    [22, 29, ["sleepy 🌙", "zzz...", "bedtime?", "night night"]]
  ];
  const XMAS_THOUGHTS = ["jingle jingle 🔔", "cocoa? ☕", "snow! ❄️", "nice hat, me", "cozy season 🎄", "*catches snowflake*", "cookies?"];
  // Christmas theme: on by itself from Dec 1 through Jan 6 (this phone's date), every year. Nothing is saved.
  function isXmas() {
    const d = new Date(), m = d.getMonth();
    return m === 11 || (m === 0 && d.getDate() <= 6);
  }
  const PARTY_THOUGHTS = ["happy new year! 🎉", "ooh, fireworks!", "nice hat, me", "make a wish ✨", "best year yet?", "dance with me?"];
  // New Year's: on by itself Dec 31 - Jan 6, in the lantern garden only. The other two keep Christmas on those days.
  function isParty() {
    const d = new Date(), m = d.getMonth();
    return play.skin === "dusk" && ((m === 11 && d.getDate() === 31) || (m === 0 && d.getDate() <= 6));
  }
  function seasonNow() { return isParty() ? "newyear" : (isXmas() ? "xmas" : ""); }
  function idleThought() {
    if (letters && letters.pending()) return pick(["a note for you! 💌", "psst... 💌", "open it! open it!"]);
    if (isParty()) { if (Math.random() < 0.5) return pick(PARTY_THOUGHTS); }
    else if (isXmas() && Math.random() < 0.4) return pick(XMAS_THOUGHTS);
    const h = new Date().getHours();
    const hh = h < 5 ? h + 24 : h;
    const slot = IDLE_BY_HOUR.find(function (r) { return hh >= r[0] && hh < r[1]; });
    return pick(slot && Math.random() < 0.5 ? slot[2] : IDLE_THOUGHTS);
  }
  const NEED = 8;
  const SKINS = { dusk: ["Lantern garden", "🏮"], pink: ["Pink garden", "🌸"], blue: ["Blue night", "🌙"] };

  const els = {
    log: document.getElementById("log"),
    box: document.getElementById("box"),
    form: document.getElementById("form"),
    moon: document.getElementById("moon-art"),
    buddy: document.getElementById("buddy"),
    thought: document.getElementById("thought"),
    thoughtText: document.getElementById("thought-text"),
    thoughtDots: document.getElementById("thought-dots"),
    chips: document.getElementById("chips"),
    hud: document.getElementById("hud"),
    hudScore: document.getElementById("hud-score"),
    hudDone: document.getElementById("hud-done"),
    stage: document.getElementById("stage"),
    sky: document.getElementById("sky"),
    garden: document.getElementById("garden-art"),
    mic: document.getElementById("mic"),
    menuBtn: document.getElementById("menu-btn"),
    drawer: document.getElementById("drawer"),
    scrim: document.getElementById("scrim"),
    drSkinLabel: document.getElementById("dr-skin-label"),
    starsFar: document.getElementById("stars-far"),
    said: document.getElementById("said"),
    speech: document.getElementById("speech"),
    speechText: document.getElementById("speech-text"),
    speechDots: document.getElementById("speech-dots"),
    wave: document.getElementById("wave"),
    chatsList: document.getElementById("chats-list"),
    segSkin: document.getElementById("seg-skin"),
    segNight: document.getElementById("seg-night"),
    moonRow: document.getElementById("moon-row"),
    moonSwatches: document.getElementById("moon-swatches"),
    streak: document.getElementById("streak"),
    streakN: document.getElementById("streak-n"),
    listItems: document.getElementById("list-items"),
    listEmpty: document.getElementById("list-empty"),
    listClear: document.getElementById("list-clear"),
    listAdd: document.getElementById("list-add"),
    listInput: document.getElementById("list-input"),
    drListN: document.getElementById("dr-list-n"),
    newsDots: document.getElementById("news-dots"),
    news: document.getElementById("news"),
    newsText: document.getElementById("news-text"),
    newsGo: document.getElementById("news-go"),
    newsOk: document.getElementById("news-ok")
  };

  if (!els.log || !els.box || !els.form || !els.buddy || !els.stage || !els.sky) return;

  // Nobody has used Dumpling in this browser yet. Read before the first save below.
  const firstVisit = (function () {
    try { return !Object.keys(localStorage).some(function (k) { return k.indexOf("dumpling-") === 0; }); } catch (e) { return false; }
  })();
  const play = loadPlay();
  savePlay();
  const history = loadHistory();
  let busy = false;
  let playing = false;
  let caught = 0;
  let thoughtTimer = 0;
  let idleTimer = 0;
  let fbFlushing = false, fbFlushAgain = false;
  let holdUntil = 0; // keep a reminder on screen; idle chatter waits
  let newsItem = null, newsStep = 0;
  // Notes are what the home screen is for (letters.js). Without that file the old chat home still works.
  const letters = window.DumplingLetters ? window.DumplingLetters({
    history: history, noteToOther: noteToOther, go: go, today: todayStr,
    linked: function () { return !!brain(); },
    canSchedule: function () { const b = brain(); return !!(b && b.sched); },
    mine: function () { const b = brain(); return isDev() || !!(b && b.p === "dev"); },
    to: function () { return !brain() && isDev() ? "her" : otherName(); },
    daily: todaysNote,
    dailySeen: function () { try { return localStorage.getItem(NOTE_KEY) === todayStr(); } catch (e) { return true; } },
    markDaily: function () { try { localStorage.setItem(NOTE_KEY, todayStr()); } catch (e) {} },
    send: function (msg) { return brainFetch("/send", msg, 15000); },
    refresh: refreshNames,
    hush: function () { hideThought(); hideSpeech(); },
    say: function (text, ms) { holdUntil = Date.now() + (ms || 6000); if (play.skin === "blue") showSpeech(text, false, ms); else showThought(text, false, ms); }
  }) : null;
  let kbGuess = false; // iOS gave no keyboard size: use a typical one so the "Say hi" box stays visible

  applyPlay();
  spawnStars();
  spawnFireflies(false);
  hello();
  renderChips();
  buildMoonSwatches();
  renderSettings();
  armIdle();
  registerWorker();
  fitViewport();
  bumpStreak();
  flushFeedbackQueue();
  if (!showNews() && !letters) showNote();
  renderMenuCount();
  setTimeout(checkReminders, 1600);
  setInterval(checkReminders, 20000);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") { setTimeout(checkReminders, 600); applyXmas(); }
  });

  els.form.addEventListener("submit", onSubmit);
  els.buddy.addEventListener("click", boop);
  els.stage.addEventListener("click", onStage);
  els.hudDone.addEventListener("click", function () { if (playing) endGame("Okay, pausing. The glows will wait."); });
  els.chips.addEventListener("click", onChip);
  if (els.menuBtn) els.menuBtn.addEventListener("click", function (e) { e.stopPropagation(); openMenu(); });
  if (els.scrim) els.scrim.addEventListener("click", closeMenu);
  if (els.drawer) els.drawer.addEventListener("click", onMenuPick);
  document.addEventListener("click", function (e) {
    const b = e.target.closest(".back[data-go]");
    if (b) go(b.getAttribute("data-go"));
  });
  armSwipeClose();
  if (els.mic) els.mic.addEventListener("click", onMic);
  if (els.segSkin) els.segSkin.addEventListener("click", function (e) {
    const b = e.target.closest("button[data-skin]");
    if (b) setSkin(b.getAttribute("data-skin"));
  });
  if (els.segNight) els.segNight.addEventListener("click", function (e) {
    const b = e.target.closest("button[data-night]");
    if (b) setNight(b.getAttribute("data-night") === "1");
  });
  if (els.moonSwatches) els.moonSwatches.addEventListener("click", function (e) {
    const b = e.target.closest("button[data-moon]");
    if (b) setMoon(b.getAttribute("data-moon"));
  });
  if (document.getElementById("keep-save")) {
    document.getElementById("keep-save").addEventListener("click", saveCopy);
    document.getElementById("keep-file").addEventListener("change", function () { if (this.files[0]) loadCopy(this.files[0]); this.value = ""; });
  }
  if (els.newsOk) els.newsOk.addEventListener("click", closeNews);
  if (els.newsGo) els.newsGo.addEventListener("click", function () {
    if (newsStep < newsItem.steps.length - 1) { newsStep++; renderNewsStep(); return; }
    const show = newsItem.show;
    if (show === "notify") enablePush().then(function (m) { add("bot", m); }); // inside the tap (iPhone rule)
    closeNews();
    if (show === "menu") openMenu();
  });
  if (els.listAdd) els.listAdd.addEventListener("submit", function (e) {
    e.preventDefault();
    const v = (els.listInput.value || "").trim();
    if (!v) return;
    const w = parseWhen(v);
    addListItem(cleanTask(w.rest) || v, w.due);
    els.listInput.value = "";
    renderList();
  });
  if (els.listItems) els.listItems.addEventListener("click", function (e) {
    const row = e.target.closest(".li");
    if (!row) return;
    const list = loadList();
    const it = list.find(function (i) { return i.id === row.getAttribute("data-id"); });
    if (!it) return;
    it.done = !it.done;
    saveList(list);
    renderList();
    try { navigator.vibrate && navigator.vibrate(8); } catch (err) {}
  });
  if (els.listClear) els.listClear.addEventListener("click", function () {
    saveList(loadList().filter(function (i) { return !i.done; }));
    renderList();
  });
  if (els.news) els.news.addEventListener("click", function (e) { if (e.target === els.news) closeNews(); });
  if (els.speech) els.speech.addEventListener("click", function (e) { e.stopPropagation(); hideSpeech(); });
  if (els.said) els.said.addEventListener("click", function (e) { e.stopPropagation(); els.said.hidden = true; clearTimeout(els.said._t); });
  if (els.thought) els.thought.addEventListener("click", function (e) { e.stopPropagation(); hideThought(); });
  els.box.addEventListener("focus", function () {
    openThread();
    document.body.classList.add("chatting");
    // Re-measure while the keyboard slides up, in case iOS skips the resize events.
    kbGuess = false;
    [120, 400].forEach(function (ms) { setTimeout(fitViewport, ms); });
    setTimeout(function () {
      if (document.activeElement !== els.box) return;
      const vv = window.visualViewport;
      if (!vv || window.innerHeight - vv.height < 80) { kbGuess = true; fitViewport(); }
    }, 800);
  });
  els.box.addEventListener("blur", function () {
    kbGuess = false;
    [60, 400].forEach(function (ms) { setTimeout(fitViewport, ms); });
    setTimeout(function () {
      if (document.activeElement !== els.box) document.body.classList.remove("chatting");
    }, 180);
  });
  if (letters) {
    letters.input.addEventListener("focus", function () {
      kbGuess = false;
      [120, 400].forEach(function (ms) { setTimeout(fitViewport, ms); });
      setTimeout(function () {
        const vv = window.visualViewport;
        if (document.activeElement === letters.input && (!vv || window.innerHeight - vv.height < 80)) { kbGuess = true; fitViewport(); }
      }, 800);
    });
    letters.input.addEventListener("blur", function () { kbGuess = false; [60, 400].forEach(function (ms) { setTimeout(fitViewport, ms); }); });
  }
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener("gesturechange", function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener("touchmove", function (e) { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  var fitQueued = false;
  // Dumpling floats just above the chat, so replies never sit on his face.
  (function trackChatHeight() {
    const chat = document.getElementById("chat");
    if (letters || !chat || !window.ResizeObserver) return;
    new ResizeObserver(function () {
      document.documentElement.style.setProperty("--chat-h", (chat.offsetHeight + 4) + "px");
    }).observe(chat);
  })();
  // Dev vs user: Braedon taps the "Dumpling" title 7 times fast to flip his phone to dev.
  // Her phone stays user. Each phone keeps its own data; nothing syncs.
  function isDev() { try { return localStorage.getItem(ROLE_KEY) === "dev"; } catch (e) { return false; } }
  function applyRole() {
    document.body.classList.toggle("dev", isDev());
    const tag = document.getElementById("dev-tag");
    if (tag) tag.textContent = "DEV · v" + BUILD;
    if (letters) letters.paint();
    // The studio notes button is for the dev phone only. A user phone never even loads the file.
    if (window.StudioNotes) window.StudioNotes.show(isDev());
    else if (isDev() && !document.getElementById("studio-notes-js")) {
      const s = document.createElement("script");
      s.id = "studio-notes-js"; s.dataset.app = "dumpling"; s.src = "notes.js?v=" + BUILD;
      document.head.appendChild(s);
    }
  }
  function setDev(on) {
    try { if (on) localStorage.setItem(ROLE_KEY, "dev"); else localStorage.removeItem(ROLE_KEY); } catch (e) {}
    applyRole();
  }
  (function armDevTaps() {
    const h = document.querySelector("#title h1");
    if (!h) return;
    let taps = [];
    h.addEventListener("click", function () {
      const now = Date.now();
      taps = taps.filter(function (t) { return now - t < 3000; }).concat(now);
      if (taps.length < 7) return;
      taps = [];
      const on = !isDev(), row = document.querySelector("#kit-rows [data-kit=maker]");
      setDev(on);
      if (row) { row.hidden = false; if ((row.getAttribute("aria-checked") === "true") !== on) row.click(); }
      showThought(isDev() ? "dev mode on 🛠" : "dev mode off", false, 2500);
    });
  })();
  applyRole();
  // The studio's kit (kit.js, a copy: change it in studio-app). It adds the add-to-your-phone screen for a first visit in a
  // phone's browser, and at the bottom of Settings a version line: five taps show the Maker mode switch, which is dev mode.
  // stats: false = it sends nothing, ever. If it fails to load, Dumpling runs without it.
  import("./kit.js?v=" + BUILD).then(function (m) {
    const box = document.getElementById("kit-rows");
    // dumpling-role stays the one truth for dev mode; the kit's own switch starts from it.
    try { localStorage.setItem("dumpling.kit", JSON.stringify(Object.assign({}, JSON.parse(localStorage.getItem("dumpling.kit") || "{}"), { maker: isDev() }))); } catch (e) {}
    const K = m.kit({ id: "dumpling", name: "Dumpling", sw: false, stats: false, build: String(BUILD) });
    const rows = K.rows();
    rows.forEach(function (r) {
      if (r.dataset.kit === "maker") r.addEventListener("click", function () { setDev(K.maker()); });
      box.appendChild(r);
    });
    box.appendChild(K.version());
    K.begin({ first: firstVisit });
  }).catch(function () {});
  // Message thread: tapping the box slides the chat up into a full thread so nothing gets cut off.
  // Close with the ⌄ button, a swipe down on the header, or a tap on the garden above.
  var threadOpen = false;
  function openThread() {
    if (threadOpen || playing) return;
    threadOpen = true;
    hideSpeech(); hideThought();
    if (els.said) els.said.hidden = true;
    els.log.innerHTML = "";
    history.slice(letters ? 0 : -80).forEach(function (h) {
      const d = document.createElement("div");
      d.className = "bubble " + (h.who === "me" ? "me" : "bot");
      d.textContent = h.text;
      els.log.appendChild(d);
    });
    document.body.classList.add("thread");
    requestAnimationFrame(function () { els.log.scrollTop = els.log.scrollHeight; });
  }
  function closeThread() {
    if (!threadOpen) return;
    threadOpen = false;
    document.body.classList.remove("thread");
    if (document.activeElement === els.box) els.box.blur();
    if (play.skin === "blue") els.log.innerHTML = "";
  }
  (function armThread() {
    const btn = document.getElementById("thread-close");
    const head = document.getElementById("thread-head");
    if (btn) btn.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); closeThread(); });
    if (head) {
      let y0 = null;
      head.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
      head.addEventListener("touchend", function (e) {
        if (y0 !== null && e.changedTouches[0].clientY - y0 > 50) closeThread();
        y0 = null;
      }, { passive: true });
    }
    els.stage.addEventListener("click", function () { if (threadOpen) closeThread(); }, true);
  })();
  function fitViewportThrottled() {
    if (fitQueued) return;
    fitQueued = true;
    requestAnimationFrame(function () { fitQueued = false; fitViewport(); });
  }
  window.addEventListener("resize", fitViewportThrottled);
  window.addEventListener("orientationchange", fitViewportThrottled);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", fitViewportThrottled);
    window.visualViewport.addEventListener("scroll", fitViewportThrottled);
  }

  function loadPlay() {
    try {
      const raw = JSON.parse(localStorage.getItem(PLAY_KEY) || "{}");
      return {
        moon: COLORS[raw.moon] ? raw.moon : "pink",
        sky: COLORS[raw.sky] ? raw.sky : "",
        night: !!raw.night,
        // The lantern garden ("dusk") is home. v52 moves every phone to it once (Braedon's call);
        // after that, whichever garden is picked in the app sticks.
        skin: (raw.homeDusk52 && /^(dusk|pink|blue)$/.test(raw.skin)) ? raw.skin : "dusk",
        homePink36: true, homeDusk52: true
      };
    } catch (e) {
      return { moon: "pink", sky: "", night: false, skin: "dusk", homePink36: true, homeDusk52: true };
    }
  }
  function savePlay() {
    try { localStorage.setItem(PLAY_KEY, JSON.stringify(play)); } catch (e) {}
  }
  function loadHistory() {
    try {
      const raw = JSON.parse(localStorage.getItem(HIST_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }
  function saveHistory() {
    try { localStorage.setItem(HIST_KEY, JSON.stringify(history)); } catch (e) {}
  }
  function pushHistory(who, text) {
    history.push({ who: who, text: text, t: Date.now() });
    if (history.length > HIST_MAX) history.splice(0, history.length - HIST_MAX);
    saveHistory();
  }
  function renderChats() {
    if (!els.chatsList) return;
    els.chatsList.innerHTML = "";
    if (!history.length) {
      const p = document.createElement("div");
      p.className = "empty";
      p.textContent = "Nothing yet. Say hi.";
      els.chatsList.appendChild(p);
      return;
    }
    for (let i = 0; i < history.length; i++) {
      const h = history[i];
      const d = document.createElement("div");
      d.className = "bubble " + (h.who === "me" ? "me" : "bot");
      d.textContent = h.text;
      els.chatsList.appendChild(d);
    }
    els.chatsList.scrollTop = els.chatsList.scrollHeight;
  }
  function buildMoonSwatches() {
    if (!els.moonSwatches) return;
    const keys = Object.keys(COLORS);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "swatch";
      b.setAttribute("data-moon", k);
      b.setAttribute("aria-label", k);
      b.style.background = COLORS[k][1];
      els.moonSwatches.appendChild(b);
    }
  }
  function renderSettings() {
    if (els.segSkin) {
      els.segSkin.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("on", b.getAttribute("data-skin") === play.skin);
      });
    }
    if (els.segNight) {
      els.segNight.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("on", (b.getAttribute("data-night") === "1") === play.night);
      });
    }
    if (els.moonRow) els.moonRow.hidden = play.skin !== "pink";
    if (els.drSkinLabel) {
      const next = SKINS[nextSkin()];
      els.drSkinLabel.textContent = next[0];
      els.drSkinLabel.previousElementSibling.textContent = next[1];
    }
    if (els.moonSwatches) {
      els.moonSwatches.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("sel", b.getAttribute("data-moon") === play.moon);
      });
    }
  }
  // The menu's garden button walks around the three: lantern, pink, blue.
  function nextSkin() { return play.skin === "dusk" ? "pink" : (play.skin === "pink" ? "blue" : "dusk"); }
  function setSkin(skin) {
    play.skin = skin; savePlay(); applyPlay(); renderChips(); renderSettings();
  }
  function setNight(on) {
    play.night = on; savePlay(); applyPlay(); renderChips(); renderSettings();
  }
  function setMoon(color) {
    if (!COLORS[color]) return;
    play.moon = color; savePlay(); applyPlay(); renderSettings();
  }
  function applyPlay() {
    const r = document.documentElement.style;
    const MOON_FILTER = {
      pink: "none",
      green: "hue-rotate(100deg) saturate(1.4)",
      blue: "hue-rotate(185deg) saturate(1.25)",
      purple: "hue-rotate(-25deg) saturate(1.3)",
      yellow: "hue-rotate(38deg) saturate(1.35) brightness(1.05)",
      orange: "hue-rotate(18deg) saturate(1.4)",
      white: "saturate(0) brightness(1.28)",
      red: "hue-rotate(-12deg) saturate(1.55)",
      teal: "hue-rotate(145deg) saturate(1.3)"
    };
    const blue = play.skin === "blue", dusk = play.skin === "dusk";
    if (els.garden) {
      els.garden.src = "assets/" + (blue ? "skin-blue" : dusk ? "dusk" : "garden") + ".webp?v=" + BUILD;
    }
    if (els.moon) {
      els.moon.style.display = play.skin === "pink" ? "" : "none";
      els.moon.style.filter = blue ? "none" : (MOON_FILTER[play.moon] || "none");
    }
    document.body.classList.toggle("skin-blue", blue);
    document.body.classList.toggle("skin-dusk", dusk);
    if (play.sky && COLORS[play.sky]) {
      const sky = COLORS[play.sky];
      r.setProperty("--sky1", sky[0]);
      r.setProperty("--sky2", sky[1]);
      r.setProperty("--sky3", sky[1]);
      r.setProperty("--sky4", sky[2]);
      r.setProperty("--wash", sky[1] + "55");
    } else {
      r.setProperty("--sky1", "#f3e0ff");
      r.setProperty("--sky2", "#ffb3d9");
      r.setProperty("--sky3", "#ff7eb6");
      r.setProperty("--sky4", "#b06bff");
      r.setProperty("--wash", dusk ? "#0000" : "#ff9ec830");
    }
    document.body.classList.toggle("night", play.night);
    applyXmas();
  }
  // Puts the Christmas pieces on (or takes them off). Each picture swaps in only once it has loaded,
  // so a missing file just means no hat, never a missing Dumpling.
  function applyXmas() {
    const now = seasonNow(), on = !!now, box = document.getElementById("xmas"), art = document.getElementById("xmas-art");
    if (!box || !art) return;
    const scene = "assets/" + (play.skin === "blue" ? "night" : play.skin === "dusk" ? "dusk" : "garden") + "-" + now + ".webp?v=" + BUILD;
    document.body.classList.toggle("xmas", now === "xmas");
    document.body.classList.toggle("party", now === "newyear");
    if (box.getAttribute("data-now") !== now) { box.innerHTML = ""; box.setAttribute("data-now", now); }
    box.hidden = !on;
    if (!on) { art.hidden = true; box.innerHTML = ""; }
    else {
      if (!box.firstChild) { if (now === "xmas") buildXmas(box); else buildParty(box); }
      if (art.getAttribute("src") !== scene) {
        art.hidden = true;
        art.onload = function () { art.hidden = !seasonNow(); };
        art.src = scene;
      } else if (art.complete && art.naturalWidth) art.hidden = false;
    }
    const plain = "assets/dumpling-avatar.webp?v=" + BUILD, hat = "assets/dumpling-" + now + ".webp?v=" + BUILD;
    const wear = function (src) {
      document.querySelectorAll('img[src^="assets/dumpling-"]').forEach(function (i) {
        if (i.getAttribute("src") !== src) i.src = src;
      });
    };
    if (!on) { wear(plain); return; }
    const img = new Image();
    img.onload = function () { if (seasonNow() === now) wear(hat); };
    img.src = hat;
  }
  // New Year's: the year in the sky, a countdown on Dec 31, and fireworks (drawn in the sky only, behind the friends).
  function buildParty(box) {
    box.innerHTML = '<canvas class="fw"></canvas><div class="ny"><b></b><span></span></div>';
    const cv = box.firstChild, c = cv.getContext("2d"), big = box.querySelector("b"), small = box.querySelector("span");
    const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const HUES = ["255,214,120", "255,140,200", "205,160,255", "255,244,214", "150,225,255", "255,120,130"];
    let sparks = [], next = 0, finale = 0, before = null, last = 0, w = 0, h = 0;
    function words() {
      const d = new Date(), eve = d.getMonth() === 11, year = d.getFullYear() + (eve ? 1 : 0);
      let line = "Happy New Year";
      if (eve) {
        const s = Math.ceil((new Date(year, 0, 1) - d) / 1000), hr = Math.floor(s / 3600), mi = Math.floor(s % 3600 / 60);
        line = s <= 60 ? String(s) : (hr ? hr + (hr === 1 ? " hour " : " hours ") : "") + (mi ? mi + (mi === 1 ? " minute" : " minutes") : "") + " to go";
        box.classList.toggle("last", s <= 60);
      } else box.classList.remove("last");
      if (big.textContent !== String(year)) big.textContent = year;
      if (small.textContent !== line) small.textContent = line;
      if (before === true && !eve) { finale = performance.now() + 20000; holdUntil = Date.now() + 20000; if (!busy) showThought("happy new year! 🎉", false, 20000); }
      before = eve;
    }
    function burst(x, y, r) {
      const col = pick(HUES), col2 = Math.random() < 0.4 ? pick(HUES) : col, n = 54;
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + Math.random() * 0.1, v = r * (i % 3 ? 1 : 0.55) * (0.9 + Math.random() * 0.2);
        sparks.push({ x: x, y: y, tx: x, ty: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 1.5 + Math.random() * 0.7, c: i % 3 ? col : col2 });
      }
    }
    function frame(now) {
      if (!cv.isConnected) return; // another garden, or the week is over
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!cv.clientWidth) return; // another screen is open
      if (cv.clientWidth !== w || cv.clientHeight !== h) {
        w = cv.clientWidth; h = cv.clientHeight;
        const k = Math.min(2, window.devicePixelRatio || 1);
        cv.width = w * k; cv.height = h * k; c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = "round";
      }
      if (now > next) {
        burst(w * (0.14 + Math.random() * 0.72), h * (0.2 + Math.random() * 0.42), 90 + Math.random() * 60);
        next = now + (now < finale ? 260 : 1500 + Math.random() * 1500);
      }
      c.clearRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";
      sparks = sparks.filter(function (p) { return p.t < p.life; });
      sparks.forEach(function (p) {
        p.t += dt;
        const drag = Math.exp(-1.7 * dt); p.vx *= drag; p.vy = p.vy * drag + 20 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        p.tx += (p.x - p.tx) * 3.2 * dt; p.ty += (p.y - p.ty) * 3.2 * dt; // the tail catches up slowly
        const a = Math.pow(1 - Math.min(1, p.t / p.life), 0.8);
        c.strokeStyle = "rgba(" + p.c + "," + (a * 0.9).toFixed(2) + ")"; c.lineWidth = 1.9;
        c.beginPath(); c.moveTo(p.tx, p.ty); c.lineTo(p.x, p.y); c.stroke();
        c.fillStyle = "rgba(255,255,255," + a.toFixed(2) + ")"; c.beginPath(); c.arc(p.x, p.y, 1.2, 0, 7); c.fill();
      });
    }
    words();
    const tick = setInterval(function () {
      if (!cv.isConnected) { clearInterval(tick); return; }
      words();
    }, 1000);
    if (!still) requestAnimationFrame(frame);
  }
  function buildXmas(box) {
    const COL = [["#ff9aa8", "#f0284a"], ["#fff3b8", "#ffc02e"], ["#c4ffd9", "#2fcf7c"], ["#ffd3ee", "#ff5eb8"], ["#d4f1ff", "#4bb4ff"]];
    let defs = "", wire = "M-6 4", bulbs = "";
    COL.forEach(function (c, i) {
      defs += '<radialGradient id="xb' + i + '" cx=".36" cy=".34" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".28" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></radialGradient>' +
        '<radialGradient id="xg' + i + '"><stop offset="0" stop-color="' + c[1] + '" stop-opacity=".75"/><stop offset="1" stop-color="' + c[1] + '" stop-opacity="0"/></radialGradient>';
    });
    // Three swags of wire across a 390-wide strip, five bulbs on each.
    let n = 0;
    [[-6, 4, 128, 10, 34], [128, 10, 262, 8, 38], [262, 8, 396, 2, 34]].forEach(function (s) {
      const cx = (s[0] + s[2]) / 2, cy = (s[1] + s[3]) / 2 + s[4];
      wire += " Q" + cx + " " + cy + " " + s[2] + " " + s[3];
      for (let k = 0; k < 5; k++) {
        const t = (k + 0.5) / 5, u = 1 - t, c = n++ % COL.length;
        const x = u * u * s[0] + 2 * u * t * cx + t * t * s[2], y = u * u * s[1] + 2 * u * t * cy + t * t * s[3];
        bulbs += '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + ((t - 0.5) * -26).toFixed(0) + ')">' +
          '<circle class="glow" cy="11" r="17" fill="url(#xg' + c + ')" style="animation-delay:-' + (c * 0.9) + 's"/>' +
          '<rect x="-2.6" y="-1" width="5.2" height="6" rx="1.6" fill="#1f5a43"/>' +
          '<path d="M0 19.5C-6 15.5-5.4 4.5 0 4.5S6 15.5 0 19.5Z" fill="url(#xb' + c + ')"/></g>';
      }
    });
    let html = '<svg class="lights" viewBox="0 0 390 60"><defs>' + defs + '</defs><path d="' + wire + '" fill="none" stroke="#174a38" stroke-width="2.2"/>' + bulbs + "</svg>";
    for (let i = 0; i < 34; i++) {
      const z = Math.random(), big = z > 0.86, size = big ? 13 + Math.random() * 5 : 3 + z * 5, dur = 17 - z * 8 + Math.random() * 3;
      html += '<i class="flake' + (big ? " big" : "") + '" style="left:' + (Math.random() * 100).toFixed(1) + "%;width:" + size.toFixed(1) + "px;height:" + size.toFixed(1) +
        "px;opacity:" + (0.55 + z * 0.4).toFixed(2) + ";--sway:" + (Math.random() * 60 - 30).toFixed(0) + "px;animation-duration:" + dur.toFixed(1) +
        "s;animation-delay:-" + (Math.random() * dur).toFixed(1) + 's">' +
        (big ? '<svg viewBox="-12 -12 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round">' + [0, 60, 120].map(function (a) {
          return '<path transform="rotate(' + a + ')" d="M0-10V10M-3-8 0-5 3-8M-3 8 0 5 3 8"/>';
        }).join("") + "</svg>" : "") + "</i>";
    }
    box.innerHTML = html + '<div class="bank"></div>';
  }

  function add(who, text, extra) {
    if (extra !== "typing" && text) pushHistory(who, text);
    if (letters && !threadOpen) {
      // Home has no chat box: what he says (reminders, countdowns, game over) goes in his bubble.
      if (extra !== "typing" && who !== "me") { if (play.skin === "blue") showSpeech(text, false, 12000); else showThought(text, false, 12000); }
      return { remove: function () {} };
    }
    if (play.skin === "blue" && !threadOpen) {
      if (extra === "typing") {
        showSpeech("", true);
        return { remove: function () { hideSpeech(); } };
      }
      if (who === "me") showSaid(text);
      else showSpeech(text, false, 9000);
      return { remove: function () {} };
    }
    const d = document.createElement("div");
    d.className = "bubble " + who + (extra ? " " + extra : "");
    if (extra === "typing") {
      d.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
    } else {
      d.textContent = text;
    }
    els.log.appendChild(d);
    trimLog();
    els.log.scrollTop = els.log.scrollHeight;
    return d;
  }
  function trimLog() {
    while (els.log.children.length > (letters ? HIST_MAX : 80)) els.log.removeChild(els.log.firstChild);
  }
  function hello() {
    if (letters && letters.pending()) {
      if (play.skin === "blue") showSpeech("a note for you! 💌", false, 12000); else showThought("a note for you! 💌", false, 12000);
      return;
    }
    if (play.skin === "blue") showSpeech("hi, i'm dumpling", false, 4500);
    else showThought("hi, i'm dumpling", false, 4500);
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function showThought(text, dots, ms) {
    clearTimeout(thoughtTimer);
    els.thought.hidden = false;
    if (dots) {
      els.thoughtText.textContent = "";
      els.thoughtDots.hidden = false;
    } else {
      els.thoughtDots.hidden = true;
      els.thoughtText.textContent = text || "";
    }
    thoughtTimer = setTimeout(hideThought, ms || (dots ? 8000 : 9000));
  }
  function hideThought() {
    els.thought.hidden = true;
    els.thoughtDots.hidden = true;
    els.thoughtText.textContent = "";
  }
  function showSpeech(text, dots, ms) {
    if (!els.speech) return;
    clearTimeout(thoughtTimer);
    els.speech.hidden = false;
    if (dots) {
      els.speechText.textContent = "";
      els.speechDots.hidden = false;
    } else {
      els.speechDots.hidden = true;
      els.speechText.textContent = text || "";
    }
    thoughtTimer = setTimeout(hideSpeech, ms || (dots ? 8000 : 9000));
  }
  function hideSpeech() {
    if (!els.speech) return;
    els.speech.hidden = true;
    els.speechDots.hidden = true;
    els.speechText.textContent = "";
  }
  function showSaid(text) {
    if (!els.said) return;
    els.said.hidden = false;
    els.said.textContent = text;
    clearTimeout(els.said._t);
    els.said._t = setTimeout(function () { els.said.hidden = true; }, 8000);
  }
  function armIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      if (!busy && !playing && Date.now() > holdUntil && document.activeElement !== els.box) {
        if (play.skin === "blue") showSpeech(idleThought(), false);
        else showThought(idleThought(), false);
      }
      armIdle();
    }, 9000 + Math.random() * 4000);
  }

  function boop() {
    els.buddy.classList.remove("boop");
    void els.buddy.offsetWidth;
    els.buddy.classList.add("boop");
    if (!playing) {
      if (play.skin === "blue") showSpeech("boop", false);
      else showThought("boop", false);
    }
    try { navigator.vibrate && navigator.vibrate(8); } catch (e) {}
  }

  function colorOf(s) {
    const keys = Object.keys(COLORS);
    for (let i = 0; i < keys.length; i++) {
      // Whole words only: "tired", "bored", "scared" all contain "red".
      if (new RegExp("\\b" + keys[i] + "\\b").test(s)) return keys[i];
    }
    if (/\bgold\b|\bsun\b/.test(s)) return "yellow";
    return null;
  }

  function reply(t) {
    const s = t.toLowerCase();
    const col = colorOf(s);

    if (playing && (/stop|done|quit|enough/.test(s))) {
      endGame("Okay, pausing. The glows will wait.");
      return null;
    }
    const remind = t.match(/^(?:hey[,!]?\s+)?(?:can you\s+|could you\s+|please\s+|dumpling[,!]?\s+)*(?:remind me(?!\s+what\b)|set a reminder)\b[\s,:]*(.*)$/i);
    const rememberTo = !remind && t.match(/^(?:please\s+)?remember to\s+(.+)$/i);
    if (remind || (rememberTo && parseWhen(rememberTo[1]).due)) {
      return addReminder(remind ? remind[1] : rememberTo[1]);
    }
    if (/\b(today'?s|my|daily|love)\s+note\b|^note[?!.]*$|note from braedon/i.test(t)) {
      setTimeout(function () { if (threadOpen) closeThread(); if (letters) letters.today(); else showNote(true); }, 300);
      return "💌 Here it is.";
    }
    const cd = countdownReply(t);
    if (cd) return cd;
    const addM = t.match(/^(?:please\s+|can you\s+|could you\s+)*(?:add|put|stick|throw)\s+(.+?)\s+(?:to|on|onto|in)\s+(?:my|the)\s+(?:shopping\s+|grocery\s+|to-?do\s+)?list\b/i);
    if (addM) return addToList(addM[1]);
    if (/\b(what'?s|whats|what is) on (my|the) list\b|^(show|read|check)( me)? (my|the) list\b|^(my|the) list[?!.]*$|\bwhat do i need\b/i.test(t)) return readList();
    if (/^(clear|empty|wipe) (my |the )?list\b/i.test(t)) { saveList([]); return "Fresh list ✨"; }
    const doneM = t.match(/^(?:i\s+)?(?:done with|got|bought|finished|did|picked up|remove|cross off|check off|delete|take off)\s+(.+?)(?:\s+(?:from|off)\s+(?:my|the)\s+list)?[.!]*$/i);
    if (doneM) { const r = checkOffByName(doneM[1]); if (r) return r; }
    if (/what did i (tell|say)|remind me what|any notes|what do you remember|remember anything|remember something|do you remember/.test(s)) {
      return recallNote();
    }
    const noteMatch = t.match(/^(remember|note to self|don'?t forget|keep this|save this)[:,]?\s+(.+)/i);
    if (noteMatch) {
      saveNote(noteMatch[2].trim());
      return pick(["Got it. Tucked away safe.", "Saved. I'll remember that.", "Kept, right in my little garden pocket."]);
    }
    if (/^(remember|note to self|don'?t forget)[.!?]?$/i.test(t.trim())) {
      return "Remember what? Tell me and I'll keep it.";
    }
    if (/blue garden|night garden|starry|blue skin/.test(s)) {
      setSkin("blue");
      return "Blue night garden. Tap around. Say pink garden anytime.";
    }
    if (/lantern|default garden|regular garden|new garden/.test(s)) {
      setSkin("dusk");
      return "Lanterns are lit. Say pink garden anytime.";
    }
    if (/pink garden|old garden/.test(s)) {
      setSkin("pink");
      return "Pink garden's back. I can paint the moon here.";
    }
    if (/catch|firefl|\bplay\b|\bgames?\b/.test(s)) {
      startGame();
      return "Tap the little glows. I'll cheer.";
    }
    if (/\bnight\b|goodnight|bedtime|\bdark\b|sleepy/.test(s)) {
      setNight(true);
      return "Lights down. Cozy.";
    }
    if (/morning|daytime|make it day|\bwake|sunrise/.test(s)) {
      setNight(false);
      return "Good morning, garden.";
    }
    if (/reset|default|original|undo/.test(s)) {
      play.moon = "pink"; play.sky = ""; play.night = false; play.skin = "dusk";
      savePlay(); applyPlay(); renderSettings();
      return "Fresh garden, lanterns lit.";
    }
    if (col && /sky|background/.test(s)) {
      play.sky = col; savePlay(); applyPlay();
      return "Sky's wearing " + col + " now.";
    }
    if (col) {
      setMoon(col);
      if (play.skin !== "pink") return "Moon's " + col + " now. You'll see it in the pink garden.";
      return "Moon's " + col + " now. Cute.";
    }
    if (/\b(merry (christmas|xmas)|happy holidays|feliz navidad)\b/.test(s)) {
      chatty = true;
      return pick(["Merry Christmas! 🎄 You're my favorite present.", "Merry Christmas! 🎄 Cocoa time? ☕", "Merry Christmas to you! *jingles hat*"]);
    }
    if (/\b(hello+|hi+|hey+|hiya|yo+)\b/.test(s)) {
      chatty = true;
      return "Hey you. Want a green moon, or a firefly hunt?";
    }
    if (/help|what can|how do|commands?/.test(s)) {
      return "I can paint the moon, keep your list, remind you, count down to big days, play fireflies" + (brain() ? ", or pass a note: “tell " + otherName() + " …”." : ".");
    }
    if (/who are you|what are you/.test(s)) {
      chatty = true;
      return "Just Dumpling. Tiny garden guy. I live on this phone.";
    }
    if (/thank|thanks|love you|cute|adorable/.test(s)) {
      chatty = true;
      return pick(["Aww. Right back at you.", "You're sweet. The garden likes you.", "Soft glow, soft vibes."]);
    }
    if (/\b(boop|poke|hugs?|pats?)\b/.test(s)) {
      boop();
      return "Boop.";
    }
    chatty = true;
    return pick([
      "Hmm. Try making the moon teal, or catch fireflies.",
      "I'm mostly a garden guy. Say a color for the moon.",
      "Poke me, tap the glows, or paint the moon. That's the fun."
    ]);
  }

  function onSubmit(e) {
    e.preventDefault();
    const t = (els.box.value || "").trim();
    if (!t || busy) return false;
    els.box.value = "";
    if (NOTIFY_ON.test(t) || NOTIFY_OFF.test(t)) { notifyCommand(t); return false; }
    sendText(t);
    return false;
  }
  function onChip(e) {
    const btn = e.target.closest("button");
    if (!btn || busy) return;
    sendText(btn.getAttribute("data-say") || btn.textContent);
  }
  function sendText(t) {
    busy = true;
    const past = history.slice(-12);
    add("me", t);
    showThought("", true);
    const typing = add("bot", "", "typing");
    const wait = 480 + Math.floor(Math.random() * 420);
    function finish(msg) {
      typing.remove();
      hideThought();
      if (msg) add("bot", msg);
      if (playing) showThought("tap the glows", false);
      busy = false;
      renderChips();
      els.log.scrollTop = els.log.scrollHeight;
    }
    setTimeout(function () {
      const special = brainCommand(t);
      if (special) {
        if (typeof special === "string") return finish(special);
        return special.then(finish);
      }
      chatty = false;
      const msg = reply(t);
      // Built-in commands (moon, list, countdowns…) stay instant. Small talk goes to the brain if linked.
      if (!chatty || !brain()) return finish(msg);
      askBrain(t, past).then(function (r) { finish(r || msg); });
    }, wait);
  }

  /* ============ brain: real AI on Braedon's PC (server/). Off until this phone is linked. ============ */
  var chatty = false;
  // Braedon's PC got a new name when Windows was set up again. Phones linked before that saved the old one.
  function pcAddress(u) { return String(u).replace("//braedons-pc.tail00830a.ts.net", "//bscobambam-pc.tail00830a.ts.net"); }
  function brain() {
    try {
      const b = JSON.parse(localStorage.getItem(BRAIN_KEY) || "null");
      if (!b || !b.u || !b.k || !b.p) return null;
      b.u = pcAddress(b.u);
      return b;
    } catch (e) { return null; }
  }
  function brainFetch(pathAndQuery, payload, ms) {
    const b = brain();
    if (!b) return Promise.reject(new Error("not linked"));
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctl ? setTimeout(function () { ctl.abort(); }, ms || 30000) : null;
    return fetch(b.u.replace(/\/+$/, "") + pathAndQuery, payload ? {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.assign({ phone: b.p, key: b.k }, payload)), signal: ctl && ctl.signal
    } : { signal: ctl && ctl.signal }).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error("brain " + r.status);
      return r.json();
    }, function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  function askBrain(text, past) {
    return brainFetch("/chat", { text: text, history: past }, 30000)
      .then(function (j) { return (j && j.reply) ? String(j.reply) : null; })
      .catch(function () { return null; }); // PC off/busy: built-in reply instead
  }
  // Names come from the PC (.env NAME_USER / NAME_DEV), so her name never sits in this public repo.
  function otherName() {
    const b = brain();
    if (!b) return "Braedon";
    const n = b.names || {};
    return b.p === "dev" ? (n.user && n.user !== "her" ? n.user : "her") : (n.dev || "Braedon");
  }
  function refreshNames() {
    const b = brain();
    if (!b) return;
    fetch(b.u.replace(/\/+$/, "") + "/health").then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.names) return;
      const cur = brain(); if (!cur) return;
      cur.sched = j.notes >= 2; // this PC can hold a note until its morning
      cur.names = { user: String(j.names.user || "").slice(0, 30), dev: String(j.names.dev || "").slice(0, 30) };
      try { localStorage.setItem(BRAIN_KEY, JSON.stringify(cur)); } catch (e) {}
      if (letters) letters.paint();
    }).catch(function () {});
  }
  setTimeout(refreshNames, 1500);
  function brainCommand(t) {
    // "link dumpling <code>": code comes from the keys file on Braedon's PC. One time per phone.
    let m = t.match(/^link\s+(?:dumpling|brain)\s+([\s\S]+)$/i);
    if (m) {
      // Forgiving: codes pasted from texts can pick up spaces/line breaks or lose their last character.
      let cfg = null;
      const b64 = m[1].replace(/[^A-Za-z0-9_\-+/]/g, "").replace(/-/g, "+").replace(/_/g, "/");
      let raw = "";
      const clean = b64.length % 4 === 1 ? b64.slice(0, -1) : b64;
      try { raw = atob(clean + "==".slice(0, (4 - clean.length % 4) % 4)); } catch (e) {}
      [raw, raw + "}", raw + "\"}"].some(function (x) {
        try { cfg = JSON.parse(x); return true; } catch (e) { return false; }
      });
      if (!cfg || !cfg.u || !cfg.k || (cfg.p !== "user" && cfg.p !== "dev")) return "Hmm, that code doesn't look right.";
      return fetch(pcAddress(cfg.u).replace(/\/+$/, "") + "/health").then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok) throw new Error("bad");
        try { localStorage.setItem(BRAIN_KEY, JSON.stringify({ u: cfg.u, k: cfg.k, p: cfg.p, names: j.names || null, sched: j.notes >= 2 })); } catch (e) {}
        checkInbox();
        if (letters) letters.paint();
        flushFeedbackQueue();
        return "Linked 🧠 I'm smarter now. Our chats go to Braedon's PC so I can remember things. Ask “what do you remember about me?” anytime, or say “forget everything”.";
      }).catch(function () { return "Couldn't reach my brain. Is Braedon's PC on?"; });
    }
    if (/^unlink (?:dumpling|brain)[.!]*$/i.test(t)) {
      try { localStorage.removeItem(BRAIN_KEY); } catch (e) {}
      return "Unlinked. Back to my simple self.";
    }
    // Visible memory: she can see and wipe everything the brain remembers about her.
    if (brain() && /what do you (know|remember) about me|what have you remembered|show (me )?(your|my) memory/i.test(t)) {
      const b = brain();
      return brainFetch("/memory?phone=" + encodeURIComponent(b.p) + "&key=" + encodeURIComponent(b.k), null, 15000)
        .then(function (j) {
          const mem = (j && j.memory) || [];
          if (!mem.length) return "Nothing yet! I only remember what you tell me.";
          return "I remember: " + mem.slice(-8).join(" · ") + (mem.length > 8 ? " (+" + (mem.length - 8) + " more)" : "") + ". Say “forget everything” to wipe it.";
        }).catch(function () { return "Can't reach my brain right now. Braedon's PC might be off."; });
    }
    if (brain() && /^(?:please\s+)?forget (?:everything|it all|all of it|what you know)(?: about me)?[.!]*$/i.test(t)) {
      return brainFetch("/forget", {}, 15000)
        .then(function () { return "Done. Fresh start 🌱"; })
        .catch(function () { return "Can't reach my brain right now. Try again later."; });
    }
    // Dev phone: read what came in through the Ideas tab.
    if (brain() && brain().p === "dev" && /\b(her|any|new|show|read)\b.*\b(ideas?|feedback)\b|^(ideas?|feedback)[?!.]*$/i.test(t)) {
      const b = brain();
      return brainFetch("/feedback?phone=dev&key=" + encodeURIComponent(b.k), null, 15000).then(function (j) {
        const list = ((j && j.entries) || []).filter(function (e) { return e.from === "user"; }).slice(-5).reverse();
        if (!list.length) return "No ideas from her yet.";
        return list.map(function (e) { return "💡 " + agoStr(e.ts) + ": " + (e.text || "(voice memo on the PC)"); }).join("  ·  ");
      }).catch(function () { return "Can't reach the PC right now."; });
    }
    // "tell Braedon I'm home" / on his phone: "tell her I miss her"
    m = noteToOther(t);
    if (m && brain() && letters) {
      return letters.send(m[1]).then(function (n) { return n.sent ? "Sent to " + otherName() + " 💌" : "Got it 💌 I'll deliver it as soon as I can."; });
    }
    if (m && brain()) {
      return brainFetch("/send", { text: m[1] }, 15000)
        .then(function () { return "Sent to " + otherName() + " 💌"; })
        .catch(function () { return "Couldn't send. Braedon's PC might be off."; });
    }
    if (m) return "I can pass notes once Braedon links me up 💌";
    return null;
  }
  // Note to the other phone. Loose on purpose: "hey dumpling, can you tell her I miss you",
  // "let Braedon know I'm home", "send him a note saying hi", "pass this to babe: love you".
  function noteToOther(t) {
    const other = otherName().toLowerCase().replace(/[^a-z0-9 ]/g, "");
    const WHO = "(?:braedon|him|her|babe|bae|baby|my\\s+(?:bf|gf|boyfriend|girlfriend|love|man|girl|babe)" + (other && other !== "her" && other !== "braedon" ? "|" + other : "") + ")";
    let x = t.trim()
      .replace(/^(?:(?:hey|hi|ok|okay|yo)\s+)?(?:dumpling|dumpy|dump)?[\s,!:-]*/i, "")
      .replace(/^(?:(?:can|could|would|will)\s+you\s+|(?:please|pls|plz)\s+|i\s+(?:want|need)\s+you\s+to\s+|go\s+(?:and\s+)?)+/i, "");
    const pats = [
      new RegExp("^(?:tell|text|message|msg|send)\\s+" + WHO + "\\b(?:\\s+(?:a\\s+)?(?:note|message|msg|text))?(?:\\s+(?:saying|that says|that))?[\\s,:-]*(.+)$", "i"),
      new RegExp("^let\\s+" + WHO + "\\s+know\\b(?:\\s+that)?[\\s,:-]*(.+)$", "i"),
      new RegExp("^(?:send|pass|give)\\s+(?:a\\s+|this\\s+)?(?:note|message|msg|text|this)?\\s*to\\s+" + WHO + "\\b(?:\\s+(?:saying|that says|that))?[\\s,:-]*(.+)$", "i"),
      new RegExp("^(?:say|whisper)\\s+(?:to\\s+)?" + WHO + "\\b[\\s,:-]*(.+)$", "i")
    ];
    const ask = x.match(new RegExp("^ask\\s+" + WHO + "\\s+(?:if|whether|what|when|where|how|why|who)\\b.+$", "i"));
    if (ask) return [ask[0], "wants to know: " + ask[0].replace(new RegExp("^ask\\s+" + WHO + "\\s+", "i"), "")];
    for (let i = 0; i < pats.length; i++) {
      const r = x.match(pats[i]);
      if (r && r[1] && r[1].trim().length > 0) return [r[0], r[1].trim().replace(/^["“]|["”]$/g, "")];
    }
    return null;
  }
  /* ============ notifications (v47): Braedon's PC buzzes this phone when a note arrives ============ */
  var NOTIFY_ON = /^(?:please\s+)?(?:turn\s+on|enable|allow|start)\s+(?:the\s+)?(?:notifications?|notifs?|buzz(?:es)?|alerts?)[.!]*$|^(?:notifications?|notifs?)\s+on[.!]*$/i;
  var NOTIFY_OFF = /^(?:please\s+)?(?:turn\s+off|disable|stop)\s+(?:the\s+)?(?:notifications?|notifs?|buzz(?:es)?|alerts?)[.!]*$|^(?:notifications?|notifs?)\s+off[.!]*$/i;
  function pushSupported() { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
  function notifyCommand(t) {
    add("me", t);
    const say = function (m) { add("bot", m); els.log.scrollTop = els.log.scrollHeight; };
    if (NOTIFY_OFF.test(t)) { disablePush().then(say); return; }
    enablePush().then(say);
  }
  // Must be called straight from a tap: iPhone only shows the Allow prompt during one.
  function enablePush() {
    if (!brain()) return Promise.resolve("Notifications need my brain linked first 🧠");
    if (!pushSupported()) return Promise.resolve("This phone can't do notifications here. Open me from the home-screen icon (iOS 16.4+).");
    if (Notification.permission === "denied") return Promise.resolve("Notifications are blocked. Turn them on in Settings → Notifications → Dumpling.");
    const ask = Notification.permission === "granted" ? Promise.resolve("granted") : Notification.requestPermission();
    return ask.then(function (perm) {
      if (perm !== "granted") return "Okay, no notifications. Say “turn on notifications” anytime.";
      const b = brain();
      return fetch(b.u.replace(/\/+$/, "") + "/health").then(function (r) { return r.json(); }).then(function (h) {
        if (!h || !h.vapid) throw new Error("no key");
        return navigator.serviceWorker.ready.then(function (reg) {
          return reg.pushManager.getSubscription().then(function (old) {
            return old || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(h.vapid) });
          });
        });
      }).then(function (sub) {
        return brainFetch("/push", { sub: sub.toJSON(), test: true }, 15000);
      }).then(function () {
        try { localStorage.setItem("dumpling-push-v1", "on"); } catch (e) {}
        return "Notifications on 🔔 Notes from " + otherName() + " will buzz you.";
      });
    }).catch(function () { return "Couldn't turn on notifications. Is Braedon's PC on?"; });
  }
  function disablePush() {
    try { localStorage.removeItem("dumpling-push-v1"); } catch (e) {}
    const done = "Notifications off. Notes still show up here.";
    if (!pushSupported()) return Promise.resolve(done);
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); })
      .then(function (sub) { return sub && sub.unsubscribe(); })
      .then(function () { return brain() ? brainFetch("/push", { off: true }, 15000) : null; })
      .catch(function () {}).then(function () { return done; });
  }
  function b64uToBytes(s) {
    const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "==".slice(0, (4 - s.length % 4) % 4));
    const out = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
    return out;
  }
  var inboxBusy = false;
  function checkInbox() {
    const b = brain();
    if (!b || inboxBusy || document.hidden) return;
    inboxBusy = true;
    brainFetch("/inbox?phone=" + encodeURIComponent(b.p) + "&key=" + encodeURIComponent(b.k) + (letters ? "&keep=1" : ""), null, 15000)
      .then(function (j) {
        if (letters && j && Array.isArray(j.messages) && j.messages.length) {
          letters.receive(j.messages);
          // Saved on this phone now, so the PC can let go of them.
          brainFetch("/got", { ids: j.messages.map(function (x) { return x && x.id; }).filter(Boolean) }, 15000).catch(function () {});
          return;
        }
        (j && j.messages || []).forEach(function (msg) {
          const line = "💌 " + (msg.from || "Someone") + " says: " + msg.text;
          if (play.skin === "blue" && !threadOpen) { pushHistory("bot", line); showSpeech(line, false, 12000); }
          else add("bot", line);
        });
      }).catch(function () {}).then(function () { inboxBusy = false; });
  }
  setInterval(checkInbox, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) checkInbox(); });
  setTimeout(checkInbox, 2500);

  function renderChips() {
    const moonColors = ["green", "teal", "blue", "yellow", "purple"];
    let next = "green";
    for (let i = 0; i < moonColors.length; i++) {
      if (moonColors[i] === play.moon) {
        next = moonColors[(i + 1) % moonColors.length];
        break;
      }
    }
    const items = playing
      ? [["I'm done", "done"]]
      : (play.skin === "blue"
        ? [
            ["Pink garden", "pink garden"],
            ["Catch fireflies", "catch fireflies"],
            [play.night ? "Make it morning" : "Make it night", play.night ? "make it morning" : "make it night"],
            ["My list", "what's on my list"],
            ["What did I tell you?", "what did i tell you"]
          ]
        : [
            play.skin === "dusk" ? ["Pink garden", "pink garden"] : ["Moon " + next, "make the moon " + next],
            ["Catch fireflies", "catch fireflies"],
            [play.night ? "Make it morning" : "Make it night", play.night ? "make it morning" : "make it night"],
            ["Blue garden", "blue garden"],
            ["My list", "what's on my list"],
            ["What did I tell you?", "what did i tell you"]
          ]);
    els.chips.innerHTML = "";
    for (let i = 0; i < items.length; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = items[i][0];
      b.setAttribute("data-say", items[i][1]);
      b.tabIndex = -1;
      els.chips.appendChild(b);
    }
  }


  function onStage(e) {
    if (e.target.closest("#buddy") || e.target.closest("#hud") || e.target.closest("#menu-btn") || e.target.closest("#dock") || e.target.closest("#post")) return;
    if (e.target.classList && e.target.classList.contains("firefly")) return;
    if (document.activeElement === els.box) els.box.blur();
    if (play.skin === "blue" && !playing) showSpeech("boop", false);
    sparkleAt(e.clientX, e.clientY);
  }
  function sparkleAt(x, y) {
    for (let i = 0; i < 5; i++) {
      const s = document.createElement("div");
      s.className = "sparkle";
      s.style.left = (x + (Math.random() * 28 - 14)) + "px";
      s.style.top = (y + (Math.random() * 20 - 10)) + "px";
      s.style.animationDelay = (i * 0.04) + "s";
      document.body.appendChild(s);
      setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 700);
    }
  }
  function spawnStars() {
    els.sky.querySelectorAll(".star").forEach(function (n) { n.remove(); });
    if (els.starsFar) els.starsFar.innerHTML = "";
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("div");
      s.className = "star far";
      s.style.left = Math.random() * 100 + "%";
      s.style.top = Math.random() * 58 + "%";
      s.style.animationDelay = Math.random() * 6 + "s";
      if (els.starsFar) els.starsFar.appendChild(s);
    }
    for (let i = 0; i < 28; i++) {
      const s = document.createElement("div");
      s.className = "star";
      s.style.left = Math.random() * 100 + "%";
      s.style.top = Math.random() * 48 + "%";
      s.style.width = (2 + Math.random() * 4) + "px";
      s.style.height = s.style.width;
      s.style.animationDelay = Math.random() * 5 + "s";
      s.style.animationDuration = (4.5 + Math.random() * 5) + "s";
      els.sky.appendChild(s);
    }
  }
  function spawnFireflies(playMode) {
    els.stage.querySelectorAll(".firefly").forEach(function (n) { n.remove(); });
    const n = playMode ? NEED : 8;
    for (let i = 0; i < n; i++) {
      const f = document.createElement("button");
      f.type = "button";
      f.className = "firefly" + (playMode ? " play" : "");
      f.setAttribute("aria-label", "firefly");
      f.style.left = 8 + Math.random() * 84 + "%";
      f.style.bottom = (playMode ? 28 : 24) + Math.random() * (playMode ? 36 : 40) + "%";
      f.style.animationDelay = Math.random() * 4 + "s";
      if (playMode) f.addEventListener("click", onCatch);
      els.stage.appendChild(f);
    }
  }
  function startGame() {
    if (letters && threadOpen) closeThread();
    playing = true;
    document.body.classList.add("playing-game");
    caught = 0;
    els.hud.hidden = false;
    els.hudScore.textContent = "0/" + NEED;
    spawnFireflies(true);
    renderChips();
    if (play.skin === "blue") showSpeech("tap the glows", false);
    else showThought("tap the glows", false);
  }
  function onCatch(e) {
    if (!playing) return;
    const f = e.currentTarget;
    f.disabled = true;
    f.classList.add("pop");
    caught += 1;
    els.hudScore.textContent = caught + "/" + NEED;
    try { navigator.vibrate && navigator.vibrate(10); } catch (err) {}
    setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 240);
    if (caught >= NEED) {
      endGame("You got them all. The garden's buzzing.");
    }
  }
  function endGame(msg) {
    if (!playing) return;
    playing = false;
    document.body.classList.remove("playing-game");
    els.hud.hidden = true;
    spawnFireflies(false);
    renderChips();
    hideThought();
    if (msg) add("bot", msg);
  }

  /* ============ side menu + screens ============ */
  function go(screen) {
    closeMenu();
    document.body.setAttribute("data-tab", screen);
    if (screen !== "home" && playing) endGame("");
    if (screen === "chats") renderChats();
    if (screen === "list") renderList();
    if (screen === "notes" && letters) letters.renderWall();
    if (screen === "home") setTimeout(checkReminders, 400);
    if (screen === "settings") { renderSettings(); flushFeedbackQueue(); }
    const sc = document.getElementById(screen + "-screen");
    if (sc) sc.scrollTop = screen === "chats" ? sc.scrollHeight : 0;
  }
  function openMenu() {
    if (document.activeElement === els.box) els.box.blur();
    document.body.classList.add("menu-open");
    els.drawer.removeAttribute("inert");
    els.drawer.setAttribute("aria-hidden", "false");
    els.menuBtn.setAttribute("aria-expanded", "true");
  }
  function closeMenu() {
    if (!document.body.classList.contains("menu-open")) return;
    document.body.classList.remove("menu-open");
    els.drawer.setAttribute("inert", "");
    els.drawer.setAttribute("aria-hidden", "true");
    els.menuBtn.setAttribute("aria-expanded", "false");
  }
  function onMenuPick(e) {
    const b = e.target.closest("button[data-go]");
    if (!b) return;
    const dest = b.getAttribute("data-go");
    if (dest === "skin") { setSkin(nextSkin()); closeMenu(); return; }
    if (dest === "catch") { go("home"); startGame(); return; }
    if (dest === "talk") { go("home"); if (playing) endGame(""); openThread(); return; }
    go(dest);
  }
  function armSwipeClose() {
    let x0 = null, y0 = 0;
    [els.drawer, els.scrim].forEach(function (el) {
      if (!el) return;
      el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      el.addEventListener("touchend", function (e) {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        x0 = null;
        if (dx < -50 && Math.abs(dx) > Math.abs(dy)) closeMenu();
      }, { passive: true });
    });
  }
  var rec = null;
  var listening = false;
  var heard = "";
  function setListen(on) {
    listening = on;
    els.form.classList.toggle("listening", on);
    els.mic.classList.toggle("live", on);
    if (els.wave) els.wave.hidden = !on;
    if (!on) heard = "";
  }
  function stopListen() {
    setListen(false);
    try { if (rec) rec.stop(); } catch (e) {}
    rec = null;
  }
  function finishVoice() {
    const t = (heard || "").trim();
    stopListen();
    if (t) sendText(t);
  }
  function onMic(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (listening) { finishVoice(); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    heard = "";
    setListen(true);
    if (!SR) {
      setTimeout(function () {
        stopListen();
        if (play.skin === "blue") showSpeech("keyboard mic, then send", false);
        else showThought("keyboard mic, then send", false);
        els.box.focus();
      }, 900);
      return;
    }
    try {
      rec = new SR();
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      rec.onresult = function (ev) {
        let said = "";
        for (let i = 0; i < ev.results.length; i++) {
          said += ev.results[i][0].transcript || "";
        }
        heard = said;
        if (ev.results[ev.results.length - 1].isFinal) finishVoice();
      };
      rec.onerror = function () { stopListen(); };
      rec.onend = function () {
        if (listening) finishVoice();
      };
      rec.start();
    } catch (err) {
      stopListen();
      els.box.focus();
    }
  }

  function fitViewport() {
    const vv = window.visualViewport;
    const inner = window.innerHeight;
    const vis = vv ? vv.height : inner;
    const focused = document.activeElement === els.box || (!!letters && document.activeElement === letters.input);
    // Keyboard height = the part of the screen the keyboard covers. Don't subtract visualViewport.offsetTop:
    // iOS 26 reports it > 0 while the screen isn't actually shifted, which cancelled the lift and left the
    // "Say hi" box hidden behind the keyboard (WebKit bug 297779). We keep the page at the top anyway.
    let kb = focused ? Math.max(0, Math.round(inner - vis)) : 0;
    // If iOS gives no keyboard numbers at all, lift to a typical iPhone keyboard height instead of hiding the box.
    if (focused && kb < 80 && kbGuess) kb = Math.round(inner * 0.45);
    const h = inner;
    try { window.scrollTo(0, 0); } catch (e) {}
    document.documentElement.style.setProperty("--app-h", h + "px");
    document.documentElement.style.setProperty("--kb", kb + "px");
    document.body.classList.toggle("kb", focused && kb > 80);
    if (threadOpen && focused) setTimeout(function () { els.log.scrollTop = els.log.scrollHeight; }, 260); // after the slide, the newest message sits above the keyboard
  }

  /* ============ streak ============ */
  function todayStr() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function bumpStreak() {
    let s;
    try { s = JSON.parse(localStorage.getItem(STREAK_KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s.count !== "number") s = { count: 0, lastDate: "" };
    const today = todayStr();
    if (s.lastDate !== today) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      const yStr = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
      s.count = (s.lastDate === yStr) ? s.count + 1 : 1;
      s.lastDate = today;
      try { localStorage.setItem(STREAK_KEY, JSON.stringify(s)); } catch (e) {}
    }
    renderStreak(s.count);
  }
  function renderStreak(count) {
    if (!els.streak || !els.streakN) return;
    if (count >= 1) {
      els.streakN.textContent = "🔥 " + count + (count === 1 ? " day" : " days");
      els.streak.hidden = false;
    } else {
      els.streak.hidden = true;
    }
  }

  /* ============ notes she leaves for Dumpling to recall ============ */
  function loadNotes() {
    try {
      const raw = JSON.parse(localStorage.getItem(NOTES_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }
  function saveNote(text) {
    const notes = loadNotes();
    notes.push({ text: text, ts: Date.now() });
    if (notes.length > NOTES_MAX) notes.splice(0, notes.length - NOTES_MAX);
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch (e) {}
  }
  function agoStr(ts) {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 90) return "just now";
    const m = Math.floor(s / 60);
    if (m < 60) return m + " min ago";
    const h = Math.floor(m / 60);
    if (h < 24) return h + (h === 1 ? " hour ago" : " hours ago");
    const d = Math.floor(h / 24);
    return d === 1 ? "yesterday" : d + " days ago";
  }
  var notesCursor = 0;
  function recallNote() {
    const notes = loadNotes();
    if (!notes.length) return "You haven't told me anything to remember yet. Say \"remember...\" and I'll keep it.";
    notesCursor = (notesCursor + 1) % notes.length;
    const n = notes[notes.length - 1 - notesCursor];
    return "You told me (" + agoStr(n.ts) + "): “" + n.text + "”";
  }

  /* ============ a copy of everything on this phone (taking the icon off the Home Screen clears it) ============ */
  function keepSay(msg) { const p = document.getElementById("keep-status"); if (p) { p.textContent = msg; p.hidden = false; } }
  async function saveCopy() {
    const all = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^dumpling/.test(k)) all[k] = localStorage.getItem(k); }
    const name = "dumpling-" + todayStr() + ".txt", file = new File([JSON.stringify({ dumpling: 1, saved: Date.now(), all: all })], name, { type: "text/plain" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); keepSay("Keep that file safe 💗"); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
    keepSay("Keep that file safe 💗");
  }
  async function loadCopy(file) {
    let got = null;
    try { got = JSON.parse(await file.text()); } catch (e) {}
    const keys = got && got.dumpling === 1 && got.all ? Object.keys(got.all).filter(function (k) { return /^dumpling/.test(k) && typeof got.all[k] === "string"; }) : [];
    if (!keys.length) { keepSay("That isn't a Dumpling copy."); return; }
    // Only onto a phone with no notes of its own, so an old copy can never replace newer ones.
    let mine = 0;
    try { mine = (JSON.parse(localStorage.getItem("dumpling-letters-v1") || "{}").items || []).filter(function (n) { return !n.daily; }).length; } catch (e) {}
    if (mine || history.some(function (m) { return m.who === "me"; })) { keepSay("This phone already has notes, so I left them alone."); return; }
    try { keys.forEach(function (k) { localStorage.setItem(k, got.all[k]); }); }
    catch (e) { keepSay("No room on this phone for that."); return; }
    location.reload();
  }

  /* ============ old feedback: the box is gone (v52). Anything still waiting on a phone is sent from here. ============ */
  function loadFbQueue() {
    try {
      const raw = JSON.parse(localStorage.getItem(FB_QUEUE_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }
  function saveFbQueue(q) {
    try { localStorage.setItem(FB_QUEUE_KEY, JSON.stringify(q)); } catch (e) {}
  }
  async function fbGistFetch(method, body) {
    const token = localStorage.getItem(FB_TOKEN_KEY), id = localStorage.getItem(FB_GIST_KEY);
    if (!token || !id) throw new Error("not configured");
    const res = await fetch("https://api.github.com/gists/" + id, {
      method: method,
      headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) throw new Error("GitHub said " + res.status);
    return res.json();
  }
  async function flushFeedbackQueue() {
    if (fbFlushing) { fbFlushAgain = true; return; }
    const q = loadFbQueue();
    if (!q.length) return;
    // Linked to Braedon's PC? Ideas go there (no gist setup needed).
    if (brain()) {
      fbFlushing = true;
      try {
        await brainFetch("/feedback", { entries: q }, 60000);
        const sent = {};
        q.forEach(function (e) { sent[e.id] = true; });
        saveFbQueue(loadFbQueue().filter(function (e) { return !sent[e.id]; }));
      } catch (e) {
        // Stays queued; retried next open or next send.
      } finally {
        fbFlushing = false;
        if (fbFlushAgain) { fbFlushAgain = false; flushFeedbackQueue(); }
      }
      return;
    }
    const token = localStorage.getItem(FB_TOKEN_KEY), gist = localStorage.getItem(FB_GIST_KEY);
    if (!token || !gist) return;
    fbFlushing = true;
    try {
      const g = await fbGistFetch("GET");
      const f = g.files && g.files[FB_FILE];
      let existing = { entries: [] };
      if (f) {
        try {
          const raw = f.truncated ? await (await fetch(f.raw_url)).text() : f.content;
          existing = JSON.parse(raw) || { entries: [] };
        } catch (e) { existing = { entries: [] }; }
      }
      if (!Array.isArray(existing.entries)) existing.entries = [];
      const haveIds = {};
      existing.entries.forEach(function (e) { haveIds[e.id] = true; });
      q.forEach(function (e) { if (!haveIds[e.id]) existing.entries.push(e); });
      existing.updated = Date.now();
      const patchFiles = {};
      patchFiles[FB_FILE] = { content: JSON.stringify(existing, null, 1) };
      await fbGistFetch("PATCH", { files: patchFiles });
      // Only drop what was sent; anything queued mid-send stays for the next round.
      const sent = {};
      q.forEach(function (e) { sent[e.id] = true; });
      saveFbQueue(loadFbQueue().filter(function (e) { return !sent[e.id]; }));
    } catch (e) {
      // Stays queued on her phone; retried next open or next send.
    } finally {
      fbFlushing = false;
      if (fbFlushAgain) { fbFlushAgain = false; flushFeedbackQueue(); }
    }
  }

  /* ============ what's new: one cute card per update ============ */
  function showNews() {
    if (!els.news) return;
    let seen = 0;
    try { seen = parseInt(localStorage.getItem(SEEN_KEY) || "0", 10) || 0; } catch (e) {}
    const unseen = NEWS.filter(function (n) { return n.v > seen && (!n.when || n.when()); });
    if (!unseen.length) return false;
    newsItem = unseen[0]; // the newest one says what Dumpling is for now
    newsStep = 0;
    renderNewsStep();
    els.news.hidden = false;
    return true;
  }
  function renderNewsStep() {
    const steps = newsItem.steps, last = newsStep === steps.length - 1;
    els.newsText.innerHTML = newsItem.note ? '<span class="tag">💌 FROM BRAEDON</span>' : '<span class="tag">NEW ✨</span>';
    steps[newsStep].forEach(function (line) {
      const p = document.createElement("p");
      p.textContent = line;
      els.newsText.appendChild(p);
    });
    els.newsGo.textContent = newsItem.note ? "aww 💕" : last ? (newsItem.show === "notify" ? "Turn on 🔔" : newsItem.show ? "Show me" : "Yay!") : "Next";
    els.newsDots.hidden = steps.length < 2;
    els.newsDots.innerHTML = steps.map(function (_, i) { return i === newsStep ? '<i class="on"></i>' : "<i></i>"; }).join("");
  }
  function closeNews() {
    els.news.hidden = true;
    els.news.classList.remove("note");
    const wasNote = newsItem && newsItem.note;
    try {
      if (wasNote) localStorage.setItem(NOTE_KEY, todayStr());
      else localStorage.setItem(SEEN_KEY, String(BUILD));
    } catch (e) {}
    if (!wasNote && !letters && showNote()) return;
    setTimeout(checkReminders, 500);
  }

  /* ============ daily note from Braedon: one a day, first open of the day ============ */
  var notesCache = null;
  function allNotes() {
    if (notesCache) return notesCache;
    try {
      const bin = atob(NOTES_PACK), bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      notesCache = JSON.parse(new TextDecoder().decode(bytes).split("").reverse().join(""));
    } catch (e) { notesCache = []; }
    return notesCache;
  }
  function todaysNote() {
    const n = allNotes();
    if (!n.length) return "";
    const d = new Date(), day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    return n[day % n.length];
  }
  function showNote(force) {
    if (!els.news || (!els.news.hidden && !force)) return false;
    let last = "";
    try { last = localStorage.getItem(NOTE_KEY) || ""; } catch (e) {}
    if (!force && last === todayStr()) return false;
    const note = todaysNote();
    if (!note) return false;
    newsItem = { note: true, steps: [[note]] };
    newsStep = 0;
    renderNewsStep();
    els.news.classList.add("note");
    els.news.hidden = false;
    return true;
  }

  /* ============ my list + reminders (no server: Dumpling reminds her in the app) ============ */
  function loadList() {
    try {
      const raw = JSON.parse(localStorage.getItem(LIST_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }
  function saveList(list) {
    if (list.length > LIST_MAX) list.splice(0, list.length - LIST_MAX);
    try { localStorage.setItem(LIST_KEY, JSON.stringify(list)); } catch (e) {}
    renderMenuCount();
  }
  function addListItem(text, due) {
    const list = loadList();
    const it = { id: Date.now() + "-" + Math.random().toString(36).slice(2, 7), text: text, done: false, t: Date.now() };
    if (due) { it.due = due; it.reminded = false; }
    list.push(it);
    saveList(list);
  }
  function tidyItem(x) {
    return x.replace(/^(and|or)\s+/i, "").replace(/^(some|a|an|the)\s+/i, "").replace(/[.!?]+$/, "").trim();
  }
  function addToList(raw) {
    // Split on commas and on "and" ("milk, eggs and bread" = 3 things),
    // but keep food pairs together ("mac and cheese").
    const KEEP = /\b(mac|macaroni|salt|peanut butter|pb|chips|bread|fish|rice|beans|half|sweet|sour|rock|cookies|biscuits|surf|ham|bacon|pork|franks|chicken|spaghetti|cheese|milk|cream|cookies n)\s+and\s+(cheese|pepper|jelly|j|salsa|butter|chips|beans|half|sour|roll|cream|gravy|turf|eggs|waffles|crackers|meatballs|cookies|vinegar)\b/gi;
    const safe = raw.replace(KEEP, function (m) { return m.replace(/\s+and\s+/i, " \u0001 "); });
    const items = safe.split(/\s*,\s*|\s+(?:and|&|plus)\s+/i)
      .map(function (x) { return tidyItem(x.replace(/ \u0001 /g, " and ")); }).filter(Boolean);
    if (!items.length) return "Add what? Try “add milk to my list”.";
    items.forEach(function (x) { addListItem(x); });
    if (items.length === 1) return "Added “" + items[0] + "” 📝";
    if (items.length <= 4) return "Added " + items.join(" · ") + " 📝";
    return "Added " + items.length + " things 📝";
  }
  function readList() {
    const open = loadList().filter(function (i) { return !i.done; });
    if (!open.length) return "Your list is empty ✨ Say “add milk to my list”.";
    const names = open.slice(0, 4).map(function (i) { return i.text; });
    return "📝 " + names.join(" · ") + (open.length > 4 ? " · +" + (open.length - 4) + " more" : "");
  }
  function checkOffByName(q) {
    const want = tidyItem(q.toLowerCase().replace(/^my\s+/, ""));
    if (want.length < 2) return null;
    const list = loadList();
    const open = list.filter(function (i) { return !i.done; });
    const it = open.find(function (i) { return i.text.toLowerCase() === want; }) ||
      open.find(function (i) { const x = i.text.toLowerCase(); return x.indexOf(want) !== -1 || want.indexOf(x) !== -1; });
    if (!it) return null; // not on her list: let the rest of chat handle it ("got it", etc.)
    it.done = true;
    saveList(list);
    return "Checked off “" + it.text + "” ✓";
  }
  function cleanTask(x) {
    return x.replace(/\s+/g, " ").trim()
      .replace(/^(to|that|about|i need to|i have to|me to)\s+/i, "")
      .replace(/\s+(please|pls)$/i, "")
      .replace(/^(at|on|in)\s+|\s+(at|on|in|to)$/i, "")
      .replace(/[.!?,]+$/, "").trim();
  }
  function addReminder(rest) {
    const w = parseWhen(rest);
    const task = cleanTask(w.rest);
    if (!task) return "Remind you of what? Try “remind me to call mom at 5”.";
    addListItem(task, w.due);
    if (!w.due) return "On your list 📝 Add a time and I'll remind you too.";
    return "Got it ⏰ Come see me " + whenSentence(w.due) + " and I'll remind you.";
  }
  // Finds a time in plain words ("at 5", "5:30pm", "in 20 minutes", "tomorrow", "tonight", "friday")
  // and returns it with the rest of the sentence.
  function parseWhen(str) {
    let s = " " + str + " ";
    const now = new Date();
    let m, day = null, hh = null, mm = 0, ampm = null, partHint = null;
    function cut(re) { const r = s.match(re); if (r) s = s.replace(r[0], " "); return r; }
    if ((m = cut(/\s(?:in|within)\s+(an?|half an?|\d+(?:\.\d+)?)\s*(m|mins?|minutes?|h|hrs?|hours?)\b/i))) {
      const n = /^half/i.test(m[1]) ? 0.5 : /^an?$/i.test(m[1]) ? 1 : parseFloat(m[1]);
      const unit = /^h/i.test(m[2]) ? 3600000 : 60000;
      return { due: Date.now() + n * unit, rest: s };
    }
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (cut(/\stomorrow\b/i)) day = new Date(today.getTime() + 864e5);
    if ((m = cut(/\s(?:on\s+)?(sun|mon|tues|wednes|thurs|fri|satur)day\b/i))) {
      const target = ["sun", "mon", "tues", "wednes", "thurs", "fri", "satur"].indexOf(m[1].toLowerCase());
      const ahead = ((target - today.getDay() + 7) % 7) || 7;
      day = new Date(today.getTime() + ahead * 864e5);
    }
    if (cut(/\stonight\b/i)) { day = day || today; partHint = 20; }
    if ((m = cut(/\s(?:this\s+)?(morning|afternoon|evening|night)\b/i))) {
      day = day || today;
      partHint = { morning: 9, afternoon: 15, evening: 18, night: 20 }[m[1].toLowerCase()];
    }
    if (cut(/\s(?:at\s+)?noon\b/i)) { hh = 12; }
    else if (cut(/\s(?:at\s+)?midnight\b/i)) { hh = 0; if (!day) day = new Date(today.getTime() + 864e5); }
    else if ((m = cut(/\s(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)(?=\s|[.,!?]|$)/i))) {
      hh = parseInt(m[1], 10) % 12; mm = parseInt(m[2] || "0", 10); ampm = /^p/i.test(m[3]) ? "pm" : "am";
      if (ampm === "pm") hh += 12;
    } else if ((m = cut(/\sat\s+(\d{1,2})(?::(\d{2}))?\b/i))) {
      hh = parseInt(m[1], 10); mm = parseInt(m[2] || "0", 10);
    }
    if (hh === null && day === null) return { due: null, rest: str };
    if (hh !== null && hh > 23) return { due: null, rest: str };
    if (hh === null) { hh = partHint || 9; mm = 0; }
    else if (!ampm && hh >= 1 && hh <= 11) {
      // "at 5" with no am/pm: evening words mean pm; otherwise pick the next 5 o'clock coming up.
      if (partHint && partHint >= 15) hh += 12;
      else if (partHint === 9) { /* morning: keep am */ }
      else if (day) { if (hh < 7) hh += 12; }
      else {
        const am = new Date(today.getTime()); am.setHours(hh, mm, 0, 0);
        if (am.getTime() <= now.getTime()) hh += 12;
      }
    }
    const base = day || today;
    const when = new Date(base.getFullYear(), base.getMonth(), base.getDate(), hh, mm, 0, 0);
    if (!day && when.getTime() <= now.getTime()) when.setDate(when.getDate() + 1);
    return { due: when.getTime(), rest: s };
  }
  function whenStr(ts) {
    const d = new Date(ts), now = new Date();
    const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    const days = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    if (days === 0) return time;
    if (days === 1) return "tomorrow " + time;
    if (days > 1 && days < 7) return d.toLocaleDateString([], { weekday: "short" }) + " " + time;
    return d.toLocaleDateString([], { month: "short", day: "numeric" }) + " " + time;
  }
  function whenSentence(ts) {
    // "after 5:00 PM", "tomorrow after 9:00 AM", "Monday after 5:00 PM"
    const d = new Date(ts), now = new Date();
    const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    const days = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    if (days === 0) return "after " + time;
    if (days === 1) return "tomorrow after " + time;
    if (days > 1 && days < 7) return d.toLocaleDateString([], { weekday: "long" }) + " after " + time;
    return d.toLocaleDateString([], { month: "short", day: "numeric" }) + " after " + time;
  }
  function checkReminders() {
    if (els.news && !els.news.hidden) return;
    if (letters && (letters.busy() || letters.pending())) return; // a note goes first; the reminder waits its turn
    if (document.body.getAttribute("data-tab") !== "home" || document.visibilityState === "hidden") return;
    if (countdownNudge()) return;
    const list = loadList(), now = Date.now();
    const due = list.filter(function (i) { return !i.done && i.due && i.due <= now && !i.reminded; });
    if (!due.length) return;
    due.forEach(function (i) { i.reminded = true; });
    saveList(list);
    const msg = "⏰ Don't forget: " + due[0].text + (due.length > 1 ? " (+" + (due.length - 1) + " more on your list)" : "");
    holdUntil = now + 15000;
    if (play.skin === "blue") { pushHistory("bot", msg); showSpeech(msg, false, 15000); }
    else add("bot", msg);
    try { navigator.vibrate && navigator.vibrate([20, 60, 20]); } catch (e) {}
  }
  function renderList() {
    if (!els.listItems) return;
    const list = loadList(), now = Date.now();
    const sorted = list.slice().sort(function (a, b) {
      return (a.done - b.done) || ((a.due || 9e15) - (b.due || 9e15)) || (a.t - b.t);
    });
    els.listItems.innerHTML = "";
    sorted.forEach(function (i) {
      const row = document.createElement("div");
      row.className = "li" + (i.done ? " done" : "");
      row.setAttribute("data-id", i.id);
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "li-check";
      btn.setAttribute("aria-label", i.done ? "Not done" : "Done");
      btn.innerHTML = "<i>" + (i.done ? "✓" : "") + "</i>";
      const tx = document.createElement("span");
      tx.className = "li-text"; tx.textContent = i.text;
      row.appendChild(btn); row.appendChild(tx);
      if (i.due) {
        const w = document.createElement("span");
        w.className = "li-when" + (i.due <= now ? " due" : "");
        w.textContent = "⏰ " + whenStr(i.due);
        row.appendChild(w);
      }
      els.listItems.appendChild(row);
    });
    els.listEmpty.hidden = list.length > 0;
    els.listClear.hidden = !list.some(function (i) { return i.done; });
  }
  function renderMenuCount() {
    if (!els.drListN) return;
    const n = loadList().filter(function (i) { return !i.done; }).length;
    els.drListN.textContent = String(n);
    els.drListN.hidden = n === 0;
  }
  function registerWorker() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("./sw.js?v=" + BUILD).then(function (reg) {
      reg.update();
      document.addEventListener("visibilitychange", function () { if (!document.hidden) reg.update().catch(function () {}); });
    }).catch(function () {});
    // A new version swaps in only while the app is out of sight, and never over words still being typed or recorded.
    let had = !!navigator.serviceWorker.controller, waiting = false;
    function swap() {
      if (!waiting || !document.hidden || busy || els.box.value.trim() || listening || (letters && letters.busy())) return;
      if (sessionStorage.getItem("dumpling-reloaded-" + BUILD)) return;
      sessionStorage.setItem("dumpling-reloaded-" + BUILD, "1");
      location.reload();
    }
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!had) { had = true; return; } // the very first install is not an update
      waiting = true;
      swap();
    });
    document.addEventListener("visibilitychange", swap);
  }

  /* ============ countdowns (local only): "countdown to our trip on Dec 20" ============ */
  const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const BIG_DAYS = { "christmas": [11, 25], "xmas": [11, 25], "new year": [0, 1], "new years": [0, 1], "valentine": [1, 14], "valentines": [1, 14], "halloween": [9, 31] };
  function loadCounts() {
    try { const c = JSON.parse(localStorage.getItem(COUNT_KEY) || "[]"); return Array.isArray(c) ? c : []; } catch (e) { return []; }
  }
  function saveCounts(c) { try { localStorage.setItem(COUNT_KEY, JSON.stringify(c.slice(-COUNT_MAX))); } catch (e) {} }
  function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function nextDate(month, day, year) {
    const today = dayStart(new Date());
    let d = new Date(year || today.getFullYear(), month, day);
    if (d.getMonth() !== month) return null;
    if (!year && d < today) d = new Date(today.getFullYear() + 1, month, day);
    return d;
  }
  function parseDay(str) {
    const s = str.toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, "$1").trim();
    let m = s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:,?\s+(\d{4}))?\b/);
    if (m) return nextDate(MONTHS.indexOf(m[1].slice(0, 3)), +m[2], m[3] ? +m[3] : 0);
    m = s.match(/\b(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(?:\s+(\d{4}))?\b/);
    if (m) return nextDate(MONTHS.indexOf(m[2]), +m[1], m[3] ? +m[3] : 0);
    m = s.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
    if (m) return nextDate(+m[1] - 1, +m[2], m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : 0);
    const w = parseWhen(str);
    return w.due ? dayStart(new Date(w.due)) : null;
  }
  function cleanName(n) {
    return n.replace(/^(?:the|my|our)\s+/i, function (x) { return /our/i.test(x) ? "our " : ""; })
      .replace(/[?!.]+$/, "").trim();
  }
  function daysTo(ts) { return Math.round((dayStart(new Date(ts)) - dayStart(new Date())) / 864e5); }
  function daysLine(name, days) {
    if (days === 0) return "Today's the day: " + name + "! 🎉";
    if (days === 1) return "Tomorrow! " + name + " is so close 💕";
    if (days < 0) return name + " was " + (-days) + (days === -1 ? " day" : " days") + " ago.";
    return days + " days until " + name + " ⏳";
  }
  function findCount(name) {
    const n = name.toLowerCase();
    return loadCounts().find(function (c) {
      const k = c.name.toLowerCase().replace(/^our\s+/, "");
      return n.indexOf(k) >= 0 || k.indexOf(n.replace(/^our\s+/, "")) >= 0;
    });
  }
  function countdownReply(t) {
    // Set: "countdown to our trip on Dec 20", "count down to mom's birthday 3/14"
    let m = t.match(/^(?:please\s+)?(?:start\s+|set\s+|make\s+|add\s+)?(?:a\s+)?count\s*down\s+(?:to|for|until|till)\s+(.+?)\s+(?:on|is on|is|=|:)?\s*((?:\w+\.?\s+\d{1,2}(?:st|nd|rd|th)?|\d{1,2}(?:st|nd|rd|th)?\s+\w+|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|tomorrow|(?:next\s+)?\w+day)(?:,?\s+\d{4})?)[.!]*$/i);
    if (m) {
      const name = cleanName(m[1]), day = parseDay(m[2]);
      if (!day) return "Hmm, what day? Try “countdown to " + name + " on Dec 20”.";
      const list = loadCounts().filter(function (c) { return c.name.toLowerCase() !== name.toLowerCase(); });
      list.push({ name: name, date: day.getTime(), nudged: "" });
      saveCounts(list);
      const d = daysTo(day.getTime());
      return "Counting down! " + (d === 0 ? "It's today! 🎉" : d === 1 ? "Just 1 day to " + name + "." : d + " days to " + name + " ⏳");
    }
    if (/^(?:please\s+)?(?:start\s+|set\s+|make\s+)?(?:a\s+)?count\s*down\b/i.test(t) && !/\b(my|our|all|the)?\s*count\s*downs\b/i.test(t)) {
      return "To what, and when? Like “countdown to our trip on Dec 20”.";
    }
    // Delete: "delete the trip countdown", "stop counting down to the trip"
    m = t.match(/^(?:please\s+)?(?:delete|remove|forget|stop|cancel|clear)\s+(?:the\s+|my\s+|our\s+)?(?:counting\s+down\s+(?:to|for)\s+)?(.+?)(?:\s+count\s*down)?[.!]*$/i);
    if (m && /count\s*down|counting\s+down/i.test(t)) {
      const c = findCount(cleanName(m[1]));
      if (!c) return "I don't have that countdown.";
      saveCounts(loadCounts().filter(function (x) { return x !== c && x.name !== c.name; }));
      return "Okay, no more countdown to " + c.name + ".";
    }
    // List: "my countdowns"
    if (/\b(my|our|all|the|any)\s+count\s*downs\b|^count\s*downs[?!.]*$/i.test(t)) {
      const up = loadCounts().filter(function (c) { return daysTo(c.date) >= 0; })
        .sort(function (a, b) { return a.date - b.date; });
      if (!up.length) return "No countdowns yet. Say “countdown to our trip on Dec 20”.";
      return up.slice(0, 4).map(function (c) { const d = daysTo(c.date); return c.name + ": " + (d === 0 ? "today! 🎉" : d + (d === 1 ? " day" : " days")); }).join(" · ");
    }
    // Ask: "how many days until our trip", "how long till christmas", "days until mom's birthday"
    m = t.match(/(?:how\s+many\s+(?:more\s+)?(?:days|sleeps)|how\s+long|days)\s+(?:until|till|til|to|before)\s+(.+?)[?!.]*$/i);
    if (m) {
      const name = cleanName(m[1]);
      const c = findCount(name);
      if (c) return daysLine(c.name, daysTo(c.date));
      const key = name.toLowerCase().replace(/[’']s?\b/g, "s").replace(/\s+day$/, "").trim();
      const big = BIG_DAYS[key] || BIG_DAYS[key.replace(/s$/, "")];
      if (big) return daysLine(name, daysTo(nextDate(big[0], big[1], 0).getTime()));
      return "I don't know when " + name + " is yet. Say “countdown to " + name + " on Dec 20”.";
    }
    return null;
  }
  function countdownNudge() {
    // Once a day, on the day before and the day of: Dumpling cheers.
    const list = loadCounts(), today = todayStr();
    const c = list.find(function (x) { const d = daysTo(x.date); return (d === 0 || d === 1) && x.nudged !== today; });
    if (!c) return false;
    c.nudged = today; saveCounts(list);
    const msg = daysLine(c.name, daysTo(c.date));
    holdUntil = Date.now() + 12000;
    if (play.skin === "blue") { pushHistory("bot", msg); showSpeech(msg, false, 12000); }
    else add("bot", msg);
    return true;
  }
})();
