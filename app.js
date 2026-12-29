import { NAMES, CITIES, cityPlace, guessPlace, gpsPlace, dayOf, weekday, sayDay, nowAt, clock, calendar } from "./times.js";
import { REST, ALL, count, total, week, streak, streakOf, gangDay, gangStreak, STAGES, treeOf } from "./score.js";
import { COLORS, lantern, face, flame, tree, sky, skyFor, icon, check } from "./art.js";

const root = document.getElementById("app"), toastBox = document.getElementById("toast");
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const memo = { get: (k, or = null) => { try { return JSON.parse(localStorage.getItem("pg-" + k)) ?? or; } catch { return or; } }, set: (k, v) => { try { localStorage.setItem("pg-" + k, JSON.stringify(v)); } catch { /* private mode */ } } };
const query = new URLSearchParams(location.search), invited = (/join=([A-Z2-9]{8})/i.exec(location.hash)?.[1] ?? "").toUpperCase();
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1, installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let state = { status: "loading" }, tab = "today", form = "start", busy = false, wrong = "", over = null, grew = false, later = 0, wish = query.get("do"), install = null, shown = "", toastEnd;
const sender = window.PRAYGANG_SENDER || "";
let place = memo.get("place") ?? guessPlace(), asr = memo.get("asr", 1), share = memo.get("share", true), store;

const toast = text => { toastBox.textContent = text; toastBox.classList.add("on"); clearTimeout(toastEnd); toastEnd = setTimeout(() => toastBox.classList.remove("on"), 4200); };
const here = () => nowAt(Date.now(), place, asr);
const mine = () => state.members?.find(m => m.uid === state.me.uid);
const others = () => state.members.filter(m => m.uid !== state.me.uid);
const colorOf = m => state.members.indexOf(m);
const theirs = m => (m.uid === state.me.uid ? here() : m.place ? nowAt(Date.now(), m.place, m.place.asr) : here());   // the prayer it is where that person is
const maskOf = m => m.log?.[theirs(m).day] ?? 0;
const has = (m, i) => (maskOf(m) >> i & 1) === 1;
const going = m => { const t = theirs(m); return m.going?.d === t.day && m.going.i === t.cur && !has(m, t.cur); };
const everyone = () => { const all = state.members; return all.every(m => (maskOf(m) & ALL) === ALL || maskOf(m) & REST) && all.some(m => (maskOf(m) & ALL) === ALL); };

// SCREENS
const welcome = () => {
  if (form === "code") return `<div class="page top"><h1>Keep this safe</h1><p class="soft">Your username is permanent. If you lose or change your phone, this recovery code is the only way back in.</p><div class="card"><span class="soft small">Username</span><b>${esc(memo.get("name"))}</b><span class="soft small">Recovery code</span><span class="code">${esc(memo.get("code"))}</span><button class="mini" data-act="copy" data-text="PrayGang: ${esc(memo.get("name"))} / ${esc(memo.get("code"))}">Copy both</button></div><button class="big" data-act="saved">I've saved it</button></div>`;
  const top = `<div class="scene" style="height:330px">${sky("fajr", 330)}<div class="mid-top" style="top:calc(24px + env(safe-area-inset-top))"><h1>${invited ? "Someone saved you a lantern" : "PrayGang"}</h1></div><div style="left:50%;bottom:22px;transform:translateX(-50%);display:flex;gap:14px">${lantern(0, "happy", { w: 116 })}${lantern(null, "sleep", { w: 116, fire: "", delay: 1 })}</div></div>`;
  if (iphone && !installed && !store.demo && form === "start") return top + `<div class="page"><h2>First, add it to your Home Screen</h2><p>Tap the <b>Share</b> button in Safari, then <b>Add to Home Screen</b>. Open PrayGang from there and join.</p>${invited ? `<div class="card"><span class="soft small">You'll need this invite code</span><span class="code">${invited}</span><button class="mini" data-act="copy" data-text="${invited}">Copy the code</button></div>` : ""}<button class="link" data-act="form" data-to="name">Use it in Safari instead</button></div>`;
  const err = `<p class="error" role="alert">${esc(wrong)}</p>`, go = t => `<button class="big" ${busy ? "disabled" : ""}>${busy ? "One moment…" : t}</button>`;
  if (form === "recover") return top + `<form class="page" data-form="recover"><h2>Welcome back</h2><label class="field">Username<input name="user" autocapitalize="none" autocomplete="off" required></label><label class="field">Recovery code<input name="code" autocapitalize="characters" autocomplete="off" required></label>${err}${go("Light my lantern again")}<button type="button" class="link" data-act="form" data-to="start">Back</button></form>`;
  return top + `<form class="page" data-form="name">${store.demo ? '<p class="demo">Practice mode: not connected yet, so this gang is made up and stays on this phone.</p>' : ""}<label class="field">Pick a username<input name="user" placeholder="For example, gaz_7" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="16" required><span class="gold">This is permanent. You can't change it later.</span></label>${err}${go("Next")}<button type="button" class="link" data-act="form" data-to="recover">I have a recovery code</button></form>`;
};
const pickGang = () => `<div class="page top"><h1>Find your gang</h1><p class="soft">Everyone in it sees each other's ticks, streaks and which prayer it is where they are. The app shows them to nobody else.</p>${store.demo ? '<p class="demo">Practice mode: any code joins a made-up gang.</p>' : ""}
<form class="card" data-form="join"><label class="field">Invite code<input name="code" value="${invited}" placeholder="8 letters and numbers" autocapitalize="characters" autocomplete="off" maxlength="9" required></label><button class="big" ${busy ? "disabled" : ""}>Join</button></form>
<form class="card" data-form="create"><label class="field">Or start a new gang<input name="gang" placeholder="Gang name" maxlength="24" autocomplete="off" required></label><button class="sec" ${busy ? "disabled" : ""}>Start it</button></form><p class="error" role="alert">${esc(wrong)}</p></div>`;

