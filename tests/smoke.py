"""Dumpling smoke test. Runs before every merge (GitHub Actions) and locally:
   python3 -m http.server 8765 &   then   python3 tests/smoke.py
Fails if the app crashes on any kind of first open, or if a core command stops answering.
Needs: pip install playwright && python -m playwright install chromium"""
import asyncio, datetime, json, os, re, shutil, subprocess, sys, tempfile, urllib.request
from playwright.async_api import async_playwright

URL = os.environ.get("DUMPLING_URL", "http://localhost:8765/index.html")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = []

def check(ok, what):
    print(("PASS " if ok else "FAIL ") + what)
    if not ok: fails.append(what)

def static_checks():
    app = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
    sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
    idx = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    css = open(os.path.join(ROOT, "styles.css"), encoding="utf-8").read()
    build = re.search(r"const BUILD = (\d+);", app).group(1)
    check(f"dumpling-v{build}" in sw, f"service worker cache matches BUILD {build}")
    vs = set(re.findall(r"\?v=(\d+)", idx))
    check(vs == {build}, f"index.html ?v= all equal BUILD ({sorted(vs)})")
    check(set(re.findall(r"\?v=(\d+)", css)) <= {build}, "styles.css ?v= all equal BUILD")
    check('"kit.js?v=" + V' in sw and "stats: false" in app, "the studio kit is saved for offline and sends nothing")
    check("backdrop-filter" not in css, "no blur (backdrop-filter) in styles.css")

async def phone(p, init, steps, label):
    b = await p.chromium.launch()
    c = await b.new_context(**p.devices["iPhone 13"])
    await c.add_init_script(init)
    pg = await c.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(URL)
    await pg.wait_for_timeout(1500)
    # A phone nobody has used gets the add-to-your-phone screen, once. A phone with anything saved never does.
    add = await pg.evaluate("!!document.querySelector('.kit-add[open]')")
    check(add == (label == "brand new phone"), f"[{label}] add-to-phone screen: {add}")
    if add: await pg.click(".kit-add > button:last-of-type")
    # Clear any card (what's-new or daily note) the way she would.
    for _ in range(4):
        if await pg.evaluate("!document.getElementById('news').hidden"):
            await pg.click("#news-go"); await pg.wait_for_timeout(250)
    # Home is for notes; chat opens from the menu.
    check(await pg.evaluate("document.body.classList.contains('letters') && document.getElementById('write').getBoundingClientRect().height > 40"), f"[{label}] home shows the write button")
    await pg.click("#menu-btn"); await pg.click("[data-go=talk]"); await pg.wait_for_timeout(300)
    for say, expect in steps:
        await pg.fill("#box", say); await pg.press("#box", "Enter"); await pg.wait_for_timeout(1400)
        got = await pg.evaluate("[...document.querySelectorAll('#log .bot')].pop()?.textContent || document.getElementById('speech')?.textContent || ''")
        check(re.search(expect, got or "", re.I) is not None, f"[{label}] '{say}' -> {got[:60]!r}")
    check(not errs, f"[{label}] no page errors {errs[:2]}")
    await b.close()

async def season(p, when, on):
    """Christmas theme: on Dec 1 - Jan 6, gone after, and it never touches what's saved on the phone."""
    saved = {"dumpling-seen-v1": "999", "dumpling-note-day": when[:10],
             "dumpling-play-v1": json.dumps({"moon": "teal", "sky": "", "night": True, "skin": "pink", "homePink36": True, "homeDusk52": True}, separators=(",", ":")),
             "dumpling-chat-v1": json.dumps([{"who": "me", "text": "hi", "t": 1}], separators=(",", ":")),
             "dumpling-list-v1": json.dumps([{"id": "a", "text": "milk", "done": False, "t": 1}], separators=(",", ":"))}
    b = await p.chromium.launch()
    c = await b.new_context(**p.devices["iPhone 13"])
    pg = await c.new_page()
    await pg.clock.set_fixed_time(when)
    await pg.add_init_script("window.S=" + json.dumps(saved) + ";for(const k in S)localStorage.setItem(k,S[k])")
    await pg.goto(URL); await pg.wait_for_timeout(1500)
    got = await pg.evaluate("[document.body.classList.contains('xmas'), document.querySelector('#buddy img').src.includes('dumpling-xmas'), !document.getElementById('xmas-art').hidden, !document.getElementById('xmas').hidden]")
    check(got == [on] * 4, f"[christmas {when[:10]}] theme {'on' if on else 'off'} {got}")
    after = await pg.evaluate("Object.keys(S).map(k=>[k,localStorage.getItem(k)])")
    check(dict(after) == saved, f"[christmas {when[:10]}] chats, list and settings unchanged")
    await b.close()

