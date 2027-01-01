/* Where records are kept. Firebase when set up, sample data in preview. */
(function () {
  "use strict";
  const COLS = ["accounts", "tx", "deposits", "goals", "dues", "settings"];
  const blank = () => Object.fromEntries(COLS.map(c => [c, {}]));

  function preview(onState) {
    const T = Calc.today(), D = n => Calc.addDays(T, n), s = blank();
    const put = (c, id, v) => { s[c][id] = { id, ...v }; };
    const open = D(-40);
    [["landbank", "Landbank", "Scholarship arrives here", 21000, "#7A5AA8", 0], ["maya", "Maya", "Main savings, locked", 0, "#3F9360", 0],
      ["maribank", "Maribank", "Backup savings, try not to touch", 8000, "#D9772B", 3.75], ["metrobank", "Metrobank", "Backup savings, can withdraw", 5500, "#3E7CB8", 0],
      ["gcash", "GCash", "Everyday spending", 1800, "#C8473F", 0]]
      .forEach(([id, name, role, opening, color, rate], i) => put("accounts", id, { name, role, opening, color, openDate: open, tax: 20, rates: rate ? [{ from: open, rate }] : [], order: i }));
    put("deposits", "d1", { bank: "maya", name: "Laptop fund", principal: 12000, rate: 5, tax: 20, start: D(-35), end: D(145), pay: "maturity", status: "active", source: "landbank" });
    put("deposits", "d2", { bank: "maribank", name: "Six months", principal: 5000, rate: 3.75, tax: 20, start: D(-120), end: D(60), pay: "maturity", status: "active", source: "" });
    const tx = [["lock", -35, 12000, "landbank", null, "", { depositId: "d1" }, "lock-d1"], ["transfer", -33, 3000, "landbank", "gcash", ""], ["expense", -12, 420, "gcash", null, "School"],
      ["expense", -6, 185, "gcash", null, "Food"], ["expense", -2, 64, "gcash", null, "Transport"], ["expense", -1, 150, "gcash", null, "Food"], ["expense", 0, 120, "gcash", null, "Food"], ["income", -5, 2000, null, "gcash", "Allowance"]];
    tx.forEach(([type, d, amount, from, to, category, x, id], i) => put("tx", id || "t" + i, { type, date: D(d), amount, from, to, category, note: "", created: i, ...x }));
    put("goals", "g1", { name: "Siargao trip", target: 15000, saved: 6900, date: D(150), main: true });
    put("goals", "g2", { name: "New headphones", target: 3500, saved: 900, date: D(80), main: false });
    put("dues", "u1", { kind: "pay", name: "Family savings", amount: 500, freq: "monthly", next: D(2), anchor: Number(D(2).slice(8)), remind: 3, from: "gcash", to: "", category: "Family savings" });
    put("dues", "u2", { kind: "pay", name: "Co-op contribution", amount: 300, freq: "monthly", next: D(12), anchor: Number(D(12).slice(8)), remind: 3, from: "landbank", to: "", category: "Co-op" });
    put("dues", "u3", { kind: "save", name: "Weekly savings", amount: 250, freq: "weekly", next: D(5), anchor: 1, remind: 1, from: "landbank", to: "metrobank", category: "" });
    put("settings", "main", { allowance: 1500, pet: "Tarsi" });
    const emit = () => onState({ ready: true, data: s });
    queueMicrotask(emit);
    return { apply(ops) { for (const o of ops) o.del ? delete s[o.c][o.id] : put(o.c, o.id, o.v); emit(); }, signOut: null };
  }

  /* cb: { signedOut(signIn), state({ ready, data }), fail(message, signOut) } */
  function live(config, cb) {
    const app = FB.initializeApp(config), auth = FB.getAuth(app);
    const db = FB.initializeFirestore(app, { localCache: FB.persistentLocalCache({ tabManager: FB.persistentMultipleTabManager() }) });
    let stops = [], data = blank(), got = {}, seen = {}, uid = null;
    const ref = (c, id) => FB.doc(db, "users", uid, c, id);
    const stop = () => { stops.forEach(f => f()); stops = []; data = blank(); got = {}; seen = {}; };
    const signIn = () => { const p = new FB.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" }); return FB.signInWithPopup(auth, p); };
    async function signOut() {
      if (!navigator.onLine) throw new Error("Connect to the internet before signing out, so your latest entries are saved.");
      const saved = await Promise.race([FB.waitForPendingWrites(db).then(() => true), new Promise(r => setTimeout(r, 8000, false))]);
      if (!saved) throw new Error("Some entries are still saving. Try again in a moment.");
      stop();
      await FB.signOut(auth);
      try { await FB.terminate(db); await FB.clearIndexedDbPersistence(db); } catch (e) { /* another tab is still open */ }
      location.reload();
    }
    FB.onAuthStateChanged(auth, user => {
      stop();
      if (!user) { uid = null; cb.signedOut(signIn); return; }
      uid = user.uid;
      for (const c of COLS) {
        stops.push(FB.onSnapshot(FB.collection(db, "users", uid, c), { includeMetadataChanges: true }, snap => {
          const next = {};
          snap.forEach(d => { next[d.id] = { ...d.data(), id: d.id }; });
          const first = !got[c];
          seen[c] = true;
          const changed = snap.docChanges().length > 0;
          data[c] = next;
          // An empty result from this device's copy is not proof that nothing is stored.
          got[c] = !(snap.metadata.fromCache && snap.empty);
          if (first || changed) cb.state({ ready: !!got.accounts && COLS.every(k => seen[k]), offline: snap.metadata.fromCache, data, email: user.email });
        }, err => {
          stop();
          cb.fail(err.code === "permission-denied"
            ? `${user.email} does not have access to this tracker. Sign in with the Gmail address you entered during setup. If that is this address, run the setup again and check its spelling.`
            : err.code === "not-found" ? "The database has not been created yet. Do step 3 in the guide, then reload this page."
            : "Could not load your records (" + err.code + "). Check your connection, then reload this page.", signOut);
        }));
      }
    });
    return {
      signOut,
      apply(ops) {
        const b = FB.writeBatch(db);
        for (const o of ops) { if (o.del) b.delete(ref(o.c, o.id)); else { const v = { ...o.v }; delete v.id; b.set(ref(o.c, o.id), v); } }
        // Not awaited: offline, this only settles once the device reconnects.
        b.commit().catch(e => cb.writeFailed(e));
      }
    };
  }
  window.Store = { preview, live };
})();