const today = () => {
  const t = here(), me = mine(), mask = maskOf(me), done = has(me, t.cur), rest = (mask & REST) > 0, isNow = !done && !t.over, all = (mask & ALL) === ALL, tr = treeOf(total(me.log));
  const nx = t.cur === 4 ? [NAMES[0], t.tomorrow] : [NAMES[t.cur + 1], t.times[t.cur + 1]], friends = others(), fire = gangStreak(state.members, t.day), off = friends.filter(going);
  const near = friends.slice(0, 2).map((m, i) => { const all5 = (maskOf(m) & ALL) === ALL; return lantern(colorOf(m), has(m, theirs(m).cur) ? "happy" : "sleep", { w: 76, delay: i + 0.7, fire: all5 ? "blue" : "fire", says: m.name }); }).join("");
  return `<div class="scene" style="height:clamp(270px,39dvh,350px)">${sky(skyFor(t.cur), 330)}<div class="over"><div><p class="soft">${isNow ? "Now, until " + clock(t.until, place.zone) : "Next, at " + clock(nx[1], place.zone)}</p><h1>${isNow ? NAMES[t.cur] : nx[0]}</h1></div><div class="chip" aria-label="Gang streak: ${fire} days">${flame(26, fire ? "blue" : "off")}${fire} ${fire === 1 ? "day" : "days"}</div></div>
<div style="left:50%;bottom:14px;transform:translateX(-34%)">${tree(tr.stage, 172, "Your " + tr.name.toLowerCase(), grew ? "grow" : "")}</div><div style="left:3%;bottom:10px">${lantern(colorOf(me), all ? "joy" : done ? "happy" : "sleep", { w: 112, fire: all ? "blue" : "fire", says: "Your lantern" })}</div><div style="right:1%;bottom:4px;display:flex">${near}</div></div>
<div class="page">${store.demo ? '<p class="demo">Practice mode: these friends are made up.</p>' : ""}${off.length ? `<p class="teal">${esc(off.map(m => m.name).join(", "))} ${off.length > 1 ? "are" : "is"} going to pray now</p>` : ""}
<button data-act="tab" data-to="tree" style="text-align:left"><span class="line"><b>${tr.name}</b><span class="soft small">${tr.next ? count2(tr.left) + " to " + tr.next.toLowerCase() : "Fully grown"}</span></span><span class="bar" style="display:block;margin-top:5px"><i style="width:${Math.round(tr.share * 100)}%"></i></span></button>
${sender && friends.length && !pushOn() ? `<div class="card line" style="flex-direction:row"><span>Get a notification when a friend sends you a salam</span><button class="mini" data-act="push">Turn on</button></div>` : ""}<div class="rows">${NAMES.map((n, i) => { const wait = i > t.cur, on = has(me, i), ps = friends.filter(m => has(m, i)).map(m => m.name);
    return `<div class="row"><button class="tick" data-act="tick" data-i="${i}" aria-label="${n}" aria-pressed="${on}" ${wait ? "disabled" : ""}>${check(on, COLORS[colorOf(me) % 8][1], wait ? "#544C96" : "#FF9C84")}</button><div class="mid"><span class="${i === t.cur && isNow ? "gold" : ""}">${n}</span><small>${clock(t.times[i], place.zone).replace(/ [AP]M/, "")}</small></div><button class="dots" data-act="who" data-i="${i}" aria-label="${n}: ${ps.length} of ${friends.length} friends prayed">${friends.map(m => `<i class="dot" style="border-color:${COLORS[colorOf(m) % 8][1]};background:${has(m, i) ? COLORS[colorOf(m) % 8][1] : "none"}"></i>`).join("")}</button></div>`; }).join("")}</div>
<button class="big ${done ? "done" : ""}" data-act="tick" data-i="${t.cur}">${done ? NAMES[t.cur] + " prayed. Undo?" : "I prayed " + NAMES[t.cur]}</button>${rest ? '<p class="soft small" style="text-align:center">Resting today. Only you see this.</p>' : ""}
${friends.length ? `<button class="sec" data-act="salam" data-to="all">Send your gang a salam</button>` : `<button class="sec" data-act="invite">Invite your friends</button>`}</div>`;
};
const count2 = n => n + (n === 1 ? " prayer" : " prayers");