async def maker(p):
    """Maker mode at the bottom of Settings is dev mode: hidden until five taps on the version line, and nothing else saved changes."""
    b = await p.chromium.launch(); c = await b.new_context(**p.devices["iPhone 13"]); pg = await c.new_page(); out = []
    pg.on("request", lambda r: out.append(r.url) if not r.url.startswith(URL.rsplit("/", 1)[0]) else None)
    await pg.goto(URL); await pg.evaluate("localStorage.setItem('dumpling-seen-v1','999');localStorage.setItem('dumpling-list-v1','[{\"id\":\"a\",\"text\":\"milk\",\"done\":false,\"t\":1}]')")
    await pg.reload(); await pg.wait_for_timeout(1000)
    if await pg.evaluate("!document.getElementById('news').hidden"): await pg.click("#news-go")
    row = "#kit-rows [data-kit=maker]"
    state = "[document.querySelector('%s').hidden, localStorage.getItem('dumpling-role'), document.body.classList.contains('dev')]" % row
    check(await pg.evaluate(state) == [True, None, False], "maker mode hidden and off on a user phone")
    await pg.evaluate("for (let i = 0; i < 5; i++) document.querySelector('#kit-rows .kit-ver').click()")
    await pg.evaluate(f"document.querySelector('{row}').click()")
    check(await pg.evaluate(state) == [False, "dev", True], "five taps, then the switch: dev mode on")
    await pg.evaluate(f"document.querySelector('{row}').click()")
    check(await pg.evaluate(state) == [False, None, False], "the switch again: dev mode off")
    await pg.evaluate("for (let i = 0; i < 7; i++) document.querySelector('#title h1').click()")
    check(await pg.evaluate(state + ".concat(document.querySelector('%s').getAttribute('aria-checked'))" % row) == [False, "dev", True, "true"], "seven taps on the title still work, and the switch agrees")
    check(await pg.evaluate("JSON.parse(localStorage.getItem('dumpling-list-v1'))[0].text") == "milk", "her list is untouched")
    check(not out, f"nothing sent anywhere {out[:2]}")
    await b.close()

async def notes(p):
    """Two phones and the real server (no AI needed): a note goes out sealed, is opened, hearted, and nothing older changes."""
    data = tempfile.mkdtemp(); shutil.copytree(os.path.join(ROOT, "server"), data, dirs_exist_ok=True, ignore=shutil.ignore_patterns("data", ".env"))
    srv = subprocess.Popen(["node", os.path.join(data, "server.mjs")], stdout=subprocess.DEVNULL, env={**os.environ, "PORT": "8799", "KEY_USER": "ku", "KEY_DEV": "kd", "NAME_USER": "Her", "NAME_DEV": "Him", "ALLOW_ORIGINS": URL.split("/index")[0]})
    for _ in range(100):  # a busy machine can take a while to start it
        try: urllib.request.urlopen("http://127.0.0.1:8799/health", timeout=1).read(); break
        except OSError: await asyncio.sleep(0.2)
    b = await p.chromium.launch(); errs = []
    old = {"dumpling-seen-v1": "999", "dumpling-note-day": datetime.date.today().isoformat(), "dumpling-list-v1": '[{"id":"a","text":"milk","done":false,"t":1}]',
           "dumpling-chat-v1": json.dumps([{"who": "bot", "text": "💌 Him says: soup is ready", "t": 5}, {"who": "me", "text": "tell him thank you", "t": 6}, {"who": "bot", "text": "Sent to Him 💌", "t": 7}])}
    async def open_phone(who):
        c = await b.new_context(**p.devices["iPhone 13"]); pg = await c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        st = {**old, "dumpling-brain-v1": json.dumps({"u": "http://127.0.0.1:8799", "k": "k" + who[0], "p": who})}
        await pg.add_init_script("if(!localStorage.length){const S=" + json.dumps(st) + ";for(const k in S)localStorage.setItem(k,S[k])}")
        await pg.goto(URL); await pg.wait_for_timeout(3200); return pg
    try:
        him, her = await open_phone("dev"), await open_phone("user")
        count = "document.querySelectorAll('#notes-wall .mini').length"
        await her.click("#jar"); check(await her.evaluate(count) == 2, "[notes] notes already in the chat fill the jar")
        await him.click("#write"); await him.fill("#wr-text", "hi you"); await him.click("[data-paper=mint]"); await him.click("#wr-send")
        await him.click("#write"); await him.fill("#wr-text", "for later"); await him.click("[data-when=tomorrow]"); await him.click("#wr-send"); await him.wait_for_timeout(600)
        await her.reload(); await her.wait_for_timeout(3200)
        check(await her.evaluate("document.body.classList.contains('has-note') && document.getElementById('post-n').hidden"), "[notes] exactly one note waits; tomorrow's is held back")
        await her.click("#post", force=True); await her.wait_for_timeout(1500)
        check(await her.inner_text("#rd-text") == "hi you" and "mint" in await her.get_attribute("#rd-paper", "class"), "[notes] opens with its words and paper")
        await her.click("#rd-heart"); await her.wait_for_timeout(500); await her.click("#rd-close")
        await him.reload(); await him.wait_for_timeout(3200)
        check("loved your note" in await him.inner_text("#thought"), "[notes] the heart comes back")
        await her.reload(); await her.wait_for_timeout(3200)
        check(not await her.evaluate("document.body.classList.contains('has-note')"), "[notes] an opened note does not come back")
        now = await her.evaluate("Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")
        check(all(now.get(k) == v for k, v in old.items()), "[notes] chat, list and settings unchanged")
        srv.kill()
        await him.click("#write"); await him.fill("#wr-text", "pc is off"); await him.click("#wr-send"); await him.wait_for_timeout(800)
        check(await him.evaluate("JSON.parse(localStorage.getItem('dumpling-letters-v1')).items.some(n=>n.text==='pc is off'&&!n.sent)"), "[notes] PC off: the note is kept to send later")
        check(not errs, f"[notes] no page errors {errs[:2]}")
    finally:
        srv.kill(); await b.close(); shutil.rmtree(data, ignore_errors=True)

