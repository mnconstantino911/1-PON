/* All money math lives here. Dates are "YYYY-MM-DD" strings in local time. */
(function (root) {
  "use strict";
  const DAY = 86400000;
  const utc = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  const str = ms => new Date(ms).toISOString().slice(0, 10);
  const today = () => { const n = new Date(); return str(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); };
  const addDays = (s, n) => str(utc(s) + n * DAY);
  const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;

  function addMonths(s, n, anchorDay) {
    const [y, m, d] = s.split("-").map(Number);
    const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
    return str(Date.UTC(y, m - 1 + n, Math.min(anchorDay || d, last)));
  }

  /* Next due date. anchorDay keeps "every 31st" on the 31st after a short month. */
  function nextDate(s, freq, anchorDay) {
    switch (freq) {
      case "weekly": return addDays(s, 7);
      case "biweekly": return addDays(s, 14);
      case "monthly": return addMonths(s, 1, anchorDay);
      case "quarterly": return addMonths(s, 3, anchorDay);
      case "yearly": return addMonths(s, 12, anchorDay);
      default: return null;
    }
  }

  /* Estimated value of a time deposit on a date, after tax. Stops growing at maturity.
     d: { principal, rate (% a year), tax (%), start, end, pay: "maturity" | "monthly" | "daily" | "calendar",
          topups: [{ id, date, amount, from }] } */
  function depositValue(d, on) {
    const tops = (d.topups || []).filter(t => t.date <= on);
    if (d.pay === "calendar") return calendarValue(d, tops, on);
    return tops.reduce((n, t) => n + pieceValue({ ...d, principal: t.amount, start: t.date }, on), pieceValue(d, on));
  }

  /* Interest on each day's closing balance, added on the 1st of the next month after tax.
     Between those dates the value includes what has been earned but not added yet. */
  function calendarValue(d, tops, on) {
    const end = on < d.end ? on : d.end, add = {};
    for (const t of tops) add[t.date] = (add[t.date] || 0) + t.amount;
    let bal = d.principal + (add[d.start] || 0), gross = 0;
    for (let day = d.start; day < end;) {
      gross += bal * d.rate / 100 / 365;
      day = addDays(day, 1);
      if (day.endsWith("-01")) { const g = r2(gross); bal = r2(bal + g - r2(g * d.tax / 100)); gross = 0; }
      bal += add[day] || 0;
    }
    return bal + gross * (1 - d.tax / 100);
  }

  /* Money put in up to a date, without interest. */
  const putIn = (d, on) => r2((d.topups || []).filter(t => t.date <= on).reduce((n, t) => n + t.amount, d.principal));

  function pieceValue(d, on) {
    const end = on < d.end ? on : d.end;
    const days = Math.max(0, daysBetween(d.start, end));
    const r = (d.rate / 100) * (1 - d.tax / 100);
    if (d.pay === "daily") return d.principal * Math.pow(1 + r / 365, days);
    if (d.pay === "monthly") {
      const anchor = Number(d.start.slice(8));
      let bal = d.principal, at = d.start, i = 1;
      for (;;) {
        const nx = addMonths(d.start, i++, anchor);
        if (nx > end) break;
        bal *= 1 + r * daysBetween(at, nx) / 365;
        at = nx;
      }
      return bal * (1 + r * Math.max(0, daysBetween(at, end)) / 365);
    }
    return d.principal * (1 + r * days / 365);
  }

  /* How one transaction changes one bank. */
  function effect(t, id) {
    let n = 0;
    if (t.to === id) n += t.amount;      // adjust entries use a signed amount with "to"
    if (t.from === id) n -= t.amount;
    return n;
  }

  /* Bank balance at the end of a date, plus estimated interest if the bank pays any.
     Interest earned on a day is credited the next day and then earns too.
     a: { id, opening, openDate, tax, rates: [{ from, rate }] } */
  function account(a, txs, on) {
    const moves = {};
    let bal = a.opening, interest = 0;
    for (const t of txs) {
      if (t.date > on) continue;
      const e = effect(t, a.id);
      if (e) moves[t.date] = (moves[t.date] || 0) + e;
    }
    const rates = (a.rates || []).slice().sort((x, y) => x.from < y.from ? -1 : 1);
    if (!rates.some(r => r.rate > 0)) {
      for (const k in moves) bal += moves[k];
      return { balance: bal, interest: 0 };
    }
    for (const k in moves) if (k < a.openDate) bal += moves[k];
    const net = 1 - (a.tax || 0) / 100;
    let credit = 0, ri = -1;
    for (let d = a.openDate; d <= on; d = addDays(d, 1)) {
      bal += credit; interest += credit;
      bal += moves[d] || 0;
      while (ri + 1 < rates.length && rates[ri + 1].from <= d) ri++;
      credit = ri >= 0 ? Math.max(0, bal) * rates[ri].rate / 100 / 365 * net : 0;
    }
    return { balance: bal, interest };
  }

  const weekStart = s => addDays(s, -((new Date(utc(s)).getUTCDay() + 6) % 7)); // Monday

  /* What to set aside each week to reach a goal by its date. */
  function goalPace(g, on) {
    const left = Math.max(0, r2(g.target - g.saved));
    if (!left) return { left: 0, weekly: 0, late: false };
    if (!g.date) return { left, weekly: null, late: false };
    const days = daysBetween(on, g.date);
    if (days <= 0) return { left, weekly: left, late: true };
    return { left, weekly: Math.ceil(left / Math.max(1, Math.ceil(days / 7)) * 100) / 100, late: false };
  }

  const api = { today, addDays, addMonths, daysBetween, r2, nextDate, depositValue, putIn, effect, account, weekStart, goalPace };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Calc = api;
})(this);