const treePage = () => {
  const me = mine(), n = total(me.log), tr = treeOf(n), t = here();
  return `<div class="scene" style="height:clamp(300px,44dvh,400px)">${sky(skyFor(t.cur), 380)}<div class="over"><div><h1>Your ${tr.name.toLowerCase()}</h1><p class="soft">Grown by ${count2(tr.got)}</p></div>${tr.grove ? `<div class="chip">Grove: ${tr.grove}</div>` : ""}</div><div style="left:50%;bottom:16px;transform:translateX(-50%)">${tree(tr.stage, 226, tr.name, grew ? "grow" : "")}</div><div style="left:4%;bottom:8px">${lantern(colorOf(me), "happy", { w: 88 })}</div></div>
<div class="page"><div class="line"><b>Every prayer grows it by 1</b><span class="soft small">${tr.next ? tr.left + " to go" : "Fully grown"}</span></div><div class="bar"><i style="width:${Math.round(tr.share * 100)}%"></i></div>
<div class="stages">${STAGES.map(([name, at], i) => `<div class="stage ${i === tr.stage ? "on" : ""}">${tree(i, 58)}${name}<span>${at || "Start"}</span></div>`).join("")}</div>
<h2>Your fires</h2><div class="card"><div class="fires">${NAMES.map((name, i) => { const s = streakOf(me.log, i, t.day); return `<div>${flame(30, s ? "fire" : "off")}<b>${s}</b>${name}</div>`; }).join("")}</div><p class="soft small">Days in a row for each prayer. All five together: ${streak(me.log, t.day)}.</p></div><p class="soft small">A missed prayer never shrinks your tree. It just waits for you.</p></div>`;
};