async def garden(p, when, skin, want, moved=False):
    """Which garden and which season a phone wears. New Year's is for the lantern garden; the others keep Christmas."""
    b = await p.chromium.launch(); c = await b.new_context(**p.devices["iPhone 13"], service_workers="block"); pg = await c.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.clock.set_fixed_time(when)
    st = {"skin": skin, "homePink36": True, **({} if moved else {"homeDusk52": True})}
    await pg.add_init_script("localStorage.setItem('dumpling-seen-v1','999');localStorage.setItem('dumpling-play-v1',%s)" % json.dumps(json.dumps(st)))
    await pg.goto(URL); await pg.wait_for_timeout(1500)
    got = await pg.evaluate("[document.getElementById('garden-art').src.split('/').pop().split('.')[0], document.getElementById('xmas-art').hidden ? '' : document.getElementById('xmas-art').src.split('/').pop().split('.')[0], (document.querySelector('.ny') || {}).innerText || '']")
    check([got[0], got[1]] == want[:2] and re.search(want[2], got[2].replace("\n", " ")) is not None, f"[garden {when[:10]} {skin}{' before v52' if moved else ''}] {got}")
    check(not errs, f"[garden {when[:10]}] no page errors {errs[:2]}")
    await b.close()

async def keep(p):
    """Save a copy, then put it back on an empty phone. A phone with its own notes refuses."""
    b = await p.chromium.launch(); saved = {"dumpling-seen-v1": "999", "dumpling-list-v1": '[{"id":"a","text":"milk","done":false,"t":1}]', "dumpling-chat-v1": '[{"who":"me","text":"hi","t":1}]'}
    async def fresh(st):
        c = await b.new_context(**p.devices["iPhone 13"]); pg = await c.new_page()
        await pg.add_init_script("if(!localStorage.length){const S=" + json.dumps(st) + ";for(const k in S)localStorage.setItem(k,S[k])}")
        await pg.goto(URL); await pg.wait_for_timeout(900)
        if await pg.evaluate("!document.getElementById('news').hidden"): await pg.click("#news-go")
        await pg.click("#menu-btn"); await pg.click("[data-go=settings]"); return pg
    one = await fresh(saved)
    check(await one.evaluate("!document.getElementById('ideas') && !/feedback/i.test(document.getElementById('settings-screen').innerText)"), "no feedback box in Settings")
    await one.evaluate("navigator.canShare = undefined")
    async with one.expect_download() as d: await one.click("#keep-save")
    path = await (await d.value).path()
    two = await fresh({"dumpling-seen-v1": "999"}); await two.set_input_files("#keep-file", path); await two.wait_for_timeout(1200)
    check(await two.evaluate("[localStorage.getItem('dumpling-list-v1'),localStorage.getItem('dumpling-chat-v1')]") == [saved["dumpling-list-v1"], saved["dumpling-chat-v1"]], "a saved copy goes back onto an empty phone")
    mine = {**saved, "dumpling-chat-v1": '[{"who":"me","text":"newer","t":2}]'}
    three = await fresh(mine); await three.set_input_files("#keep-file", path); await three.wait_for_timeout(600)
    check("newer" in await three.evaluate("localStorage.getItem('dumpling-chat-v1')"), "a phone with its own notes is left alone")
    await b.close()

