(function () {
  "use strict";
  const C = Calc, $ = s => document.querySelector(s), app = $("#app"), dlg = $("#dlg");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const peso = n => { n = C.r2(n); return (n < 0 ? "-" : "") + "₱" + Math.abs(n).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  const day = (s, y) => new Date(s + "T12:00:00").toLocaleDateString("en-PH", { month: "short", day: "numeric", ...(y || s.slice(0, 4) !== C.today().slice(0, 4) ? { year: "numeric" } : {}) });
  const parse = v => { const s = String(v).replace(/[₱,\s]/g, ""); return /^-?\d*\.?\d+$|^-?\d+\.$/.test(s) ? Number(s) : NaN; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const CATS = ["Food", "Transport", "School", "Load and bills", "Shopping", "Health", "Fun", "Family", "Other"];
  const COLORS = ["#7A5AA8", "#3F9360", "#D9772B", "#3E7CB8", "#C8473F", "#9A7B12", "#4B665C"];
  const FREQ = { once: "One time", weekly: "Every week", biweekly: "Every 2 weeks", monthly: "Every month", quarterly: "Every 3 months", yearly: "Every year" };
  const PAY = { maturity: "All at the end (at maturity)", monthly: "Added every month", daily: "Added every day", calendar: "On the 1st of each month (Maya Time Deposit Plus)" };

  let store, data = null, email = "", offline = false, isPreview = false, page = "home", month = C.today().slice(0, 7), shownDay = C.today(), seen = null;

  // ---------- reading the records ----------
  const list = c => Object.values(data[c]);
  const accounts = () => list("accounts").sort((a, b) => a.order - b.order);
  const acc = id => data.accounts[id];
  const bankName = id => acc(id) ? acc(id).name : "a removed bank";
  const settings = () => { const s = { allowance: 0, pet: "Bun", ...(data.settings.main || {}) }; if (s.pet === "Tarsi") s.pet = "Bun"; return s; };
  const bicon = id => Art.icon(id, esc((bankName(id)[0] || "?").toUpperCase()));
  // The first version saved longer descriptions for these two.
  const role = a => /^Backup savings, (try not to touch|can withdraw)$/.test(a.role) ? "Backup savings" : a.role;
  let pretend = "", shownTime = "";
  const time = () => pretend || Art.period(new Date().getHours());
  const theme = () => document.documentElement.dataset.theme;
  const active = () => list("deposits").filter(d => d.status === "active").sort((a, b) => a.end < b.end ? -1 : 1);
  const bal = (a, on = C.today()) => C.account(a, list("tx"), on);
  const depVal = (d, on = C.today()) => C.depositValue(d, on);
  const inAmt = (d, on = C.today()) => C.putIn(d, on);
  const locked = id => active().filter(d => d.bank === id).reduce((n, d) => n + depVal(d), 0);
  const mainGoal = () => list("goals").find(g => g.main) || list("goals")[0];

  function totals() {
    const T = C.today(), Y = C.addDays(T, -1);
    let free = 0, lock = 0, grew = 0;
    for (const a of accounts()) { const b = bal(a), y = bal(a, Y); free += b.balance; if (a.openDate < T) grew += b.interest - y.interest; }
    for (const d of active()) { lock += depVal(d); grew += depVal(d) - inAmt(d) - (d.start > Y ? 0 : depVal(d, Y) - inAmt(d, Y)); }
    return { free, lock, all: free + lock, grew };
  }
  function weekSpend() {
    const from = C.weekStart(C.today());
    return list("tx").filter(t => t.type === "expense" && !t.dueId && t.date >= from).reduce((n, t) => n + t.amount, 0);
  }
  const when = n => n < 0 ? (n === -1 ? "1 day late" : -n + " days late") : n === 0 ? "due today" : n === 1 ? "due tomorrow" : "due in " + n + " days";
  function reminders() {
    const T = C.today(), out = [];
    for (const d of list("dues")) {
      const n = C.daysBetween(T, d.next);
      if (!d.done && n <= d.remind) out.push({ n, act: "settle", id: d.id, text: `${d.name}: ${peso(d.amount)}, ${d.kind === "receive" ? (n === 0 ? "expected today" : n > 0 ? "expected in " + n + (n === 1 ? " day" : " days") : "was expected " + -n + (n === -1 ? " day ago" : " days ago")) : when(n)}.`, btn: VERB[d.kind] });
    }
    for (const d of active()) if (d.end <= T) out.push({ n: C.daysBetween(T, d.end), act: "collect", id: d.id, text: `Your ${d.name} deposit in ${bankName(d.bank)} has matured.`, btn: "Collect it" });
    return out.sort((a, b) => a.n - b.n);
  }
  const VERB = { pay: "Mark as paid", save: "Mark as saved", receive: "Mark as received" };

  const SUN = { dark: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.500"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M5 19l1.400-1.400M17.600 6.400L19 5"/></svg>`, light: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4A8.500 8.500 0 1 0 20 14.500z"/></svg>` };
  // ---------- pages ----------
  const NAV = [["home", "Home"], ["money", "Money"], ["savings", "Savings"], ["dues", "Dues"], ["setup", "Settings"]];
  const acts = () => `<div class="acts"><button class="btn main-btn" data-act="tx" data-id="expense">I spent</button><button class="btn" data-act="tx" data-id="income">I received</button><button class="btn" data-act="tx" data-id="transfer">I moved money</button></div>`;

  const round = n => peso(n).replace(/\.00$/, "");
  // Rows are evenly spaced but the milestones are not, so match the rail's fill to the rows.
  function climb(p) {
    const at = [0, 15, 25, 50, 75, 100], y = [0, 10, 30, 50, 70, 100];
    const k = Math.min(4, at.findIndex((a, i) => i === 5 || p < at[i + 1]));
    return Math.min(100, y[k] + (y[k + 1] - y[k]) * (p - at[k]) / (at[k + 1] - at[k]));
  }
  function treeSide() {
    const g = mainGoal(), pct = g ? Math.min(100, Math.floor(g.saved / g.target * 100)) : 0, pet = esc(settings().pet);
    const exact = g ? g.saved / g.target * 100 : 0, got = Art.STEPS.filter(x => exact >= x.at), next = Art.STEPS.find(x => exact < x.at);
    // Drop in an ingredient only when it was earned since the last time this goal was drawn.
    const fresh = g && seen && seen.id === g.id && got.length > seen.n ? got[got.length - 1].key : "";
    seen = g ? { id: g.id, n: got.length } : null;
    const mood = reminders().some(r => r.n < 0) ? "worry" : "up";
    return `<aside class="treeside"><div class="goalnote">${g
      ? `<h2>${esc(g.name)}</h2><p class="num">${peso(g.saved)} of ${peso(g.target)} (${pct}%)</p>`
      : `<h2>${pet} is ready to cook</h2><p>He only has the bottom bun. <button class="link" data-act="goal">Add a goal</button></p>`}</div>
      <ol class="steps" reversed aria-label="Burger ingredients, from the top bun down"><li class="rail" aria-hidden="true"><i style="height:${g ? climb(exact) : 0}%"></i></li>${Art.STEPS.slice().reverse().map(x => {
        const has = g && exact >= x.at, soon = g && x === next, amount = g ? g.target * x.at / 100 : 0;
        return `<li class="${has ? "got" : soon ? "next" : ""}">${Art.piece(x.key)}<div><b>${x.name}</b><span class="num">${!g ? x.at + "% of your goal" : has ? round(amount) + " reached" : soon ? round(amount - g.saved) + " to go" : round(amount)}</span></div>${has ? `<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M7 12.500l3.500 3.500L17 9"/></svg>` : ""}</li>`;
      }).join("")}</ol>
      ${Art.scene(exact, mood, g ? `${pet} the penguin has ${got.length} of 5 ingredients for the ${esc(g.name)} burger` : pet + " the penguin with a bottom bun", fresh, time())}</aside>`;
  }

  function bubble() {
    const r = reminders(), s = settings(), g = mainGoal();
    if (r.length) return `<div class="say" aria-label="Reminder">${Art.face(r[0].n < 0 ? "worry" : "side", time())}<div>${r.map(x => `<p><b>${esc(x.text)}</b> <button class="link" data-act="${x.act}" data-id="${esc(x.id)}">${x.btn}</button></p>`).join("")}</div></div>`;
    let text = "Nothing is due right now.";
    if (g) {
      const p = C.goalPace(g, C.today());
      if (!p.left) text += ` ${esc(g.name)} is fully funded!`;
      else if (p.late) text += ` ${esc(g.name)} passed its date with ${peso(p.left)} to go. Want to pick a new date?`;
      else if (p.weekly !== null) text += ` Set aside ${peso(p.weekly)} a week to reach ${esc(g.name)} by ${day(g.date)}.`;
      else text += ` ${peso(p.left)} to go for ${esc(g.name)}.`;
    }
    return `<div class="say">${Art.face("up", time())}<p>${text}</p></div>`;
  }

  function bankRows() {
    const n = accounts().length, rest = n % 3;
    // Three to a row. Leftover cards sit centered below; "odd" centers the last one on narrower screens.
    return `<div class="bankwrap"><div class="banks">${accounts().map((a, i) => {
      const b = bal(a).balance, l = locked(a.id), t = b + l;
      const cls = (n > 3 && rest && i === n - rest ? (rest === 2 ? " pair" : " solo") : "") + (n % 2 && i === n - 1 && n > 1 ? " odd" : "");
      return `<article class="bank${cls}"><div class="top">${bicon(a.id)}<div><h3>${esc(a.name)}</h3><p class="soft small">${esc(role(a))}</p></div></div>
        <p class="sum num">${peso(t)}</p><div class="split" role="img" aria-label="${t > 0 ? Math.round(l / t * 100) : 0}% is locked"><i style="width:${t > 0 ? Math.max(0, Math.min(100, l / t * 100)) : 0}%"></i></div><p class="soft small num">${peso(l)} locked<br>${peso(b)} available</p>
        <button class="link" data-act="bank" data-id="${esc(a.id)}" aria-label="Edit ${esc(a.name)}">Edit</button></article>`;
    }).join("")}</div></div>`;
  }

  function home() {
    const t = totals(), s = settings(), spent = weekSpend(), left = s.allowance - spent;
    return `<div class="hero"><p>Across ${accounts().length} banks, you have</p><strong class="big num">${peso(t.all)}</strong>
      <p>${t.grew >= .005 ? `<span class="good"><b class="num">${peso(t.grew)}</b> more than yesterday from interest.</span> ` : ""}${t.lock ? `<span class="num">${peso(t.lock)}</span> is locked and <span class="num">${peso(t.free)}</span> is available.` : ""}</p>${acts()}</div>
      ${bubble()}
      <section class="part"><div class="head"><h2>This week's spending</h2><button class="link" data-act="allowance">${s.allowance ? "Change allowance" : "Set an allowance"}</button></div>
      ${s.allowance ? `<p><b class="num ${left < 0 ? "bad" : ""}">${left < 0 ? peso(-left) + " over" : peso(left) + " left"}</b> <span class="soft num">You spent ${peso(spent)} of ${peso(s.allowance)}.</span></p>
        <div class="meter ${left < 0 ? "over" : ""}"><i style="width:${Math.min(100, spent / s.allowance * 100)}%"></i></div><p class="soft small">Weeks start on Monday. Scheduled dues are not counted here.</p>`
      : `<p class="soft">You have spent <span class="num">${peso(spent)}</span> since Monday. Set a weekly allowance to see what is left.</p>`}</section>
      <section class="part"><h2 style="margin-bottom:16px">My banks</h2>${bankRows()}</section>`;
  }

  const TYPE = { income: "Received", expense: "Spent", transfer: "Moved", adjust: "Balance corrected", lock: "Locked in a time deposit", unlock: "Time deposit collected" };
  function txRow(t) {
    const title = t.type === "expense" || t.type === "income" ? (t.note || t.category || TYPE[t.type]) : t.note || TYPE[t.type];
    const sub = t.type === "transfer" ? `${bankName(t.from)} to ${bankName(t.to)}` : t.from ? bankName(t.from) : bankName(t.to);
    const extra = (t.type === "expense" || t.type === "income") && t.note && t.category ? ", " + t.category : "";
    const sign = t.type === "expense" ? "-" : t.type === "income" ? "+" : t.type === "adjust" && t.amount > 0 ? "+" : "";
    return `<li>${bicon(t.from || t.to)}<div class="grow"><b>${esc(title)}</b><div class="soft small">${day(t.date)}, ${esc(sub + extra)}</div></div>
      <div class="amt num ${t.type === "income" ? "good" : ""}">${sign}${peso(t.amount)}</div><button class="link" data-act="edittx" data-id="${esc(t.id)}" aria-label="Edit ${esc(title)}, ${day(t.date)}">Edit</button></li>`;
  }
  function money() {
    const tx = list("tx").filter(t => t.date.startsWith(month)).sort((a, b) => a.date === b.date ? (b.created || 0) - (a.created || 0) : a.date < b.date ? 1 : -1);
    const sum = f => tx.filter(f).reduce((n, t) => n + t.amount, 0), cats = {};
    tx.filter(t => t.type === "expense").forEach(t => { const k = t.category || "Other"; cats[k] = (cats[k] || 0) + t.amount; });
    const top = Object.entries(cats).sort((a, b) => b[1] - a[1]), max = top.length ? top[0][1] : 1;
    const inn = sum(t => t.type === "income"), out = sum(t => t.type === "expense");
    const label = new Date(month + "-15T12:00:00").toLocaleDateString("en-PH", { month: "long", year: "numeric" });
    return `<div class="hero"><h1>Money in and out</h1>${acts()}</div>
      <section><div class="head"><h2>${label}</h2><div class="pick"><button data-act="month" data-id="-1" aria-label="Previous month">&#8249;</button><button data-act="month" data-id="1" aria-label="Next month" ${month >= C.today().slice(0, 7) ? "disabled" : ""}>&#8250;</button></div></div>
      <div class="flow"><div>Came in<b class="num">${peso(inn)}</b></div><div>Went out<b class="num">${peso(out)}</b></div><div>Difference<b class="num ${inn - out < 0 ? "bad" : ""}">${peso(inn - out)}</b></div></div>
      ${top.length ? `<h3>Where it went</h3><ul class="cats">${top.map(([k, v]) => `<li><span>${esc(k)}</span><i style="width:${v / max * 100}%"></i><span class="num">${peso(v)}</span></li>`).join("")}</ul>` : ""}</section>
      <section><h2 style="margin-bottom:10px">History</h2>${tx.length ? `<ul class="rows">${tx.map(txRow).join("")}</ul><p class="soft small" style="margin-top:10px">Moving money between your banks is not counted as coming in or going out. Interest is not listed here either; it is added to your balances.</p>` : `<p class="empty">Nothing recorded for ${label}. Use the buttons above to add your first entry.</p>`}</section>`;
  }

  function savings() {
    const T = C.today(), deps = active(), closed = list("deposits").filter(d => d.status === "closed"), goals = list("goals").sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0));
    const grown = deps.reduce((n, d) => n + depVal(d) - inAmt(d), 0), set = goals.reduce((n, g) => n + g.saved, 0), t = totals();
    return `<div class="hero"><h1>Savings</h1></div>
      <section><div class="head"><div><h2>Time deposits</h2>${deps.length ? `<p class="good">They have earned <b class="num">${peso(grown)}</b> so far.</p>` : ""}</div><button class="btn" data-act="deposit">Add a time deposit</button></div>
      ${deps.length ? `<ul class="rows">${deps.map(d => {
        const left = C.daysBetween(T, d.end), total = C.daysBetween(d.start, d.end), pct = Math.max(0, Math.min(100, (1 - left / total) * 100));
        return `<li>${bicon(d.bank)}<div class="grow"><b>${esc(d.name)}</b><div class="soft small">${esc(bankName(d.bank))}, ${d.rate}% a year, ${left > 0 ? `unlocks ${day(d.end)} (${left} ${left === 1 ? "day" : "days"})` : "matured " + day(d.end)}</div><div class="meter" style="height:6px;margin:8px 0 0" role="img" aria-label="${Math.round(pct)}% of the term has passed"><i style="width:${pct}%"></i></div></div>
        <div class="amt num">${peso(depVal(d))}<small>+${peso(depVal(d) - inAmt(d))} earned</small></div><button class="link" data-act="${left > 0 ? "view" : "collect"}" data-id="${esc(d.id)}" aria-label="${left > 0 ? "View" : "Collect"} ${esc(d.name)}">${left > 0 ? "View" : "Collect"}</button></li>`;
      }).join("")}</ul><p class="soft small" style="margin-top:10px">These are estimates after tax, based on the terms you entered. Your bank's figure is the final one.</p>` : `<p class="empty">Add a time deposit once and it will grow here every day.</p>`}
      ${closed.length ? `<details style="margin-top:12px"><summary>Collected deposits (${closed.length})</summary><ul class="rows">${closed.map(d => `<li><div class="grow"><b>${esc(d.name)}</b><div class="soft small">${esc(bankName(d.bank))}, collected ${day(d.closedOn)}</div></div><div class="amt num">${peso(d.received)}<small>earned ${peso(d.received - inAmt(d))}</small></div><button class="link" data-act="deldep" data-id="${esc(d.id)}">Delete</button></li>`).join("")}</ul></details>` : ""}</section>
      <section><div class="head"><h2>Goals</h2><button class="btn" data-act="goal">Add a goal</button></div>
      ${goals.length ? `<ul class="rows">${goals.map(g => {
        const p = C.goalPace(g, T), pct = Math.min(100, Math.floor(g.saved / g.target * 100));
        return `<li class="wide"><div class="grow"><b>${esc(g.name)}</b>${g.main ? ` <span class="soft small">(${esc(settings().pet)} is building this burger)</span>` : ""}<div class="meter" role="img" aria-label="${pct}% saved"><i style="width:${pct}%"></i></div>
        <div class="soft small">${peso(g.saved)} of ${peso(g.target)} (${pct}%). ${!p.left ? "Goal reached!" : p.late ? `The date passed with ${peso(p.left)} to go.` : p.weekly !== null ? `Save ${peso(p.weekly)} a week to get there by ${day(g.date)}.` : `${peso(p.left)} to go.`}</div></div>
        <button class="btn" data-act="fund" data-id="${esc(g.id)}" aria-label="Add to ${esc(g.name)}">Add money</button><button class="link" data-act="goal" data-id="${esc(g.id)}" aria-label="Edit ${esc(g.name)}">Edit</button></li>`;
      }).join("")}</ul><p class="small ${set > t.all ? "bad" : "soft"}" style="margin-top:10px">${set > t.all ? `You have set aside ${peso(set - t.all)} more than you have in your banks.` : `${peso(set)} of your ${peso(t.all)} is set aside for goals.`} Setting money aside is a label only. It does not move money between banks.</p>` : `<p class="empty">Saving for a trip or something you want? Add it here with a target amount and date.</p>`}</section>`;
  }

  // The three kinds of schedule. Each keeps one color, one icon and one name everywhere.
  const KIND = {
    pay: { title: "To pay", sub: "Money going out", icon: `<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M8 16L16 8M9.500 8H16v6.500" class="cut"/>` },
    save: { title: "To set aside", sub: "Still my money", icon: `<path d="M7 3h10v3.200q3 1.500 3 5V18q0 4-4 4H8q-4 0-4-4v-6.800q0-3.500 3-5z" fill="currentColor"/><path d="M7.500 6.500h9" class="cut"/><circle cx="12" cy="14.500" r="3" class="cut"/>` },
    receive: { title: "Expected", sub: "Money coming in", icon: `<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M16 8L8 16M14.500 16H8V9.500" class="cut"/>` }
  };
  const kicon = k => `<svg class="kicon" viewBox="0 0 24 24" aria-hidden="true">${KIND[k].icon}</svg>`;
  /* Every date a schedule falls on inside a month, including one that is late. */
  function dates(d, m) {
    const out = [];
    for (let at = d.next, n = 0; at && !d.done && at.slice(0, 7) <= m && n < 400; at = C.nextDate(at, d.freq, d.anchor), n++) if (at.startsWith(m)) out.push(at);
    return out;
  }
  let cal = C.today().slice(0, 7), picked = "";
  const monthName = (m, o = { month: "long" }) => new Date(m + "-15T12:00:00").toLocaleDateString("en-PH", o);

  function dueCard(d) {
    const T = C.today(), n = C.daysBetween(T, d.next), late = n < 0;
    const wait = n === 0 ? "Today" : n === 1 ? "Tomorrow" : late ? (d.kind === "receive" ? "Not yet received" : when(n)) : `In ${n} days`;
    const from = d.from && acc(d.from), short = d.kind === "pay" && from && n <= 14 && bal(from).balance < d.amount;
    const route = [d.from, d.to].filter(Boolean).map(id => `<span class="stop">${bicon(id)}${esc(bankName(id))}</span>`).join(`<svg class="go" viewBox="0 0 20 12" aria-label="to"><path d="M1 6H18M13 1.500L18 6L13 10.500"/></svg>`);
    return `<li class="due"><div class="top"><div class="leaf" aria-hidden="true"><span>${monthName(d.next.slice(0, 7), { month: "short" })}</span><b>${Number(d.next.slice(8))}</b></div>
      <div class="what"><h3>${esc(d.name)}</h3><p class="num">${peso(d.amount).replace(/\.00$/, "")}</p></div><button class="link" data-act="due" data-id="${esc(d.id)}" aria-label="Edit ${esc(d.name)}">Edit</button></div>
      <p class="tags"><span class="pill ${late ? "late" : n <= d.remind ? "soon" : ""}">${wait}</span><span class="soft small">${FREQ[d.freq]}</span></p>
      <p class="route">${d.kind === "receive" ? "Goes to " : d.kind === "pay" ? "From " : ""}${route}</p>
      ${short ? `<p class="short">Only ${peso(bal(from).balance)} available in ${esc(from.name)}</p>` : ""}
      <button class="btn" data-act="settle" data-id="${esc(d.id)}" aria-label="${VERB[d.kind]}: ${esc(d.name)}">${VERB[d.kind]}</button></li>`;
  }

  function calendar(live) {
    const T = C.today(), first = cal + "-01", lead = C.daysBetween(C.weekStart(first), first), size = C.daysBetween(first, C.addMonths(first, 1)), on = {};
    for (const d of live) for (const x of dates(d, cal)) (on[x] = on[x] || []).push({ k: d.kind, name: d.name, amount: d.amount });
    for (const t of list("tx")) if (t.dueId && t.dueDate && t.dueDate.startsWith(cal)) (on[t.dueDate] = on[t.dueDate] || []).push({ k: { expense: "pay", transfer: "save", income: "receive" }[t.type], name: t.note, amount: t.amount, done: true });
    const ORDER = ["receive", "pay", "save"], keys = Object.keys(on).sort();
    for (const k of keys) on[k].sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k));
    const show = on[picked] ? picked : keys.find(k => k >= T) || keys[0];
    let cells = "<span></span>".repeat(lead);
    for (let i = 0; i < size; i++) {
      const x = C.addDays(first, i), it = on[x] || [], cls = `day${x === T ? " now" : ""}${x === show ? " on" : ""}`, num = `<span class="n">${i + 1}</span>`;
      cells += it.length ? `<button class="${cls}" data-act="pick" data-id="${x}" aria-pressed="${x === show}" aria-label="${day(x)}: ${esc(it.map(o => o.name + " " + peso(o.amount) + (o.done ? ", done" : "")).join("; "))}">${num}<span class="marks">${it.slice(0, 4).map(o => `<span class="k-${o.k} ${o.done ? "past" : ""}">${kicon(o.k)}</span>`).join("")}${it.length > 4 ? `<small>+${it.length - 4}</small>` : ""}</span></button>` : `<span class="${cls}">${num}</span>`;
    }
    return `<section class="part"><div class="head"><h2>${monthName(cal, { month: "long", year: "numeric" })}</h2><div class="pick"><button data-act="cal" data-id="-1" aria-label="Previous month" ${cal <= T.slice(0, 7) ? "disabled" : ""}>&#8249;</button><button data-act="cal" data-id="1" aria-label="Next month">&#8250;</button></div></div>
      <div class="cal">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(x => `<span class="wd">${x}</span>`).join("")}${cells}</div>
      ${show ? `<div class="picked" aria-live="polite"><h3>${day(show)}</h3><ul>${on[show].map(o => `<li class="k-${o.k}">${kicon(o.k)}<span>${esc(o.name)}${o.done ? ` <span class="soft">(done)</span>` : ""}</span><b class="num">${o.k === "receive" ? "+" : o.k === "pay" ? "-" : ""}${peso(o.amount)}</b></li>`).join("")}</ul></div>` : `<p class="empty">Nothing scheduled this month.</p>`}</section>`;
  }

  function dues() {
    const all = list("dues").sort((a, b) => a.next < b.next ? -1 : a.next > b.next ? 1 : b.amount - a.amount), live = all.filter(d => !d.done), done = all.filter(d => d.done), M = C.today().slice(0, 7);
    return `<div class="hero"><div class="head"><h1>Dues</h1><button class="btn main-btn" data-act="due">Add to schedule</button></div></div>
      ${live.length ? `<div class="bankwrap"><div class="lanes">${["pay", "save", "receive"].map(k => {
        const mine = live.filter(d => d.kind === k), sum = mine.reduce((n, d) => n + d.amount * dates(d, M).length, 0);
        return `<section class="lane k-${k}"><header>${kicon(k)}<div><h2>${KIND[k].title}</h2><p class="soft small">${KIND[k].sub}</p></div></header><p class="left"><b class="num">${peso(sum).replace(/\.00$/, "")}</b> <span class="soft small">left in ${monthName(M)}</span></p>${mine.length ? `<ul>${mine.map(dueCard).join("")}</ul>` : `<p class="soft small none">Nothing here yet.</p>`}</section>`;
      }).join("")}</div></div>${calendar(live)}` : `<p class="empty">Nothing scheduled. Add your family savings or co-op contribution and ${esc(settings().pet)} will remind you.</p>`}
      ${done.length ? `<details style="margin-top:20px"><summary>Finished (${done.length})</summary><ul class="rows">${done.map(d => `<li><div class="grow">${esc(d.name)}</div><div class="amt num">${peso(d.amount)}</div><button class="link" data-act="due" data-id="${esc(d.id)}">Edit</button></li>`).join("")}</ul></details>` : ""}`;
  }

  function setup() {
    const s = settings();
    return `<div class="hero"><h1>Settings</h1></div>
      <section><div class="head"><h2>Banks</h2><button class="btn" data-act="bank">Add a bank</button></div>${bankRows()}</section>
      <section><h2>Appearance</h2><div class="seg" role="group" aria-label="Appearance">${[["dark", "Dark"], ["light", "Light"]].map(([k, n]) => `<button data-act="theme" data-id="${k}" aria-pressed="${theme() === k}">${n}</button>`).join("")}</div><p class="soft small" style="margin-top:8px">Saved on this device.</p></section>
      <section><h2>My penguin</h2><div class="say" style="margin-top:12px">${Art.face("side", time())}<div><p>Name: <b>${esc(s.pet)}</b></p><button class="link" data-act="pet">Rename</button></div></div></section>
      <section><h2>Your records</h2><p class="soft" style="margin:6px 0 12px">Download your history as a spreadsheet file you can open in Excel.</p><button class="btn" data-act="csv">Download history</button></section>
      ${isPreview ? "" : `<section><h2>Account</h2><p class="soft" style="margin:6px 0 12px">Signed in as ${esc(email)}. On a shared computer, sign out when you are done.</p><button class="btn" data-act="signout">Sign out</button></section>`}`;
  }

  // ---------- screens ----------
  function gate(title, body) { app.innerHTML = `<div class="gate"><div class="art">${Art.scene(100, "happy", "A penguin chef with a finished burger", "", time())}</div><div class="txt"><h1>${title}</h1>${body}</div></div>`; }
  function render() {
    if (!data) return;
    if (!accounts().length) return welcome();
    shownDay = C.today(); shownTime = time();
    const y = scrollY;
    app.innerHTML = `<div class="shell ${page === "home" ? "home" : ""}">${treeSide()}<main class="main">
      <nav aria-label="Pages">${NAV.map(([k, n]) => `<button data-act="go" data-id="${k}" ${page === k ? 'aria-current="page"' : ""}>${n}</button>`).join("")}<button class="theme" data-act="theme" data-id="${theme() === "dark" ? "light" : "dark"}">${SUN[theme()]}${theme() === "dark" ? "Light" : "Dark"}</button></nav>
      ${isPreview ? `<p class="banner">Preview with sample numbers. Changes here disappear when you reload.<br>See Bun at: ${Art.PERIODS.map(([k, n]) => `<button class="link" style="margin:0;padding:4px 6px;min-height:32px${time() === k ? ";text-decoration-thickness:3px" : ""}" data-act="pretend" data-id="${k}" aria-pressed="${time() === k}">${n}</button>`).join(" ")}</p>` : ""}
      ${offline && !navigator.onLine ? `<p class="banner">You are offline. New entries will save when you reconnect.</p>` : ""}
      ${{ home, money, savings, dues, setup }[page]()}</main></div>`;
    scrollTo(0, y);
  }
  let welcomed = false;
  function welcome() {
    if (welcomed) return; welcomed = true;
    const B = [["landbank", "Landbank", "Scholarship arrives here", "#7A5AA8"], ["maya", "Maya", "Main savings, locked", "#3F9360"], ["maribank", "Maribank", "Backup savings", "#D9772B"], ["metrobank", "Metrobank", "Backup savings", "#3E7CB8"], ["gcash", "GCash", "Everyday spending", "#C8473F"]];
    gate("How much is in each bank today?", `<p>Enter only the money you can move right now. Leave out money locked in time deposits, since you will add those next. Blank means zero.</p>
      <form id="start" novalidate>${B.map(b => `<div class="field"><label for="w-${b[0]}">${b[1]}</label><input id="w-${b[0]}" inputmode="decimal" placeholder="0.00" autocomplete="off"></div>`).join("")}<p class="err" role="alert"></p><button class="btn main-btn">Start tracking</button></form>`);
    $("#start").onsubmit = e => {
      e.preventDefault();
      const T = C.today(), ops = [];
      for (const [i, b] of B.entries()) {
        const raw = $("#w-" + b[0]).value.trim(), n = raw ? parse(raw) : 0;
        if (!isFinite(n)) { $("#start .err").textContent = `Enter a number for ${b[1]}, like 1500.50.`; $("#w-" + b[0]).focus(); return; }
        ops.push({ c: "accounts", id: b[0], v: { name: b[1], role: b[2], color: b[3], opening: C.r2(n), openDate: T, tax: 20, rates: [], order: i } });
      }
      ops.push({ c: "settings", id: "main", v: { allowance: 0, pet: "Bun" } });
      welcomed = false; page = "home"; store.apply(ops);
    };
  }

  // ---------- forms ----------
  let toastT;
  function toast(m) { $("#toast").textContent = m; clearTimeout(toastT); toastT = setTimeout(() => $("#toast").textContent = "", 4500); }
  const bankOpts = () => accounts().map(a => [a.id, a.name]);

  /* fields: { k, label, type, value, options, hint, half, min, max }. save(v) returns an error message, or nothing when done. */
  function form({ title, intro = "", fields, button, save, remove, removeLabel = "Delete", sync }) {
    const f = x => {
      const id = "f-" + x.k, v = x.value ?? "";
      const input = x.type === "select" ? `<select id="${id}">${x.options.map(([o, l]) => `<option value="${esc(o)}" ${o === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`
        : x.type === "money" || x.type === "number" ? `<input id="${id}" inputmode="decimal" autocomplete="off" value="${esc(v)}" ${x.type === "money" ? 'placeholder="0.00"' : ""}>`
        : x.type === "date" ? `<input id="${id}" type="date" value="${esc(v)}" ${x.max ? `max="${x.max}"` : ""}>`
        : x.type === "check" ? "" : `<input id="${id}" type="text" maxlength="80" autocomplete="off" value="${esc(v)}" ${x.list ? `list="${id}-l"` : ""}>${x.list ? `<datalist id="${id}-l">${x.list.map(o => `<option value="${esc(o)}">`).join("")}</datalist>` : ""}`;
      return x.type === "check" ? `<div class="field" data-f="${x.k}"><label><input type="checkbox" id="${id}" ${v ? "checked" : ""}> ${esc(x.label)}</label></div>`
        : `<div class="field" data-f="${x.k}"><label for="${id}">${esc(x.label)}</label>${input}${x.hint ? `<p class="hint">${esc(x.hint)}</p>` : ""}</div>`;
    };
    let html = "";
    for (let i = 0; i < fields.length; i++) html += fields[i].half && fields[i + 1]?.half ? `<div class="two">${f(fields[i])}${f(fields[++i])}</div>` : f(fields[i]);
    dlg.innerHTML = `<form class="form" novalidate><h2 id="dlg-title">${esc(title)}</h2>${intro}${html}<p class="err" role="alert"></p><div class="acts"><button class="btn main-btn">${esc(button)}</button><button type="button" class="btn" data-close>Cancel</button>${remove ? `<button type="button" class="btn danger" data-remove>${esc(removeLabel)}</button>` : ""}</div></form>`;
    const el = dlg.querySelector("form"), get = () => Object.fromEntries(fields.map(x => { const n = el.querySelector("#f-" + x.k); return [x.k, x.type === "check" ? n.checked : x.type === "money" || x.type === "number" ? (n.value.trim() ? parse(n.value) : NaN) : n.value.trim()]; }));
    const show = (k, on) => { el.querySelector(`[data-f="${k}"]`).hidden = !on; };
    if (sync) { const run = e => sync(get(), show, el, e && e.target.id.slice(2)); el.addEventListener("change", run); run(); }
    el.onsubmit = e => { e.preventDefault(); const er = save(get()); if (er) { el.querySelector(".err").textContent = er; return; } dlg.close(); toast("Saved."); };
    const rm = el.querySelector("[data-remove]");
    if (rm) rm.onclick = () => { if (!rm.dataset.sure) { rm.dataset.sure = 1; rm.textContent = "Tap again to delete"; return; } const er = remove(); if (er) { el.querySelector(".err").textContent = er; return; } dlg.close(); toast("Deleted."); };
    dlg.showModal();
  }
  dlg.addEventListener("click", e => { if (e.target.closest("[data-close]")) dlg.close(); });

  const badAmt = n => !(n > 0) || n > 1e9 ? "Enter an amount above zero." : "";
  function badDate(date, ...ids) {
    if (!date) return "Choose a date.";
    if (date > C.today()) return "That date is in the future. Add it under Dues if it has not happened yet.";
    for (const id of ids) { const a = acc(id); if (a && date < a.openDate) return `${a.name} starts on ${day(a.openDate, 1)}. Its starting balance already includes anything before that.`; }
    return "";
  }

  const ACT = {
    cal(n) { cal = C.addMonths(cal + "-01", Number(n)).slice(0, 7); picked = ""; render(); },
    pick(x) { picked = x; render(); },
    pretend(k) { pretend = k; render(); },
    theme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem("ipon-theme", t); } catch (e) { /* private mode */ } $("meta[name=theme-color]").content = t === "dark" ? "#1A1D21" : "#DDE2E7"; render(); },
    go(id) { page = id; render(); scrollTo(0, 0); },
    month(n) { month = C.addMonths(month + "-01", Number(n)).slice(0, 7); render(); },
    tx(type, old) {
      const o = old || {}, usedCats = [...new Set([...CATS, ...list("tx").map(t => t.category).filter(Boolean)])];
      const has = id => acc(id) ? id : accounts()[0].id;
      const F = { amount: { k: "amount", label: "Amount", type: "money", value: o.amount }, date: { k: "date", label: "Date", type: "date", value: o.date || C.today(), max: C.today() }, note: { k: "note", label: "Note (optional)", value: o.note } };
      const cat = { k: "category", label: "Category", value: o.category, list: type === "income" ? ["Scholarship", "Allowance", "Gift", "Work"] : usedCats, hint: "Pick one or type your own." };
      const from = { k: "from", label: "From", type: "select", options: bankOpts(), value: o.from || has(type === "expense" ? "gcash" : "landbank"), half: type === "transfer" };
      const to = { k: "to", label: "To", type: "select", options: bankOpts(), value: o.to || has(type === "income" ? "landbank" : "gcash"), half: type === "transfer" };
      form({
        title: (old ? "Edit: " : "") + { expense: "I spent", income: "I received", transfer: "I moved money" }[type],
        fields: type === "expense" ? [F.amount, cat, from, F.date, F.note] : type === "income" ? [F.amount, cat, to, F.date, F.note] : [F.amount, from, to, F.date, F.note],
        button: "Save",
        save(v) {
          const er = badAmt(v.amount) || badDate(v.date, v.from, v.to) || (type === "transfer" && v.from === v.to ? "Choose two different banks." : "");
          if (er) return er;
          store.apply([{ c: "tx", id: o.id || uid(), v: { ...o, type, amount: C.r2(v.amount), date: v.date, from: v.from || null, to: v.to || null, category: v.category || "", note: v.note, created: o.created || Date.now() } }]);
        },
        remove: old && (() => removeTx(old))
      });
    },
    edittx(id) {
      const t = data.tx[id];
      if (["income", "expense", "transfer"].includes(t.type)) return ACT.tx(t.type, t);
      form({
        title: TYPE[t.type], intro: `<p style="margin-bottom:14px">${peso(t.amount)} on ${day(t.date, 1)}. ${t.type === "lock" ? "To change this, edit its time deposit on the Savings page." : t.type === "unlock" ? "Deleting this puts the money back in the time deposit." : "Deleting this removes the correction."}</p>`,
        fields: [], button: "Done", save() { }, remove: t.type === "lock" ? null : () => removeTx(t)
      });
    },
    bank(id) {
      const a = acc(id), now = a ? C.r2(bal(a).balance) : "", rate = a && a.rates.length ? a.rates[a.rates.length - 1].rate : "";
      form({
        title: a ? a.name : "Add a bank",
        fields: [{ k: "name", label: "Name", value: a?.name }, { k: "role", label: "What it is for", value: a ? role(a) : "" },
          { k: "balance", label: "Available balance now", type: "money", value: now, hint: a ? "If your bank app shows a different amount, type it here and the tracker will match it. Leave out time deposits." : "Leave out time deposits." },
          { k: "rate", label: "Savings interest (% a year)", type: "number", value: rate, half: 1, hint: "For money that is not locked. Blank if none." },
          { k: "tax", label: "Tax on interest (%)", type: "number", value: a ? a.tax : 20, half: 1 }],
        button: "Save",
        save(v) {
          if (!v.name) return "Enter a name.";
          if (!isFinite(v.balance)) return "Enter the balance as a number. Use 0 if it is empty.";
          const r = isNaN(v.rate) ? 0 : v.rate, tax = isNaN(v.tax) ? 0 : v.tax, T = C.today();
          if (r < 0 || r > 30) return "Enter an interest rate from 0 to 30.";
          if (tax < 0 || tax > 100) return "Enter a tax from 0 to 100.";
          const nid = id || uid(), ops = [];
          let rates = a ? a.rates : [];
          if (r !== (rate || 0)) rates = [...rates.filter(x => x.from !== T), { from: T, rate: r }];
          ops.push({ c: "accounts", id: nid, v: { ...(a || { opening: C.r2(v.balance), openDate: T, order: accounts().length, color: COLORS[accounts().length % COLORS.length] }), name: v.name, role: v.role, tax, rates } });
          if (a) {
            const nowAfter = C.account({ ...a, tax, rates }, list("tx"), T).balance, diff = C.r2(v.balance - nowAfter);
            if (Math.abs(diff) >= .01) ops.push({ c: "tx", id: uid(), v: { type: "adjust", amount: diff, date: T, from: null, to: nid, category: "", note: "", created: Date.now() } });
          }
          store.apply(ops);
        },
        remove: a && accounts().length > 1 ? () => {
          if (list("tx").some(t => t.from === id || t.to === id) || list("deposits").some(d => d.bank === id) || list("dues").some(d => d.from === id || d.to === id)) return "This bank is used in your history, deposits, or dues, so it cannot be deleted.";
          store.apply([{ c: "accounts", id, del: true }]);
        } : null
      });
    },
    deposit(id) {
      const d = id ? data.deposits[id] : null, T = C.today();
      form({
        title: d ? "Edit time deposit" : "Add a time deposit",
        fields: [{ k: "name", label: "Name", value: d?.name, hint: "For example: Maya 6 months" },
          { k: "bank", label: "Bank", type: "select", options: bankOpts(), value: d?.bank || (acc("maya") ? "maya" : "") },
          { k: "source", label: "Where did the money come from?", type: "select", options: [["", "It was already locked"], ...accounts().map(a => [a.id, `Take it from ${a.name} now`])], value: d?.source || "", hint: "Choose a bank only if that money is still counted in its balance here." },
          { k: "principal", label: "First amount you put in", type: "money", value: d?.principal, hint: "Only what you deposited on the start date. Add later deposits with Add money." },
          { k: "rate", label: "Interest (% a year)", type: "number", value: d?.rate, half: 1 }, { k: "tax", label: "Tax on interest (%)", type: "number", value: d ? d.tax : 20, half: 1 },
          { k: "start", label: "Start date", type: "date", value: d?.start || T, half: 1 }, { k: "end", label: "End date", type: "date", value: d?.end || "", half: 1 },
          { k: "pay", label: "When is interest added?", type: "select", options: Object.entries(PAY), value: d?.pay || "maturity" }],
        button: "Save",
        save(v) {
          const tax = isNaN(v.tax) ? 0 : v.tax;
          const er = (!v.name && "Enter a name.") || badAmt(v.principal) || (!(v.rate >= 0 && v.rate <= 30) && "Enter an interest rate from 0 to 30.") || (!(tax >= 0 && tax <= 100) && "Enter a tax from 0 to 100.")
            || badDate(v.start, v.source) || (!v.end && "Choose an end date.") || (v.end <= v.start && "The end date must be after the start date.") || (C.daysBetween(v.start, v.end) > 7400 && "That term is longer than 20 years. Check the end date.");
          if (er) return er;
          const nid = id || uid(), P = C.r2(v.principal), tops = d?.topups || [];
          if (tops.some(t => t.date < v.start || t.date > v.end)) return "Some money you added later falls outside these dates. Remove it first or check the dates.";
          const ops = [{ c: "deposits", id: nid, v: { ...(d || {}), ...v, principal: P, tax, status: "active" } }];
          if (v.source) ops.push({ c: "tx", id: "lock-" + nid, v: { type: "lock", amount: P, date: v.start, from: v.source, to: null, category: "", note: v.name, depositId: nid, created: Date.now() } });
          else if (d?.source) ops.push({ c: "tx", id: "lock-" + nid, del: true });
          store.apply(ops);
        },
        remove: d && (() => removeDep(d))
      });
    },
    view(id) {
      const d = data.deposits[id], T = C.today(), v = depVal(d), pts = [], tops = (d.topups || []).slice().sort((a, b) => a.date < b.date ? -1 : 1);
      for (let s = d.start, i = 1; s < d.end && i < 300; s = C.addMonths(d.start, i++)) pts.push(s);
      pts.push(d.end);
      dlg.innerHTML = `<div class="form"><h2 id="dlg-title">${esc(d.name)}</h2><div class="chart"></div>
        <dl class="facts"><dt>Worth today</dt><dd class="num">${peso(v)}</dd><dt>You put in</dt><dd class="num">${peso(inAmt(d))}</dd><dt>Earned so far, after tax</dt><dd class="num">${peso(v - inAmt(d))}</dd><dt>Growth by tomorrow</dt><dd class="num">${peso(depVal(d, C.addDays(T, 1)) - v)}</dd><dt>On ${day(d.end, 1)}</dt><dd class="num">${peso(depVal(d, d.end))}</dd><dt>Total interest after tax</dt><dd class="num">${peso(depVal(d, d.end) - inAmt(d, d.end))}</dd></dl>
        <details ${tops.length ? "open" : ""}><summary>Money you put in</summary><table><tr><th>Date</th><th>Amount</th></tr><tr><td>${day(d.start, 1)}</td><td class="num">${peso(d.principal)}</td></tr>${tops.map(t => `<tr><td>${day(t.date, 1)} <button class="link small" data-act="deltop" data-id="${esc(id + "|" + t.id)}" aria-label="Remove ${peso(t.amount)} added ${day(t.date, 1)}">Remove</button></td><td class="num">${peso(t.amount)}</td></tr>`).join("")}</table></details>
        <details><summary>Show as a table</summary><table><tr><th>Date</th><th>Estimated value</th></tr>${pts.map(p => `<tr><td>${day(p, 1)}</td><td class="num">${peso(depVal(d, p))}</td></tr>`).join("")}</table></details>
        <div class="acts"><button class="btn main-btn" data-close>Done</button><button class="btn" data-act="topup" data-id="${esc(id)}">Add money</button><button class="btn" data-act="deposit" data-id="${esc(id)}">Edit</button><button class="btn" data-act="collect" data-id="${esc(id)}">Withdraw early</button></div></div>`;
      dlg.showModal(); chart(dlg.querySelector(".chart"), d);
    },
    topup(id) {
      const d = data.deposits[id];
      form({
        title: "Add money to " + d.name,
        fields: [{ k: "amount", label: "Amount you added", type: "money" }, { k: "date", label: "Date you added it", type: "date", value: C.today(), max: C.today() },
          { k: "from", label: "Where did it come from?", type: "select", options: [["", "It is already locked, leave my banks as they are"], ...accounts().map(a => [a.id, `Take it from ${a.name}`])], value: "", hint: "Choose a bank only if that money is still counted in its balance here." }],
        button: "Save",
        save(v) {
          const er = badAmt(v.amount) || badDate(v.date, v.from) || (v.date < d.start ? `This deposit started on ${day(d.start, 1)}.` : "") || (v.date > d.end ? "This deposit has already matured by that date." : "");
          if (er) return er;
          const t = { id: uid(), amount: C.r2(v.amount), date: v.date, from: v.from }, ops = [{ c: "deposits", id, v: { ...d, topups: [...(d.topups || []), t] } }];
          if (v.from) ops.push({ c: "tx", id: "top-" + t.id, v: { type: "lock", amount: t.amount, date: t.date, from: t.from, to: null, category: "", note: d.name, depositId: id, created: Date.now() } });
          store.apply(ops);
        }
      });
    },
    deltop(key) {
      const [id, tid] = key.split("|"), d = data.deposits[id], t = d.topups.find(x => x.id === tid);
      form({ title: `Remove ${peso(t.amount)}?`, intro: `<p style="margin-bottom:14px">Added to ${esc(d.name)} on ${day(t.date, 1)}.${t.from ? ` It goes back to ${esc(bankName(t.from))}.` : ""}</p>`, fields: [], button: "Keep it", save() { },
        remove() { store.apply([{ c: "deposits", id, v: { ...d, topups: d.topups.filter(x => x.id !== tid) } }, ...(data.tx["top-" + tid] ? [{ c: "tx", id: "top-" + tid, del: true }] : [])]); } });
    },
    collect(id) {
      const d = data.deposits[id], early = d.end > C.today();
      form({
        title: early ? "Withdraw early" : "Collect " + d.name,
        intro: `<p style="margin-bottom:14px">${early ? "Banks often reduce the interest for early withdrawal. Enter what you actually received." : "Check your bank app and change the amount if it is different."}</p>`,
        fields: [{ k: "amount", label: "Amount received", type: "money", value: C.r2(depVal(d)) }, { k: "to", label: "Goes to", type: "select", options: bankOpts(), value: d.bank }, { k: "date", label: "Date", type: "date", value: C.today(), max: C.today() }],
        button: "Save",
        save(v) {
          const er = badAmt(v.amount) || badDate(v.date, v.to) || (v.date < d.start ? "That is before the deposit started." : "");
          if (er) return er;
          const amount = C.r2(v.amount);
          store.apply([{ c: "deposits", id, v: { ...d, status: "closed", closedOn: v.date, received: amount } }, { c: "tx", id: "unlock-" + id, v: { type: "unlock", amount, date: v.date, from: null, to: v.to, category: "", note: d.name, depositId: id, created: Date.now() } }]);
        }
      });
    },
    deldep(id) { const d = data.deposits[id]; form({ title: "Delete " + d.name + "?", intro: `<p style="margin-bottom:14px">This also removes its entries from your history, so your bank balances will change.</p>`, fields: [], button: "Keep it", save() { }, remove: () => removeDep(d) }); },
    goal(id) {
      const g = id ? data.goals[id] : null;
      form({
        title: g ? "Edit goal" : "Add a goal",
        fields: [{ k: "name", label: "What are you saving for?", value: g?.name }, { k: "target", label: "How much do you need?", type: "money", value: g?.target }, { k: "saved", label: "Set aside already", type: "money", value: g ? g.saved : 0 }, { k: "date", label: "When do you need it? (optional)", type: "date", value: g?.date }, { k: "main", label: settings().pet + " builds the burger for this goal", type: "check", value: g ? g.main : !list("goals").length }],
        button: "Save",
        save(v) {
          const saved = isNaN(v.saved) ? 0 : v.saved;
          const er = (!v.name && "Enter a name.") || badAmt(v.target) || (saved < 0 && "The amount set aside cannot be below zero.");
          if (er) return er;
          const ops = [{ c: "goals", id: id || uid(), v: { ...(g || {}), name: v.name, target: C.r2(v.target), saved: C.r2(saved), date: v.date, main: v.main } }];
          if (v.main) list("goals").filter(x => x.main && x.id !== id).forEach(x => ops.push({ c: "goals", id: x.id, v: { ...x, main: false } }));
          store.apply(ops);
        },
        remove: g && (() => store.apply([{ c: "goals", id, del: true }]))
      });
    },
    fund(id) {
      const g = data.goals[id];
      form({
        title: g.name, fields: [{ k: "how", label: "What do you want to do?", type: "select", options: [["add", "Set money aside"], ["take", "Take money back"]], value: "add" }, { k: "amount", label: "Amount", type: "money", hint: `${peso(g.saved)} set aside so far. This does not move money between banks.` }],
        button: "Save",
        save(v) { const er = badAmt(v.amount) || (v.how === "take" && v.amount > g.saved ? `You only have ${peso(g.saved)} set aside.` : ""); if (er) return er; store.apply([{ c: "goals", id, v: { ...g, saved: C.r2(g.saved + (v.how === "take" ? -v.amount : v.amount)) } }]); }
      });
    },
    due(id) {
      const d = id ? data.dues[id] : null, has = k => acc(k) ? k : accounts()[0].id;
      form({
        title: d ? "Edit schedule" : "Add to schedule",
        fields: [{ k: "kind", label: "What is it?", type: "select", options: [["pay", "Something I pay"], ["save", "Money I move to savings"], ["receive", "Money I expect to receive"]], value: d?.kind || "pay" },
          { k: "name", label: "Name", value: d?.name, hint: "For example: Co-op contribution, Family savings" }, { k: "amount", label: "Amount", type: "money", value: d?.amount },
          { k: "freq", label: "How often?", type: "select", options: Object.entries(FREQ), value: d?.freq || "monthly", half: 1 }, { k: "next", label: "Next date", type: "date", value: d?.next || C.today(), half: 1 },
          { k: "from", label: "From", type: "select", options: bankOpts(), value: d?.from || has("gcash") }, { k: "to", label: "To", type: "select", options: bankOpts(), value: d?.to || has("metrobank") },
          { k: "remind", label: "Remind me", type: "select", options: [["0", "On the day"], ["1", "1 day before"], ["3", "3 days before"], ["7", "1 week before"]], value: String(d?.remind ?? 3) }],
        button: "Save",
        sync(v, show) { show("from", v.kind !== "receive"); show("to", v.kind !== "pay"); },
        save(v) {
          const er = (!v.name && "Enter a name.") || badAmt(v.amount) || (!v.next && "Choose the next date.") || (v.kind === "save" && v.from === v.to && "Choose two different banks.");
          if (er) return er;
          store.apply([{ c: "dues", id: id || uid(), v: { kind: v.kind, name: v.name, amount: C.r2(v.amount), freq: v.freq, next: v.next, anchor: d && d.next === v.next ? d.anchor : Number(v.next.slice(8)), remind: Number(v.remind), from: v.kind === "receive" ? "" : v.from, to: v.kind === "pay" ? "" : v.to, category: v.kind === "save" ? "" : v.name, done: d && d.next === v.next && d.freq === v.freq ? !!d.done : false } }]);
        },
        remove: d && (() => store.apply([{ c: "dues", id, del: true }]))
      });
    },
    settle(id) {
      const d = data.dues[id];
      form({
        title: VERB[d.kind] + ": " + d.name,
        fields: [{ k: "amount", label: "Amount", type: "money", value: d.amount }, { k: "date", label: "Date", type: "date", value: C.today(), max: C.today() },
          ...(d.from ? [{ k: "from", label: "From", type: "select", options: bankOpts(), value: d.from }] : []), ...(d.to ? [{ k: "to", label: "To", type: "select", options: bankOpts(), value: d.to }] : [])],
        button: VERB[d.kind],
        save(v) {
          const er = badAmt(v.amount) || badDate(v.date, v.from, v.to) || (v.from && v.from === v.to ? "Choose two different banks." : "");
          if (er) return er;
          const nx = C.nextDate(d.next, d.freq, d.anchor);
          store.apply([{ c: "tx", id: uid(), v: { type: { pay: "expense", save: "transfer", receive: "income" }[d.kind], amount: C.r2(v.amount), date: v.date, from: v.from || null, to: v.to || null, category: d.category || "", note: d.name, dueId: id, dueDate: d.next, created: Date.now() } },
            { c: "dues", id, v: { ...d, next: nx || d.next, done: !nx } }]);
        }
      });
    },
    allowance() { const s = settings(); form({ title: "Weekly allowance", fields: [{ k: "amount", label: "How much can you spend each week?", type: "money", value: s.allowance || "" }], button: "Save", save(v) { const er = badAmt(v.amount); if (er) return er; store.apply([{ c: "settings", id: "main", v: { ...s, allowance: C.r2(v.amount) } }]); } }); },
    pet() { const s = settings(); form({ title: "Rename your penguin", fields: [{ k: "pet", label: "Name", value: s.pet }], button: "Save", save(v) { if (!v.pet) return "Enter a name."; store.apply([{ c: "settings", id: "main", v: { ...s, pet: v.pet } }]); } }); },
    csv() {
      const q = s => { s = String(s ?? ""); if (/^[=+@\t\r-]/.test(s) && isNaN(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
      const rows = [["Date", "Type", "Amount", "From", "To", "Category", "Note"], ...list("tx").sort((a, b) => a.date < b.date ? -1 : 1).map(t => [t.date, TYPE[t.type], t.amount, t.from ? bankName(t.from) : "", t.to ? bankName(t.to) : "", t.category, t.note])];
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(q).join(",")).join("\r\n")], { type: "text/csv" })); a.download = `ipon-history-${C.today()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    async signout() { try { toast("Saving your entries, then signing out..."); await store.signOut(); } catch (e) { toast(e.message); } }
  };

  function removeTx(t) {
    const ops = [{ c: "tx", id: t.id, del: true }], due = t.dueId && data.dues[t.dueId], dep = t.depositId && data.deposits[t.depositId];
    // Deleting the latest payment puts that due date back on the schedule.
    if (due && (due.done ? due.next === t.dueDate : C.nextDate(t.dueDate, due.freq, due.anchor) === due.next)) ops.push({ c: "dues", id: due.id, v: { ...due, next: t.dueDate, done: false } });
    if (t.type === "unlock" && dep) { const v = { ...dep, status: "active" }; delete v.closedOn; delete v.received; ops.push({ c: "deposits", id: dep.id, v }); }
    store.apply(ops);
  }
  function removeDep(d) { store.apply([{ c: "deposits", id: d.id, del: true }, ...list("tx").filter(t => t.depositId === d.id).map(t => ({ c: "tx", id: t.id, del: true }))]); }

  // One line: the deposit's estimated value from start to end, with today marked.
  function chart(box, d) {
    const W = 470, H = 190, L = 6, R = 12, top = 34, bot = 26, n = C.daysBetween(d.start, d.end), T = C.today(), now = Math.max(0, Math.min(n, C.daysBetween(d.start, T)));
    const val = i => depVal(d, C.addDays(d.start, i)), lo = d.principal, hi = Math.max(val(n), lo + .01);
    const x = i => L + (W - L - R) * i / n, y = v => H - bot - (H - top - bot) * (v - lo) / (hi - lo), step = Math.max(1, n / 240), P = [];
    for (let i = 0; i < n; i += step) P.push(Math.round(i)); P.push(n);
    const line = a => a.map((i, k) => (k ? "L" : "M") + x(i).toFixed(1) + " " + y(val(i)).toFixed(1)).join("");
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Estimated value grows from ${peso(lo)} to ${peso(val(n))}"><path d="M${L} ${H - bot}H${W - R}" style="stroke:var(--line)"/>
      <path d="${line(P)}" fill="none" style="stroke:var(--edge)" stroke-width="2" stroke-dasharray="4 4"/><path d="${line([...P.filter(i => i < now), now])}" fill="none" style="stroke:var(--accent)" stroke-width="2.5"/>
      <path class="cross" style="stroke:var(--soft);display:none"/><circle class="mark" cx="${x(now)}" cy="${y(val(now))}" r="6" fill="#FFC52E" style="stroke:var(--sheet)" stroke-width="2"/>
      <text x="${L}" y="${H - 8}">${day(d.start, 1)}</text><text x="${W - R}" y="${H - 8}" text-anchor="end">${day(d.end, 1)}</text></svg><div class="tip" aria-hidden="true"></div>`;
    const tip = box.querySelector(".tip"), cross = box.querySelector(".cross"), mark = box.querySelector(".mark");
    const at = (i, hover) => { const pct = x(i) / W * 100; tip.textContent = `${i === now ? "Today" : day(C.addDays(d.start, i), 1)}: ${peso(val(i))}`; const w = tip.offsetWidth / 2 / box.clientWidth * 100; tip.style.left = Math.max(w, Math.min(100 - w, pct)) + "%"; mark.setAttribute("cx", x(i)); mark.setAttribute("cy", y(val(i))); cross.style.display = hover ? "" : "none"; cross.setAttribute("d", `M${x(i)} ${top}V${H - bot}`); };
    at(now);
    box.onpointermove = e => { const r = box.getBoundingClientRect(); at(Math.max(0, Math.min(n, Math.round(((e.clientX - r.left) / r.width * W - L) / (W - L - R) * n))), true); };
    box.onpointerleave = () => at(now);
  }

  document.addEventListener("click", e => {
    const chef = e.target.closest(".chef");
    if (chef) { chef.classList.remove("hop"); void chef.getBoundingClientRect(); chef.classList.add("hop"); return; }
    const b = e.target.closest("[data-act]"); if (!b) return;
    if (dlg.contains(b)) dlg.close();
    ACT[b.dataset.act](b.dataset.id);
  });
  // Values grow by date, so refresh when the day changes, even if the page stays open.
  const tick = () => { if (data && !dlg.open && (shownDay !== C.today() || shownTime !== time())) { if (month === shownDay.slice(0, 7)) month = C.today().slice(0, 7); render(); } };
  setInterval(tick, 30000); document.addEventListener("visibilitychange", tick);
  addEventListener("online", render); addEventListener("offline", render);
  matchMedia("(max-width:860px)").addEventListener("change", render);

  // ---------- start ----------
  const onState = s => {
    offline = !!s.offline; email = s.email || "";
    if (!s.ready) { if (!navigator.onLine && !data) app.innerHTML = `<p class="loading">Connect to the internet to load your tracker on this device for the first time.</p>`; return; }
    data = s.data; render();
  };
  if (!window.IPON_CONFIG) { isPreview = true; store = Store.preview(onState); return; }
  const js = document.createElement("script"); js.src = "vendor/firebase.js";
  js.onerror = () => { app.innerHTML = `<p class="loading">The app could not finish loading. Check your connection, then reload this page.</p>`; };
  js.onload = () => {
    store = Store.live(window.IPON_CONFIG, {
      state: onState,
      signedOut(signIn) {
        data = null; welcomed = false;
        gate("Your money, for your eyes only", `<p>Sign in with the Gmail address you set up for this tracker.</p><p class="err" role="alert"></p><button class="btn main-btn" id="in">Sign in with Google</button>`);
        $("#in").onclick = () => signIn().catch(e => {
          const m = { "auth/popup-closed-by-user": "The sign-in window was closed. Try again when you are ready.", "auth/cancelled-popup-request": "", "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site, then try again.", "auth/operation-not-allowed": "Google sign-in is not turned on yet. Do step 2 in the guide.", "auth/configuration-not-found": "Google sign-in is not turned on yet. Do step 2 in the guide.", "auth/network-request-failed": "No connection. Check your internet, then try again." };
          const el = $(".gate .err"); if (el) el.textContent = m[e.code] ?? "Sign-in did not work (" + e.code + "). Try again.";
        });
      },
      fail(msg, signOut) { data = null; gate("Your tracker did not open", `<p>${esc(msg)}</p><button class="btn main-btn" id="out">Use a different account</button>`); $("#out").onclick = () => signOut().catch(e => toast(e.message)); },
      writeFailed(e) { toast("That entry was not saved (" + e.code + "). Reload the page and try again."); }
    });
  };
  document.head.append(js);
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
})();