const gangPage = () => {
  const t = here(), list = state.members.map(m => ({ m, w: week(m.log, theirs(m).day, weekday), n: total(m.log) })).sort((a, b) => b.w - a.w || b.n - a.n || (a.m.name < b.m.name ? -1 : 1)), fire = gangStreak(state.members, t.day);
  const spot = [[50, 62, 112], [16, 14, 98], [85, 8, 88]], owner = state.gang?.owner === state.me.uid;
  return `<div class="scene" style="height:310px">${sky("night", 310)}<div class="over"><h1 style="font-size:36px;overflow-wrap:anywhere">${esc(state.gang?.name ?? "Your gang")}</h1><div class="chip">${flame(26, fire ? "blue" : "off")}${fire} ${fire === 1 ? "day" : "days"}</div></div>${list.slice(0, 3).map(({ m }, i) => `<div style="left:${spot[i][0]}%;bottom:${spot[i][1]}px;transform:translateX(-50%)">${lantern(colorOf(m), i ? "happy" : "joy", { w: spot[i][2], delay: i, says: `${m.name}, number ${i + 1}` })}</div>`).join("")}</div>
<div class="page"><div class="line small soft"><span>Prayers this week</span><span>Starts again Monday</span></div>${list.map(({ m, w, n }, i) => { const me = m.uid === state.me.uid, th = theirs(m), days = streak(m.log, th.day), done = has(m, th.cur);
    const now = me || !m.place ? "" : done ? NAMES[th.cur] + " prayed" : going(m) ? "Going to pray " + NAMES[th.cur] : th.over ? "Dhuhr at " + clock(th.times[1], m.place.zone) + " there" : `${NAMES[th.cur]} until ${clock(th.until, m.place.zone)} there`;
    return `<div class="person ${me ? "me" : ""}"><span class="n">${i + 1}</span>${face(colorOf(m))}<div class="who"><b>${esc(m.name)}</b><span>${flame(17, days ? "fire" : "off")}${days} ${days === 1 ? "day" : "days"}</span></div>${tree(treeOf(n).stage, 42)}<span class="w">${w}</span>${me ? "" : `<div class="foot"><span>${now}</span><span style="display:flex;gap:8px">${owner ? `<button class="link danger" data-act="remove" data-id="${esc(m.uid)}" data-name="${esc(m.name)}">Remove</button>` : ""}<button class="mini" data-act="salam" data-to="${esc(m.uid)}" aria-label="Send ${esc(m.name)} a salam">Salam</button></span></div>`}</div>`; }).join("")}
<div class="card"><span class="soft small">Invite code</span><span class="code">${esc(state.gang?.id ?? "")}</span><button class="big" data-act="invite">Invite someone</button></div></div>`;
};

const morePage = () => {
  const t = here(), rest = (maskOf(mine()) & REST) > 0, flip = (act, on, title, text) => `<button class="switch" role="switch" aria-checked="${on}" data-act="${act}"><span>${title}<br><span class="soft small">${text}</span></span><i></i></button>`;
  return `<div class="page top"><h1>More</h1><div class="card">${flip("rest", rest, "Rest day", "For travel, illness or periods. Your streak and the gang's fire carry on, and the app doesn't show the others.")}</div>
<h2>Prayer times</h2><div class="card"><div class="line"><span>${esc(place.name)}</span><button class="mini" data-act="gps">Use my location</button></div><label class="field">Or pick a city<select data-act="city"><option value="">Choose…</option>${Object.keys(CITIES).map(c => `<option ${c === place.name ? "selected" : ""}>${c}</option>`).join("")}</select></label><label class="field">Asr<select data-act="asr"><option value="1" ${asr === 1 ? "selected" : ""}>Shafi'i, Maliki, Hanbali</option><option value="2" ${asr === 2 ? "selected" : ""}>Hanafi (later)</option></select></label><p class="soft small">${NAMES.map((n, i) => n + " " + clock(t.times[i], place.zone)).join(", ")}. Your mosque may differ by a few minutes.</p>${flip("share", share, "Show the gang my prayer time", "Shares your rough city area, about 11 km, never the exact spot.")}</div>
<h2>Reminders</h2><div class="card">${sender ? `<button class="sec" data-act="push">${pushOn() ? "Salam notifications are on" : "Turn on salam notifications"}</button>` : ""}<button class="big" data-act="calendar">Add 30 days to my calendar</button><p class="soft small">Your phone's calendar alerts you at each prayer, even when PrayGang is closed. Add them again each month, or after you travel.</p><button class="sec" data-act="alerts">${"Notification" in window && Notification.permission === "granted" ? "Alerts are on while the app is open" : "Alert me while the app is open"}</button></div>
<h2>You</h2><div class="card"><span class="soft small">Username, permanent</span><b>${esc(state.me.username)}</b>${memo.get("code") ? `<span class="soft small">Recovery code</span><span class="code">${esc(memo.get("code"))}</span><button class="mini" data-act="copy" data-text="PrayGang: ${esc(state.me.username)} / ${esc(memo.get("code"))}">Copy both</button>` : ""}${install ? '<button class="sec" data-act="install">Install on this phone</button>' : ""}</div>
<div class="card"><button class="link" data-act="leave">Leave this gang</button><button class="link" data-act="signout">Sign out</button><button class="link danger" data-act="erase">Delete my account</button></div></div>`;
};

