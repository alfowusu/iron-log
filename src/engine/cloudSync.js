// Personal Trainer — Firebase Cloud Sync (offline-first, cross-device)
// Data lives in Firestore at personal_trainer/{uid} in the civics128-sync-c64828 project,
// fully separate from the Civics 128 "couples" collection. localStorage stays primary:
// every change saves instantly on the phone, and cloud sync happens in the background.
(function (root) {
  var PT = root.PT = root.PT || {};

  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyAlBormKBOLPdz_dvyIGnQVbkOBpFI_UYU",
    authDomain: "civics128-sync-c64828.firebaseapp.com",
    projectId: "civics128-sync-c64828",
    storageBucket: "civics128-sync-c64828.firebasestorage.app",
    messagingSenderId: "240468996283",
    appId: "1:240468996283:web:39176834b39df792fef99e"
  };
  var COLLECTION = "personal_trainer";
  var META_KEY = "pt_cloud_sync_meta";      // { uid, lastSyncedAt, pending }
  var SEEN_KEY = "pt_cloud_sync_seen_ids";  // workout ids known on this device (to detect deletions)
  var TOMB_KEY = "pt_cloud_sync_tombstones"; // { workoutId: deletedAtISO }
  var DEBOUNCE_MS = 1500;
  var FOCUS_MIN_GAP_MS = 15000;

  function ls() { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch (e) { return null; } }
  function readJSON(key, fallback) {
    var s = ls(); if (!s) return fallback;
    try { var raw = s.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    var s = ls(); if (!s) return;
    try { if (val === null || val === undefined) s.removeItem(key); else s.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function clone(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
  function nowISO() { return new Date().toISOString(); }

  // ── PURE MERGE HELPERS ────────────────────────────────────────────────────
  function workoutIds(state) {
    return ((state && state.workouts) || []).map(function (w, i) { return w && w.id ? String(w.id) : fallbackWorkoutKey(w, i); });
  }
  function fallbackWorkoutKey(w, i) {
    if (!w) return "missing_" + i;
    return "noid_" + [w.date || "", w.dayKey || "", w.createdAt || ""].join("|");
  }
  function workoutTime(w) {
    return String((w && (w.createdAt || w.date)) || "");
  }
  function sortNewestFirst(list) {
    return list.slice().sort(function (a, b) {
      var d = String((b && b.date) || "").localeCompare(String((a && a.date) || ""));
      if (d !== 0) return d;
      return workoutTime(b).localeCompare(workoutTime(a));
    });
  }
  function hasLogs(state) {
    if (!state) return false;
    return ((state.workouts || []).length + (state.cardio || []).length + (state.bodyMetrics || []).length) > 0;
  }
  function stateStamp(state) {
    if (!state) return "";
    if (state.updatedAt) return String(state.updatedAt);
    var latest = "";
    (state.workouts || []).forEach(function (w) { var t = workoutTime(w); if (t > latest) latest = t; });
    return latest;
  }
  function stableKey(item) {
    try { return JSON.stringify(item); } catch (e) { return String(item); }
  }
  function unionBy(a, b, keyFn) {
    var out = [], seen = {};
    (a || []).concat(b || []).forEach(function (item, idx) {
      if (item === null || item === undefined) return;
      var k = keyFn(item, idx);
      if (seen[k]) return;
      seen[k] = true;
      out.push(clone(item));
    });
    return out;
  }
  // Object union: keys from both; on conflict, prefer the "newer" side, but never drop a non-empty value.
  function unionObj(newer, older) {
    var out = {};
    var o = isObj(older) ? older : {}, n = isObj(newer) ? newer : {};
    Object.keys(o).forEach(function (k) { out[k] = clone(o[k]); });
    Object.keys(n).forEach(function (k) {
      if (out[k] === undefined || out[k] === null || out[k] === "") out[k] = clone(n[k]);
      else if (n[k] !== undefined && n[k] !== null && n[k] !== "") out[k] = clone(n[k]);
    });
    return out;
  }
  function mergeTombstones(a, b) {
    var out = {};
    [a, b].forEach(function (t) {
      if (!isObj(t)) return;
      Object.keys(t).forEach(function (id) {
        if (!out[id] || String(t[id]) > String(out[id])) out[id] = t[id];
      });
    });
    return out;
  }

  /**
   * Safe, non-destructive merge of this device's state with the cloud copy.
   * Returns { state, source, localChanged, cloudChanged }.
   *  - local has logs, cloud empty  -> keep local (upload)
   *  - cloud has logs, local empty  -> take cloud (hydrate new phone)
   *  - both have logs               -> union workouts by id, union notes/custom/etc.
   * Workouts the user deleted on any device are remembered in deletedWorkoutIds and stay deleted.
   */
  function mergeCloudState(localState, cloudState) {
    var local = localState ? clone(localState) : null;
    var cloud = cloudState ? clone(cloudState) : null;
    if (!local && !cloud) return { state: null, source: "none", localChanged: false, cloudChanged: false };
    if (!cloud) return { state: local, source: "local-only", localChanged: false, cloudChanged: true };
    if (!local) return { state: cloud, source: "cloud-only", localChanged: true, cloudChanged: false };

    var localLogs = hasLogs(local), cloudLogs = hasLogs(cloud);
    var tomb = mergeTombstones(local.deletedWorkoutIds, cloud.deletedWorkoutIds);
    var localStamp = stateStamp(local), cloudStamp = stateStamp(cloud);
    var cloudNewer = cloudStamp > localStamp;
    var newer = cloudNewer ? cloud : local;
    var older = cloudNewer ? local : cloud;

    var merged;
    var source;
    if (localLogs && !cloudLogs && !hasLogs(cloud)) {
      merged = clone(local);
      source = "local-only";
      // keep cloud-side notes/custom exercises if any exist
      merged.exerciseNotes = unionObj(local.exerciseNotes, cloud.exerciseNotes);
      merged.customExercises = unionObj(local.customExercises, cloud.customExercises);
    } else if (cloudLogs && !localLogs) {
      merged = clone(cloud);
      source = "cloud-only";
      merged.exerciseNotes = unionObj(cloud.exerciseNotes, local.exerciseNotes);
      merged.customExercises = unionObj(cloud.customExercises, local.customExercises);
      merged.exerciseSwaps = unionObj(cloud.exerciseSwaps, local.exerciseSwaps);
      // A fresh phone may already have picked a theme; keep local appearance choices only if cloud has none.
      if (local.profile && cloud.profile) {
        if (!cloud.profile.theme && local.profile.theme) merged.profile.theme = local.profile.theme;
      }
      if (local.onboarded) merged.onboarded = true;
    } else {
      source = "merged";
      merged = clone(newer);
      // Profile & block metadata: start from the more recently updated side.
      merged.profile = Object.assign({}, clone(older.profile) || {}, clone(newer.profile) || {});
      merged.onboarded = !!(local.onboarded || cloud.onboarded);

      var byId = {};
      var order = [];
      function addWorkouts(list, prefer) {
        (list || []).forEach(function (w, i) {
          var k = w && w.id ? String(w.id) : fallbackWorkoutKey(w, i);
          if (!byId[k]) { byId[k] = clone(w); order.push(k); }
          else if (prefer) {
            // Same id on both devices: keep the copy with more logged sets, else the newer side.
            var a = countSets(byId[k]), b = countSets(w);
            if (b > a) byId[k] = clone(w);
          }
        });
      }
      addWorkouts(newer.workouts, false);
      addWorkouts(older.workouts, true);
      merged.workouts = order.map(function (k) { return byId[k]; });

      merged.cardio = unionBy(newer.cardio, older.cardio, function (c, i) { return c.id ? "id:" + c.id : "k:" + stableKey(c); });
      merged.bodyMetrics = unionBy(newer.bodyMetrics, older.bodyMetrics, function (b) { return b.date ? "d:" + b.date : stableKey(b); })
        .sort(function (a, b) { return String(a.date || "").localeCompare(String(b.date || "")); });
      merged.painFlags = unionBy(newer.painFlags, older.painFlags, function (f, i) { return f.id ? "id:" + f.id : stableKey(f); });
      merged.exerciseNotes = unionObj(newer.exerciseNotes, older.exerciseNotes);
      merged.customExercises = unionObj(newer.customExercises, older.customExercises);
      merged.exerciseSwaps = unionObj(newer.exerciseSwaps, older.exerciseSwaps);
      merged.dismissedCoachHints = unionObj(newer.dismissedCoachHints, older.dismissedCoachHints);
      var na = newer.coachingAdaptations || {}, oa = older.coachingAdaptations || {};
      merged.coachingAdaptations = {
        stepDowns: unionObj(na.stepDowns, oa.stepDowns),
        reintroductions: unionObj(na.reintroductions, oa.reintroductions),
        dismissedExposure: unionObj(na.dismissedExposure, oa.dismissedExposure),
        dismissedStepDowns: unionObj(na.dismissedStepDowns, oa.dismissedStepDowns)
      };
      // patternProgress & prs are recomputed from the merged workout list below.
      merged.patternProgress = unionObj(newer.patternProgress, older.patternProgress);
      merged.prs = unionBy(newer.prs, older.prs, function (p) { return stableKey([p.date, p.exerciseName, p.weight, p.reps]); });
    }

    // Apply deletions remembered on either device.
    var tombIds = Object.keys(tomb);
    if (tombIds.length) {
      merged.deletedWorkoutIds = tomb;
      merged.workouts = (merged.workouts || []).filter(function (w, i) {
        var k = w && w.id ? String(w.id) : fallbackWorkoutKey(w, i);
        return !tomb[k];
      });
    }
    merged.workouts = sortNewestFirst(merged.workouts || []);

    var workoutsDiffer = JSON.stringify(sortNewestFirst(local.workouts || []).map(function (w) { return w.id; })) !==
      JSON.stringify(merged.workouts.map(function (w) { return w.id; }));
    if ((source === "merged" || tombIds.length) && workoutsDiffer && typeof PT.rebuildMergedState === "function") {
      try {
        var keepOrder = merged.workouts;
        var rebuilt = PT.rebuildMergedState(merged);
        rebuilt.workouts = keepOrder;
        merged = rebuilt;
      } catch (e) {}
    }

    var localChanged = !sameState(local, merged);
    var cloudChanged = !sameState(cloud, merged);
    return { state: merged, source: source, localChanged: localChanged, cloudChanged: cloudChanged };
  }

  function countSets(w) {
    var n = 0;
    ((w && w.exercises) || []).forEach(function (ex) { n += ((ex && ex.sets) || []).length; });
    return n;
  }
  function sameState(a, b) {
    if (!a || !b) return a === b;
    var x = clone(a), y = clone(b);
    delete x.updatedAt; delete y.updatedAt;
    x.workouts = sortNewestFirst(x.workouts || []);
    y.workouts = sortNewestFirst(y.workouts || []);
    return JSON.stringify(x) === JSON.stringify(y);
  }

  // ── DELETION TRACKING (so a deleted workout doesn't come back from another device) ──
  function noteLocalSave(state) {
    var ids = workoutIds(state);
    var seen = readJSON(SEEN_KEY, null);
    if (Array.isArray(seen)) {
      var present = {};
      ids.forEach(function (id) { present[id] = true; });
      var tomb = readJSON(TOMB_KEY, {}) || {};
      var changed = false;
      seen.forEach(function (id) {
        if (!present[id] && !tomb[id]) { tomb[id] = nowISO(); changed = true; }
      });
      // A workout that exists again (e.g. re-imported) is no longer deleted.
      ids.forEach(function (id) { if (tomb[id] && !(state.deletedWorkoutIds && state.deletedWorkoutIds[id])) { delete tomb[id]; changed = true; } });
      if (changed) writeJSON(TOMB_KEY, tomb);
    }
    writeJSON(SEEN_KEY, ids);
  }
  function attachTombstones(state) {
    var tomb = readJSON(TOMB_KEY, {}) || {};
    var mergedT = mergeTombstones(state.deletedWorkoutIds, tomb);
    var out = clone(state);
    if (Object.keys(mergedT).length) out.deletedWorkoutIds = mergedT;
    return out;
  }
  function rememberTombstones(state) {
    if (state && isObj(state.deletedWorkoutIds)) writeJSON(TOMB_KEY, state.deletedWorkoutIds);
    writeJSON(SEEN_KEY, workoutIds(state));
  }

  // ── RUNTIME SYNC ──────────────────────────────────────────────────────────
  var status = {
    available: false,
    signedIn: false,
    email: "",
    uid: "",
    phase: "signed-out", // signed-out | syncing | synced | offline | error
    lastSyncedAt: (readJSON(META_KEY, {}) || {}).lastSyncedAt || null,
    error: "",
    message: ""
  };
  var listeners = [];
  var remoteHandlers = [];
  var auth = null, db = null;
  var currentUser = null;
  var debounceTimer = null;
  var syncing = false;
  var rerun = false;
  var applyingRemote = false;
  var lastFocusPull = 0;
  var unsubSnapshot = null;
  var getLocalState = function () { return PT.loadState(); };

  function emit() {
    var snap = getStatus();
    listeners.forEach(function (fn) { try { fn(snap); } catch (e) {} });
  }
  function setStatus(patch) {
    Object.keys(patch).forEach(function (k) { status[k] = patch[k]; });
    emit();
  }
  function getStatus() {
    var s = {};
    Object.keys(status).forEach(function (k) { s[k] = status[k]; });
    s.online = typeof navigator === "undefined" || navigator.onLine !== false;
    return s;
  }
  function subscribe(fn) {
    listeners.push(fn);
    return function () { listeners = listeners.filter(function (f) { return f !== fn; }); };
  }
  function onRemoteState(fn) { remoteHandlers.push(fn); }

  function friendlyError(err) {
    var code = (err && err.code) || "";
    var map = {
      "auth/invalid-email": "That email address doesn't look right.",
      "auth/missing-email": "Please enter your email.",
      "auth/missing-password": "Please enter your password.",
      "auth/weak-password": "Password needs at least 6 characters.",
      "auth/email-already-in-use": "An account with this email already exists. Switch to Sign In.",
      "auth/user-not-found": "No account found with that email. Try Create Account.",
      "auth/wrong-password": "Incorrect password. Try again or tap Forgot password.",
      "auth/invalid-credential": "Email or password is incorrect. Try again or tap Forgot password.",
      "auth/invalid-login-credentials": "Email or password is incorrect. Try again or tap Forgot password.",
      "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
      "auth/network-request-failed": "No internet connection. Your workouts are still saved on this phone.",
      "auth/operation-not-allowed": "This sign-in method isn't enabled yet in Firebase. Email/Password or Google needs to be turned on in Firebase Console → Authentication → Sign-in method.",
      "auth/admin-restricted-operation": "This sign-in method isn't enabled yet in Firebase Console → Authentication.",
      "auth/unauthorized-domain": "This website isn't on the Firebase authorized domains list yet. Add alfowusu.github.io in Firebase Console → Authentication → Settings → Authorized domains.",
      "auth/popup-blocked": "The Google sign-in popup was blocked. Try again, or use Email & Password.",
      "auth/popup-closed-by-user": "Google sign-in was closed before finishing.",
      "auth/cancelled-popup-request": "Google sign-in was cancelled.",
      "auth/account-exists-with-different-credential": "This email already uses a different sign-in method. Try Email & Password instead.",
      "auth/user-disabled": "This account has been disabled.",
      "permission-denied": "Cloud sync was blocked by database permissions. The Personal Trainer security rules may need publishing."
    };
    if (map[code]) return map[code];
    if (/referer|permission-denied-on-the-service/i.test(code + " " + ((err && err.message) || ""))) return "Cloud sync is only allowed from the live app at alfowusu.github.io. Your workouts are still saved on this phone.";
    if (/PERMISSION_DENIED|permission/i.test((err && err.message) || "")) return map["permission-denied"];
    return (err && err.message) ? String(err.message).replace(/^Firebase:\s*/, "") : "Something went wrong. Please try again.";
  }

  function docRef(uid) { return db.collection(COLLECTION).doc(uid); }

  function parseCloudDoc(snap) {
    if (!snap || !snap.exists) return null;
    var d = snap.data() || {};
    if (typeof d.stateJson === "string") {
      try { return JSON.parse(d.stateJson); } catch (e) { return null; }
    }
    if (d.state && typeof d.state === "object") return d.state;
    return null;
  }

  function payloadFor(state, uid) {
    var copy = clone(state);
    return {
      stateJson: JSON.stringify(copy),
      updatedAt: Date.now(),
      schema: 1,
      device: (typeof navigator !== "undefined" && /iPhone|iPad/.test(navigator.userAgent)) ? "ios" : "web"
    };
  }

  function applyToLocal(state) {
    applyingRemote = true;
    try {
      rememberTombstones(state);
      PT.saveState(state);
    } finally {
      applyingRemote = false;
    }
    remoteHandlers.forEach(function (fn) { try { fn(clone(state)); } catch (e) {} });
  }

  // Pull cloud, merge with local, write back if needed. Safe to call any time.
  function syncNow(reason) {
    if (!currentUser || !db) return Promise.resolve({ ok: false, reason: "signed-out" });
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setStatus({ phase: "offline" });
      return Promise.resolve({ ok: false, reason: "offline" });
    }
    if (syncing) { rerun = true; return Promise.resolve({ ok: false, reason: "busy" }); }
    syncing = true;
    setStatus({ phase: "syncing", error: "" });
    var uid = currentUser.uid;
    var ref = docRef(uid);
    var result = { ok: true };

    var run = db.runTransaction(function (tx) {
      return tx.get(ref).then(function (snap) {
        var cloud = parseCloudDoc(snap);
        var local = attachTombstones(getLocalState());
        var m = mergeCloudState(local, cloud);
        if (m.state && m.cloudChanged) tx.set(ref, payloadFor(m.state, uid));
        return m;
      });
    }).then(function (m) {
      if (m && m.state && m.localChanged) applyToLocal(m.state);
      else if (m && m.state) rememberTombstones(m.state);
      var t = Date.now();
      writeJSON(META_KEY, { uid: uid, lastSyncedAt: t, pending: false });
      setStatus({ phase: "synced", lastSyncedAt: t, error: "" });
      return result;
    }).catch(function (err) {
      var offline = (typeof navigator !== "undefined" && navigator.onLine === false) || /unavailable|offline|network/i.test((err && (err.code + " " + err.message)) || "");
      writeJSON(META_KEY, Object.assign({}, readJSON(META_KEY, {}) || {}, { pending: true }));
      setStatus({ phase: offline ? "offline" : "error", error: offline ? "" : friendlyError(err) });
      return { ok: false, reason: offline ? "offline" : "error", error: err };
    }).then(function (r) {
      syncing = false;
      if (rerun) { rerun = false; return syncNow("rerun"); }
      return r;
    });
    return run;
  }

  function scheduleSync() {
    if (!currentUser) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    writeJSON(META_KEY, Object.assign({}, readJSON(META_KEY, {}) || {}, { pending: true }));
    if (status.phase === "synced") setStatus({ phase: "syncing" });
    debounceTimer = setTimeout(function () {
      debounceTimer = null;
      syncNow("local-change");
    }, DEBOUNCE_MS);
  }

  // Called by storage.saveState after every local save.
  function onLocalSave(state) {
    if (applyingRemote) return;
    try { noteLocalSave(state); } catch (e) {}
    if (currentUser) scheduleSync();
  }

  function handleUser(user) {
    if (unsubSnapshot) { try { unsubSnapshot(); } catch (e) {} unsubSnapshot = null; }
    if (user && user.isAnonymous) {
      // Never sync Personal Trainer data into an anonymous session.
      currentUser = null;
      setStatus({ signedIn: false, email: "", uid: "", phase: "signed-out" });
      return;
    }
    currentUser = user || null;
    if (!user) {
      setStatus({ signedIn: false, email: "", uid: "", phase: "signed-out", error: "" });
      return;
    }
    setStatus({ signedIn: true, email: user.email || user.displayName || "Signed in", uid: user.uid, phase: "syncing", error: "" });
    syncNow("sign-in");
    try {
      unsubSnapshot = docRef(user.uid).onSnapshot({ includeMetadataChanges: false }, function (snap) {
        if (syncing || !snap || snap.metadata.hasPendingWrites || !snap.exists) return;
        var cloud = parseCloudDoc(snap);
        if (!cloud) return;
        var local = attachTombstones(getLocalState());
        var m = mergeCloudState(local, cloud);
        if (m.localChanged) applyToLocal(m.state);
        if (m.cloudChanged) scheduleSync();
        if (!m.cloudChanged) {
          var t = Date.now();
          writeJSON(META_KEY, { uid: user.uid, lastSyncedAt: t, pending: false });
          setStatus({ phase: "synced", lastSyncedAt: t });
        }
      }, function () {});
    } catch (e) {}
  }

  function pullOnFocus() {
    if (!currentUser) return;
    var t = Date.now();
    if (t - lastFocusPull < FOCUS_MIN_GAP_MS) return;
    lastFocusPull = t;
    syncNow("focus");
  }

  function init(opts) {
    if (opts && typeof opts.getLocalState === "function") getLocalState = opts.getLocalState;
    if (typeof window === "undefined") return;
    var fb = root.firebase;
    if (!fb || !fb.initializeApp || !fb.auth || !fb.firestore) {
      setStatus({ available: false });
      return;
    }
    try {
      if (!fb.apps || !fb.apps.length) fb.initializeApp(FIREBASE_CONFIG);
      auth = fb.auth();
      db = fb.firestore();
      try { auth.setPersistence(fb.auth.Auth.Persistence.LOCAL); } catch (e) {}
      setStatus({ available: true });
      auth.getRedirectResult().catch(function (err) {
        if (err && err.code && err.code !== "auth/no-auth-event") setStatus({ error: friendlyError(err) });
      });
      auth.onAuthStateChanged(handleUser);
    } catch (e) {
      setStatus({ available: false, error: friendlyError(e) });
      return;
    }
    window.addEventListener("online", function () { if (currentUser) syncNow("online"); });
    window.addEventListener("offline", function () { if (currentUser) setStatus({ phase: "offline" }); });
    window.addEventListener("focus", pullOnFocus);
    window.addEventListener("pageshow", pullOnFocus);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") pullOnFocus();
      else if (currentUser && debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; syncNow("background"); }
    });
  }

  function requireAuth() {
    if (!auth) return Promise.reject({ code: "unavailable", message: "Cloud sync isn't available right now. Your workouts are still saved on this phone." });
    return Promise.resolve(auth);
  }

  function signInEmail(email, password) {
    setStatus({ error: "", message: "" });
    return requireAuth().then(function (a) { return a.signInWithEmailAndPassword(String(email || "").trim(), password || ""); })
      .catch(function (err) { setStatus({ error: friendlyError(err) }); throw err; });
  }
  function createAccount(email, password) {
    setStatus({ error: "", message: "" });
    return requireAuth().then(function (a) { return a.createUserWithEmailAndPassword(String(email || "").trim(), password || ""); })
      .catch(function (err) { setStatus({ error: friendlyError(err) }); throw err; });
  }
  function resetPassword(email) {
    setStatus({ error: "", message: "" });
    return requireAuth().then(function (a) { return a.sendPasswordResetEmail(String(email || "").trim()); })
      .then(function () { setStatus({ message: "Password reset email sent. Check your inbox (and spam)." }); })
      .catch(function (err) { setStatus({ error: friendlyError(err) }); throw err; });
  }
  function signInGoogle() {
    setStatus({ error: "", message: "" });
    return requireAuth().then(function (a) {
      var provider = new root.firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      return a.signInWithPopup(provider).catch(function (err) {
        var code = (err && err.code) || "";
        if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment" ||
            code === "auth/web-storage-unsupported" || code === "auth/popup-closed-by-user" && isStandalone()) {
          return a.signInWithRedirect(provider);
        }
        throw err;
      });
    }).catch(function (err) { setStatus({ error: friendlyError(err) }); throw err; });
  }
  function isStandalone() {
    try {
      return (window.navigator && window.navigator.standalone === true) ||
        (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
    } catch (e) { return false; }
  }
  function signOut() {
    if (!auth) return Promise.resolve();
    if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
    return auth.signOut();
  }

  function describeStatus(s) {
    s = s || status;
    if (!s.signedIn) return "Not signed in";
    if (s.phase === "syncing") return "Syncing…";
    if (s.phase === "offline" || s.online === false) return "Offline — saved locally";
    if (s.phase === "error") return "Sync issue — saved locally";
    if (!s.lastSyncedAt) return "Synced";
    var diff = Date.now() - s.lastSyncedAt;
    if (diff < 60000) return "Synced just now";
    if (diff < 3600000) return "Synced " + Math.round(diff / 60000) + " min ago";
    if (diff < 86400000) return "Synced " + Math.round(diff / 3600000) + " hr ago";
    return "Synced " + new Date(s.lastSyncedAt).toLocaleDateString();
  }

  PT.cloudSync = {
    FIREBASE_CONFIG: FIREBASE_CONFIG,
    mergeCloudState: mergeCloudState,
    init: init,
    syncNow: syncNow,
    onLocalSave: onLocalSave,
    subscribe: subscribe,
    onRemoteState: onRemoteState,
    getStatus: getStatus,
    describeStatus: describeStatus,
    signInEmail: signInEmail,
    createAccount: createAccount,
    resetPassword: resetPassword,
    signInGoogle: signInGoogle,
    signOut: signOut,
    friendlyError: friendlyError
  };
  PT.mergeCloudState = mergeCloudState;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { mergeCloudState: mergeCloudState, describeStatus: describeStatus, friendlyError: friendlyError };
  }
})(typeof window !== "undefined" ? window : globalThis);
