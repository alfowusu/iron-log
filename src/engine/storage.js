// Personal Trainer — Offline-First Storage, Legacy ig_* Migration, Export/Import & GitHub Fallback Sync
(function (root) {
  var PT = root.PT = root.PT || {};
  var progLib = (typeof require !== "undefined" && !PT.createDefaultState) ? require("./program.js") : PT;

  var STORAGE_KEY = "pt_v2_state";
  var GH_TOKEN_KEY = "pt_gh_token";
  var GH_META_KEY = "pt_cloud";
  var GH_REPO_DEFAULT = "alfowusu/trainer-data";

  function safeParse(raw, fallback) {
    try { return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }

  // Map legacy Iron Log exercise IDs to new unified movement patterns
  var LEGACY_PATTERN_MAP = {
    l1: "squat", l2: "squat", l3: "squat", l4: "squat", l12: "squat",
    b1: "hinge", b2: "hinge", l6: "hinge", l7: "hinge",
    c1: "horizontal_push", c2: "horizontal_push", c3: "horizontal_push", c4: "horizontal_push", c5: "horizontal_push", c12: "horizontal_push",
    s1: "vertical_push", s2: "vertical_push", s3: "vertical_push",
    b3: "horizontal_pull", b4: "horizontal_pull", b5: "horizontal_pull", b9: "horizontal_pull",
    b6: "vertical_pull", b7: "vertical_pull",
    l8: "lunge", l13: "lunge"
  };

  function migrateLegacyData(ls) {
    if (!ls) return null;
    var h = safeParse(ls.getItem("ig_h6"), null);
    var w = safeParse(ls.getItem("ig_w5"), null);
    var s = safeParse(ls.getItem("ig_s6"), null);
    var cardio = safeParse(ls.getItem("ig_cardio"), null);
    var meas = safeParse(ls.getItem("ig_meas"), null);
    var wkTarget = safeParse(ls.getItem("ig_wk_target"), null);
    var loc = safeParse(ls.getItem("ig_l3"), null);
    var diff = safeParse(ls.getItem("ig_d3"), null);

    var hasAny = (h && Object.keys(h).length > 0) || (w && Object.keys(w).length > 0) ||
                 (s && ((s.body && s.body.length) || (s.prs && s.prs.length))) ||
                 (cardio && cardio.length > 0) || (meas && meas.length > 0);
    if (!hasAny) return null;

    var state = progLib.createDefaultState();
    state.onboarded = true;
    state.migratedFromLegacy = true;

    if (typeof wkTarget === "number" && wkTarget >= 2 && wkTarget <= 4) {
      state.profile.weeklyTarget = wkTarget;
    }
    if (loc === "home" || loc === "gym") {
      state.profile.defaultLocation = loc;
    }
    if (diff === "beginner" || diff === "intermediate") {
      state.profile.experience = diff === "intermediate" ? "intermediate" : "returning";
    }

    // Migrate weights -> patternProgress
    if (w && typeof w === "object") {
      Object.keys(w).forEach(function (exId) {
        var pat = LEGACY_PATTERN_MAP[exId];
        var val = Number(w[exId]);
        if (pat && val > 0) {
          var cur = state.patternProgress[pat] || { history: [] };
          if (!cur.gymWeight || val > cur.gymWeight) {
            cur.gymWeight = val;
            cur.calibrated = true;
          }
          state.patternProgress[pat] = cur;
        }
      });
    }

    // Migrate completed workouts
    if (h && typeof h === "object") {
      var days = Object.keys(h).filter(function (d) { return h[d] && h[d].status === "done"; }).sort();
      var seq = ["A", "B", "C"];
      days.forEach(function (d, idx) {
        var ent = h[d];
        var dayKey = seq[idx % 3];
        state.workouts.push({
          id: "mig_" + d,
          date: d,
          dayKey: dayKey,
          location: ent.locKey === "home" ? "home" : "gym",
          readiness: "normal",
          blockNumber: 1,
          blockWeek: 1,
          reEntry: false,
          durationMin: ent.duration || 45,
          exercises: (ent.exercises || []).map(function (ex) {
            return {
              pattern: LEGACY_PATTERN_MAP[ex.id] || "squat",
              exId: ex.id,
              name: ex.name,
              sets: [{ weight: ex.suggestedWeight || ex.w || 0, reps: parseInt(ex.reps, 10) || 10, done: true, effort: ex.effort || "target" }]
            };
          }),
          debrief: { feel: "solid", note: ent.notes || "Imported from previous Personal Trainer log", newAche: null },
          wins: [],
          createdAt: d + "T12:00:00.000Z"
        });
      });
      if (days.length > 0) {
        state.block.nextDayKey = seq[days.length % 3];
      }
    }

    // Migrate cardio
    if (Array.isArray(cardio)) {
      state.cardio = cardio.map(function (c, i) {
        return {
          id: "mig_c_" + i,
          date: c.date || progLib.localISO(),
          type: c.type || "walk",
          minutes: Number(c.mins || c.minutes) || 20,
          distance: c.dist || c.distance || "",
          effort: c.effort || "moderate",
          note: c.note || ""
        };
      });
    }

    // Migrate body weight & measurements
    var byDate = {};
    if (s && Array.isArray(s.body)) {
      s.body.forEach(function (b) {
        if (!b.date) return;
        byDate[b.date] = Object.assign(byDate[b.date] || { date: b.date }, { weight: Number(b.weight) || undefined });
      });
    }
    if (Array.isArray(meas)) {
      meas.forEach(function (m) {
        if (!m.date) return;
        byDate[m.date] = Object.assign(byDate[m.date] || { date: m.date }, m);
      });
    }
    state.bodyMetrics = Object.keys(byDate).sort().map(function (d) { return byDate[d]; });

    // Migrate PRs
    if (s && Array.isArray(s.prs)) {
      state.prs = s.prs.map(function (p) {
        return {
          date: p.date || progLib.localISO(),
          pattern: "squat",
          exerciseName: p.exercise || "Lift",
          weight: Number(p.weight) || 0,
          reps: p.reps || ""
        };
      });
    }

    return state;
  }

  function loadState(storageObj) {
    var ls = storageObj || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!ls) return progLib.createDefaultState();
    var existing = safeParse(ls.getItem(STORAGE_KEY), null);
    if (existing && existing.version === 2) {
      existing.customExercises = existing.customExercises || {};
      existing.exerciseNotes = existing.exerciseNotes || {};
      existing.coachingAdaptations = existing.coachingAdaptations || { stepDowns: {}, reintroductions: {}, dismissedExposure: {}, dismissedStepDowns: {} };
      existing.coachingAdaptations.stepDowns = existing.coachingAdaptations.stepDowns || {};
      existing.coachingAdaptations.reintroductions = existing.coachingAdaptations.reintroductions || {};
      existing.coachingAdaptations.dismissedExposure = existing.coachingAdaptations.dismissedExposure || {};
      existing.coachingAdaptations.dismissedStepDowns = existing.coachingAdaptations.dismissedStepDowns || {};
      return existing;
    }
    var migrated = migrateLegacyData(ls);
    if (migrated) {
      saveState(migrated, ls);
      return migrated;
    }
    return progLib.createDefaultState();
  }

  function saveState(state, storageObj) {
    var ls = storageObj || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!ls) return;
    try {
      ls.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    // Cloud sync hook: localStorage is always written first; sync runs in the background.
    if (!storageObj && PT.cloudSync && typeof PT.cloudSync.onLocalSave === "function") {
      try { PT.cloudSync.onLocalSave(state); } catch (e) {}
    }
  }

  // ── JSON & CSV EXPORT / IMPORT ────────────────────────────────────────────
  function triggerDownload(filename, text, mime) {
    var blob = new Blob([text], { type: mime || "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function exportJSON(state) {
    var payload = {
      app: "Personal Trainer",
      version: 2,
      exportedAt: new Date().toISOString(),
      state: state
    };
    triggerDownload("personal-trainer-backup-" + progLib.localISO() + ".json", JSON.stringify(payload, null, 2), "application/json");
  }

  function parseImportedJSON(text) {
    var parsed = safeParse(text, null);
    if (!parsed) throw new Error("Could not read JSON file.");
    if (parsed.state && parsed.state.version === 2) return parsed.state;
    if (parsed.version === 2 && parsed.profile && parsed.block) return parsed;
    throw new Error("Unrecognized backup format.");
  }

  function exportCSV(state) {
    var rows = [["Date", "Day", "Location", "Exercise", "Set", "Weight (lb)", "Reps", "Effort", "Note"]];
    (state.workouts || []).forEach(function (w) {
      (w.exercises || []).forEach(function (ex) {
        (ex.sets || []).forEach(function (s, idx) {
          rows.push([
            w.date, w.dayKey, w.location, ex.name, idx + 1,
            s.weight || 0, s.reps || "", s.effort || "", (w.debrief && w.debrief.note) || ""
          ]);
        });
      });
    });
    var csv = rows.map(function (r) {
      return r.map(function (cell) {
        var str = String(cell === undefined || cell === null ? "" : cell);
        return /[",\n]/.test(str) ? '"' + str.replace(/"/g, '""') + '"' : str;
      }).join(",");
    }).join("\n");
    triggerDownload("personal-trainer-history-" + progLib.localISO() + ".csv", csv, "text/csv");
  }

  // ── OPTIONAL GITHUB FALLBACK BACKUP ───────────────────────────────────────
  function getGitHubStatus() {
    if (typeof localStorage === "undefined") return { connected: false, repo: GH_REPO_DEFAULT };
    var tok = localStorage.getItem(GH_TOKEN_KEY) || "";
    var meta = safeParse(localStorage.getItem(GH_META_KEY), {});
    return {
      connected: !!tok,
      repo: meta.repo || GH_REPO_DEFAULT,
      lastSync: meta.lastSync || null
    };
  }

  function b64Utf8(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function syncToGitHub(state, tokenInput, repoInput) {
    var tok = tokenInput || localStorage.getItem(GH_TOKEN_KEY) || "";
    var repo = repoInput || getGitHubStatus().repo || GH_REPO_DEFAULT;
    if (!tok) return Promise.reject(new Error("No GitHub token provided."));
    localStorage.setItem(GH_TOKEN_KEY, tok.trim());

    var apiUrl = "https://api.github.com/repos/" + repo + "/contents/data/backup.json";
    var headers = {
      "Authorization": "Bearer " + tok.trim(),
      "Accept": "application/vnd.github+json",
      "Content-Type": "application/json"
    };
    var bodyStr = JSON.stringify({ app: "Personal Trainer", version: 2, exportedAt: new Date().toISOString(), state: state }, null, 2);

    return fetch(apiUrl, { method: "GET", headers: headers })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (existing) {
        var payload = {
          message: "Personal Trainer v2 backup " + progLib.localISO(),
          content: b64Utf8(bodyStr)
        };
        if (existing && existing.sha) payload.sha = existing.sha;
        return fetch(apiUrl, { method: "PUT", headers: headers, body: JSON.stringify(payload) });
      })
      .then(function (res) {
        if (!res.ok) throw new Error("GitHub returned status " + res.status);
        var now = Date.now();
        localStorage.setItem(GH_META_KEY, JSON.stringify({ repo: repo, lastSync: now }));
        return { ok: true, lastSync: now };
      });
  }

  function disconnectGitHub() {
    if (typeof localStorage === "undefined") return;
    localStorage.removeItem(GH_TOKEN_KEY);
    localStorage.removeItem(GH_META_KEY);
  }


  var ACTIVE_WORKOUT_KEY = "pt_active_workout";

  function saveActiveWorkout(snapshot) {
    if (typeof localStorage === "undefined") return;
    try {
      if (!snapshot) localStorage.removeItem(ACTIVE_WORKOUT_KEY);
      else localStorage.setItem(ACTIVE_WORKOUT_KEY, JSON.stringify(snapshot));
    } catch (e) {}
  }

  function loadActiveWorkout() {
    if (typeof localStorage === "undefined") return null;
    var snap = safeParse(localStorage.getItem(ACTIVE_WORKOUT_KEY), null);
    if (!snap || !snap.plan || !snap.plan.exercises) return null;
    return snap;
  }

  function clearActiveWorkout() {
    if (typeof localStorage === "undefined") return;
    try { localStorage.removeItem(ACTIVE_WORKOUT_KEY); } catch (e) {}
  }

  PT.STORAGE_KEY = STORAGE_KEY;
  PT.ACTIVE_WORKOUT_KEY = ACTIVE_WORKOUT_KEY;
  PT.saveActiveWorkout = saveActiveWorkout;
  PT.loadActiveWorkout = loadActiveWorkout;
  PT.clearActiveWorkout = clearActiveWorkout;
  PT.migrateLegacyData = migrateLegacyData;
  PT.loadState = loadState;
  PT.saveState = saveState;
  PT.exportJSON = exportJSON;
  PT.parseImportedJSON = parseImportedJSON;
  PT.exportCSV = exportCSV;
  PT.getGitHubStatus = getGitHubStatus;
  PT.syncToGitHub = syncToGitHub;
  PT.disconnectGitHub = disconnectGitHub;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      STORAGE_KEY: STORAGE_KEY,
      migrateLegacyData: migrateLegacyData,
      loadState: loadState,
      saveState: saveState,
      parseImportedJSON: parseImportedJSON,
      saveActiveWorkout: saveActiveWorkout,
      loadActiveWorkout: loadActiveWorkout,
      clearActiveWorkout: clearActiveWorkout
    };
  }
})(typeof window !== "undefined" ? window : globalThis);