const overlay = () => {
  if (over === "pray") { const t = here(), off = others().filter(going);
    return `<div class="full" role="dialog" aria-modal="true" aria-label="Prayer time"><div><div class="scene">${sky(skyFor(t.cur), 560)}<div class="mid-top"><p>It's ${clock(Date.now(), place.zone)}</p><h1 style="font-size:48px">Time for ${NAMES[t.cur]}</h1></div><div style="left:50%;bottom:26px;transform:translateX(-50%)">${lantern(colorOf(mine()), "happy", { w: 220 })}</div></div><div class="page">${off.length ? `<p class="teal" style="text-align:center">${esc(off.map(m => m.name).join(", "))} ${off.length > 1 ? "are" : "is"} going to pray now</p>` : ""}<button class="big" data-act="yes">Yes, I'm going to pray</button><div class="pair"><button class="sec" data-act="later">In 10 minutes</button><button class="sec" data-act="dismiss">Dismiss</button></div></div></div></div>`; }
  const t = here(), all = state.members, fire = gangStreak(all, t.day), alone = all.length === 1;
  return `<div class="full" role="dialog" aria-modal="true" aria-label="Everyone finished"><div><div class="scene">${sky("night", 520)}<div class="over" style="top:calc(40px + env(safe-area-inset-top))"><div><h1 style="font-size:48px;max-width:250px">${alone ? "You did it" : "Everyone did it"}</h1><p class="soft">All five today</p></div></div><div style="left:${alone ? 66 : 50}%;bottom:40px;transform:translateX(-50%)">${tree(treeOf(total(mine().log)).stage, alone ? 200 : 230)}</div><div style="left:${alone ? 10 : 2}%;right:2%;bottom:6px;display:flex;justify-content:${alone ? "start" : "space-around"}">${all.slice(0, 4).map((m, i) => lantern(colorOf(m), "joy", { w: alone ? 120 : 88, fire: "blue", delay: i * 0.6, tilt: i % 2 ? 6 : -6, says: m.name })).join("")}</div></div><div class="page"><p style="text-align:center;font-size:32px;font-weight:800;color:#8FDBFF">${fire} ${fire === 1 ? "day" : "days"} ${alone ? "in a row" : "together"}</p><div class="days">${Array.from({ length: 7 }, (_, i) => t.day - 6 + i).map(d => `<div>${flame(30, gangDay(all, d) === 1 ? "blue" : "off")}${sayDay(d)}</div>`).join("")}</div>${alone ? "" : '<button class="big" data-act="salam" data-to="all">Send your gang a salam</button>'}<button class="sec" data-act="close">Alhamdulillah</button></div></div></div>`;
};

const paint = () => {
  let html;
  if (state.status === "loading") return;
  if (form === "code" || state.status === "out") html = welcome();
  else if (state.status === "stuck") html = `<div class="page top"><h1>Not connected yet</h1><p>${esc(state.why)}</p><button class="big" data-act="reload">Try again</button><button class="link" data-act="signout">Sign out</button></div>`;
  else if (state.status === "noname") html = `<div class="page top"><h1>Almost there</h1><p>Your account was made, but its set-up was cut off. Finish it to get your recovery code.</p><p class="error" role="alert">${esc(wrong)}</p><button class="big" data-act="finish" ${busy ? "disabled" : ""}>${busy ? "One moment…" : "Finish setting up"}</button><button class="link" data-act="signout">Sign out</button></div>`;
  else if (state.status === "nogang") html = pickGang();
  else html = { today, tree: treePage, gang: gangPage, more: morePage }[tab]() + `<nav aria-label="Main">${[["today", "Today"], ["tree", "Tree"], ["gang", "Gang"], ["more", "More"]].map(([k, n]) => `<button data-act="tab" data-to="${k}" ${k === tab ? 'aria-current="page"' : ""}>${icon(k)}${n}</button>`).join("")}</nav>` + (over ? overlay() : "");
  if (html === shown) return;
  const typing = root.contains(document.activeElement) && document.activeElement.matches("input,select"), keep = Object.fromEntries([...root.querySelectorAll("input")].map(i => [i.name, i.value])), focus = document.activeElement?.dataset?.act && { ...document.activeElement.dataset };
  if (typing && state.status === "in") return;   // do not pull a field away while it is in use
  root.innerHTML = shown = html;
  for (const i of root.querySelectorAll("input")) if (keep[i.name]) i.value = keep[i.name];
  if (focus) [...root.querySelectorAll(`[data-act="${focus.act}"]`)].find(b => b.dataset.i === focus.i && b.dataset.to === focus.to)?.focus({ preventScroll: true });
};