async def renamed(p):
    """A phone linked under the PC's old name asks for the new one."""
    b = await p.chromium.launch(); c = await b.new_context(**p.devices["iPhone 13"], service_workers="block"); pg = await c.new_page(); asked = []
    async def pc(r): asked.append(r.request.url.split("/")[2].split(".")[0]); await r.abort()
    await pg.route("**/*.ts.net/**", pc)
    await pg.add_init_script("localStorage.setItem('dumpling-seen-v1','999');localStorage.setItem('dumpling-brain-v1',JSON.stringify({u:'https://braedons-pc.tail00830a.ts.net',k:'x',p:'user'}))")
    await pg.goto(URL); await pg.wait_for_timeout(3200)
    check(set(asked) == {"bscobambam-pc"}, f"a phone linked under the PC's old name uses the new one {set(asked)}")
    await b.close()

async def main():
    static_checks()
    today = "new Date().toISOString().slice(0,10)"
    async with async_playwright() as p:
        await phone(p, "", [("hi", r".")], "brand new phone")
        await phone(p, "localStorage.setItem('dumpling-seen-v1','999')", [("add milk, eggs and bread to my list", r"milk.*eggs.*bread")], "note due today")
        await phone(p, "localStorage.setItem('dumpling-seen-v1','30')", [("what's on my list", r".")], "old version phone")
        await phone(p, "localStorage.setItem('dumpling-seen-v1','999');localStorage.setItem('dumpling-play-v1',JSON.stringify({skin:'blue',homePink36:true,homeDusk52:true}))",
                    [("pink garden", r"pink")], "night garden phone")
        await phone(p, f"localStorage.setItem('dumpling-seen-v1','999');localStorage.setItem('dumpling-note-day',{today})", [
            ("how many days until christmas", r"days|today|tomorrow"),
            ("countdown to date night on friday", r"counting down|today"),
            ("make the moon green", r"green"),
            ("add oat milk to my list", r"oat milk"),
            ("what's on my list", r"oat milk"),
            ("remember my locker is 42", r"got it|saved|kept"),
            ("tell her hi", r"once braedon links|sent"),
            ("help", r"moon"),
            ("turn on notifications", r"brain linked first"),
        ], "core commands")
        await phone(p, "localStorage.setItem('dumpling-seen-v1','999');localStorage.setItem('dumpling-brain-v1',JSON.stringify({u:'http://127.0.0.1:9',k:'x',p:'user'}))",
                    [("how are you", r".")], "linked but PC off (falls back)")
        for when, on in [("2026-11-30T12:00:00", False), ("2026-12-01T12:00:00", True), ("2027-01-06T12:00:00", True), ("2027-01-07T12:00:00", False), ("2027-12-15T12:00:00", True)]:
            await season(p, when, on)
        for role in ("user", "dev"):
            b = await p.chromium.launch(); c = await b.new_context(**p.devices["iPhone 13"])
            await c.add_init_script(f"localStorage.setItem('dumpling-seen-v1','999');localStorage.setItem('dumpling-role','{role}')")
            pg = await c.new_page(); asked = []
            pg.on("request", lambda r: asked.append(r.url))
            await pg.goto(URL); await pg.wait_for_timeout(1000)
            on = await pg.evaluate("!!document.querySelector('studio-notes')")
            check(on == (role == "dev") and any("notes.js" in u for u in asked) == on, f"notes button on a {role} phone: {on}")
            await b.close()
        await asyncio.gather(maker(p), notes(p), renamed(p), keep(p))
        await asyncio.gather(
            garden(p, "2026-12-31T20:00:00", "dusk", ["dusk", "dusk-newyear", r"2027 4 hours to go"]),
            garden(p, "2027-01-01T00:00:00", "pink", ["dusk", "dusk-newyear", r"2027 Happy New Year"], moved=True),
            garden(p, "2027-01-07T12:00:00", "dusk", ["dusk", "", r"^$"]),
            garden(p, "2027-12-10T12:00:00", "dusk", ["dusk", "dusk-xmas", r"^$"]),
            garden(p, "2026-12-31T20:00:00", "pink", ["garden", "garden-xmas", r"^$"]),
            garden(p, "2026-12-31T20:00:00", "blue", ["skin-blue", "night-xmas", r"^$"]))
    print(f"\n{'ALL GOOD' if not fails else str(len(fails)) + ' FAILED'}")
    sys.exit(1 if fails else 0)

asyncio.run(main())