// WHAT HAPPENS
const setMask = (day, mask) => { store.setDay(day, mask); };
const tick = (i, only) => {
  const t = here(), mask = mine().log?.[t.day] ?? 0; if (i > t.cur || only && mask >> i & 1) return;
  grew = !(mask >> i & 1); const before = treeOf(total(mine().log)).stage; setMask(t.day, mask ^ 1 << i); setTimeout(() => { grew = false; }, 800);
  if (grew) { const now = treeOf(total(mine().log) + (store.demo ? 0 : 1)); if (now.stage > before) toast(`Your tree is now a ${now.name.toLowerCase()}!`); }
};
const goPray = () => { const t = here(); over = null; memo.set("seen", t.day * 10 + t.cur); store.setGoing(t.day, t.cur); toast("Your gang can see you're going to pray."); };
const run = async (work, after) => { busy = true; wrong = ""; paint(); try { await work(); after?.(); } catch (e) { wrong = e.message; if (state.status === "in") toast(e.message); } busy = false; paint(); };
const copy = async text => { try { await navigator.clipboard.writeText(text); toast("Copied."); } catch { toast("Couldn't copy. Press and hold the code instead."); } };
const invite = async () => { const link = location.origin + location.pathname + "#join=" + state.gang.id, text = `Join my PrayGang! Your invite code is ${state.gang.id}`; if (navigator.share) { try { await navigator.share({ title: "PrayGang", text, url: link }); } catch { /* closed */ } } else copy(text + " " + link); };
const setPlace = p => { place = p; memo.set("place", p); sendPlace(); paint(); };
const sendPlace = () => {   // only the rough area, and only if they share it
  if (state.status !== "in" || !mine()) return; const r = v => Math.round(v * 10) / 10, want = share ? { lat: r(place.lat), lng: r(place.lng), zone: place.zone, asr } : null, had = mine().place ?? null;
  const flat = p => p && [p.lat, p.lng, p.zone, p.asr].join(); if (flat(want) !== flat(had)) store.setPlace(want);
};
const locate = ask => { if (!navigator.geolocation) return ask && toast("This phone doesn't share its location. Pick a city instead."); navigator.geolocation.getCurrentPosition(p => { setPlace(gpsPlace(p.coords.latitude, p.coords.longitude)); if (ask) toast("Prayer times now follow your location."); }, () => ask && toast("Location is off for PrayGang. Pick a city instead."), { maximumAge: 600000, timeout: 15000 }); };
const canPush = "PushManager" in window && "Notification" in window && "serviceWorker" in navigator, pushOn = () => canPush && Notification.permission === "granted" && !!memo.get("pushed");
const turnOn = async () => {   // needs a tap. Asks the phone once, then saves where to reach it
  if (!canPush) return toast(iphone ? "Add PrayGang to your Home Screen first, then open it from there." : "This browser can't get notifications. Try Chrome.");
  if (await Notification.requestPermission() !== "granted") return toast("Notifications are blocked. Allow them for PrayGang in your phone's settings.");
  try {
    const { key } = await (await fetch(sender)).json(), reg = await navigator.serviceWorker.ready, raw = Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    let sub = await reg.pushManager.getSubscription(); if (sub && memo.get("pushKey") !== key) { await sub.unsubscribe(); sub = null; }
    sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw }); const j = sub.toJSON();
    await store.setPush({ e: j.endpoint, p: j.keys.p256dh, a: j.keys.auth }); memo.set("pushKey", key); memo.set("pushed", state.gang?.id ?? true); toast("Done. Salams will reach you here."); paint();
  } catch (e) { toast("Couldn't turn on notifications. " + e.message); }
};
const alertNow = async i => { try { const reg = await navigator.serviceWorker.ready; await reg.showNotification(`Time for ${NAMES[i]}`, { body: "Are you going to pray?", icon: "icon-192.png", badge: "icon-192.png", tag: "prayer", renotify: true, vibrate: [200, 100, 200], actions: [{ action: "yes", title: "Yes, I'm going" }, { action: "dismiss", title: "Dismiss" }] }); } catch { /* not allowed here */ } };
const acts = {
  tab: d => { tab = d.to; scrollTo(0, 0); }, form: d => { form = d.to; wrong = ""; }, saved: () => { form = "start"; },
  tick: d => tick(+d.i), who: d => { const ps = others().filter(m => has(m, +d.i)).map(m => m.name); toast(others().length ? `${NAMES[d.i]}: ${ps.length ? ps.join(", ") + " prayed" : "nobody else yet"}` : "Invite friends to see their ticks here."); },
  salam: async d => {
    const who = d.to === "all" ? "your gang" : state.members.find(m => m.uid === d.to)?.name; toast(`Salam sent to ${who}.`);
    const r = await store.salam(d.to); if (!sender) return;
    if (r.sent?.length) toast(`${r.sent.join(", ")} got a notification.`); else if (r.soon?.length) toast("You just sent one. Give it a minute."); else if (r.error) toast(`Salam sent to ${who}, but the notification couldn't go out.`); else toast(`${d.to === "all" ? "They" : who} will see it when they open PrayGang. Notifications aren't on for them yet.`);
  }, invite, copy: d => copy(d.text),
  yes: goPray, later: () => { over = null; later = Date.now() + 600000; toast("OK, I'll ask again in 10 minutes if PrayGang is open."); }, dismiss: () => { const t = here(); over = null; memo.set("seen", t.day * 10 + t.cur); }, close: () => { over = null; },
  rest: () => { const t = here(); setMask(t.day, (mine().log?.[t.day] ?? 0) ^ REST); }, gps: () => locate(true), share: () => { share = !share; memo.set("share", share); sendPlace(); },
  calendar: () => { const text = calendar(place, here().day, 30, asr, location.origin + location.pathname), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar" })); a.download = "praygang.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast("Open the file to add the alerts to your calendar."); },
  push: turnOn,
  alerts: async () => { if (!("Notification" in window)) return toast(iphone ? "Add PrayGang to your Home Screen first." : "This browser has no alerts."); toast(await Notification.requestPermission() === "granted" ? "You'll be alerted while PrayGang is open." : "Alerts are blocked in your phone's settings."); },
  install: async () => { install?.prompt(); install = null; },
  remove: d => confirm(`Remove ${d.name} from the gang?`) && run(() => store.remove(d.id)), leave: () => confirm("Leave this gang? Your tree and streaks stay with you.") && run(() => store.leave(), () => { tab = "today"; }),
  reload: () => location.reload(), finish: () => run(async () => { const r = await store.finish(); memo.set("name", r.username); memo.set("code", r.code); form = "code"; }),
  signout: () => confirm("Sign out? You need your recovery code to get back in.") && run(() => store.signOut(), () => { memo.set("code", null); form = "start"; }),
  erase: () => { if (!confirm("Delete your account, tree and streaks for good? This can't be undone.")) return; const code = memo.get("code") ?? prompt("Type your recovery code to confirm"); if (code) run(() => store.erase(code), () => { memo.set("code", null); form = "start"; tab = "today"; }); },
};
root.addEventListener("click", e => { const b = e.target.closest("button[data-act]"); if (b && !b.disabled) { acts[b.dataset.act]?.(b.dataset); paint(); } });
root.addEventListener("change", e => { const d = e.target.dataset.act; if (d === "city" && e.target.value) { e.target.blur(); setPlace(cityPlace(e.target.value)); } if (d === "asr") { asr = +e.target.value; memo.set("asr", asr); e.target.blur(); sendPlace(); paint(); } });
root.addEventListener("submit", e => {
  e.preventDefault(); if (busy) return; const f = new FormData(e.target), v = k => String(f.get(k) ?? "").trim(), kind = e.target.dataset.form, day = here().day;
  if (kind === "name") { const name = v("user").toLowerCase(); if (!/^[a-z0-9_]{3,16}$/.test(name)) { wrong = "Use 3 to 16 letters, numbers or _."; return paint(); } if (!confirm(`Use "${name}" forever? You can't change it later.`)) return; run(async () => { const code = await store.signUp(name); memo.set("name", name); memo.set("code", code); form = "code"; }); }
  if (kind === "recover") run(() => store.recover(v("user").toLowerCase(), v("code")), () => { memo.set("name", v("user").toLowerCase()); memo.set("code", v("code").toUpperCase()); });
  if (kind === "join") run(() => store.joinGang(v("code").toUpperCase().replace(/[^A-Z0-9]/g, ""), day)); if (kind === "create") run(() => store.createGang(v("gang"), day));
});

// EACH TIME SOMETHING CHANGES
let last = {};
const heard = next => {
  const was = state; state = next;
  if (state.status === "in" && mine()) {
    if (was.status !== "in") { sendPlace(); if (!mine().push) memo.set("pushed", null); if (invited) history.replaceState(null, "", location.pathname); }
    const seen = memo.get("salam", 0), fresh = others().filter(m => m.salam?.at > seen && m.salam.at > Date.now() - DAY1 && (m.salam.to === "all" || m.salam.to === state.me.uid));
    if (fresh.length) { const t = here(); memo.set("salam", Math.max(...fresh.map(m => m.salam.at))); toast(`Salam from ${fresh.map(m => m.name).join(", ")}!${has(mine(), t.cur) || t.over ? "" : ` Time for ${NAMES[t.cur]}?`}`); }
    if (wish) { const w = wish; wish = null; history.replaceState(null, "", location.pathname); const t = here(); if (w === "prayed") { if (!has(mine(), t.cur)) tick(t.cur, true); toast(`${NAMES[t.cur]} ticked.`); } if (w === "salam") acts.salam({ to: "all" }); if (w === "going") goPray(); if (w === "open" && !has(mine(), t.cur) && !t.over) over = "pray"; }
    const day = here().day; if ((maskOf(mine()) & ALL) === ALL && everyone() && memo.get("party") !== day) { memo.set("party", day); over = "party"; }
  }
  paint();
};
const DAY1 = 86400000;
const beat = () => {   // every 15 seconds: a new prayer, or 10 minutes are over
  if (state.status === "in" && mine()) {
    const t = here(), id = t.day * 10 + t.cur, open = !has(mine(), t.cur) && !t.over && !(maskOf(mine()) & REST);
    const begins = last.id !== undefined && last.id !== id, asks = later && Date.now() >= later, early = last.id === undefined && Date.now() - t.times[t.cur] < 1800000;
    if (open && !going(mine()) && (asks || (begins || early) && memo.get("seen") !== id && !later)) { if (document.hidden || !begins && asks) alertNow(t.cur); else if (begins) alertNow(t.cur); if (over !== "party") over = "pray"; }
    if (asks || begins) later = 0; if (!open && over === "pray") over = null; last.id = id;
  }
  paint();
};
addEventListener("beforeinstallprompt", e => { e.preventDefault(); install = e; paint(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) { if (place.gps) locate(false); beat(); } });
navigator.serviceWorker?.addEventListener("message", e => { if (state.status !== "in") return; if (e.data === "going") goPray(); else if (e.data === "open" && !has(mine(), here().cur)) over = "pray"; paint(); });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
if (place.gps) locate(false);
const config = window.PRAYGANG_CONFIG;
try { store = config?.apiKey ? (await import("./sync.js")).start(config, heard, toast, sender) : (await import("./demo.js")).start(heard, here().day); } catch (e) { root.innerHTML = `<p class="wait">PrayGang couldn't start. ${esc(e.message)}</p>`; }
setInterval(beat, 15000); setTimeout(beat, 1200);
