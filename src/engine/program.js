// Personal Trainer — Coaching & Programming Engine
// Session-driven 6-week mesocycle, unified Gym/Home parity, RIR auto-regulation,
// pain-free swapping, re-entry scaling, flex Day D, and adaptive weekly targets.
(function (root) {
  var PT = root.PT = root.PT || {};
  var lib = (typeof require !== "undefined" && !PT.EXERCISES) ? require("../data/exercises.js") : PT;
  var EXERCISES = lib.EXERCISES;
  var PATTERNS = lib.PATTERNS;
  var WARMUPS = lib.WARMUPS;
  var COOLDOWNS = lib.COOLDOWNS;

  // ── 6-WEEK MESOCYCLE PHASES ───────────────────────────────────────────────
  var MESOCYCLE_WEEKS = [
    { week: 1, name: "Foundation & Calibration", rir: 3, rirText: "Leave ~3–4 reps in the tank", setMod: 0,  loadMult: 1.0,  isDeload: false, focus: "Groove clean technique and lock in your starting weights." },
    { week: 2, name: "Building Rhythm",          rir: 3, rirText: "Leave ~3 reps in the tank",   setMod: 0,  loadMult: 1.0,  isDeload: false, focus: "Add 1–2 reps per set while keeping form crisp." },
    { week: 3, name: "Progressive Push",         rir: 2, rirText: "Leave ~2–3 reps in the tank", setMod: 0,  loadMult: 1.0,  isDeload: false, focus: "Push toward the top of your rep ranges; earn weight bumps." },
    { week: 4, name: "Peak Volume",              rir: 2, rirText: "Leave ~2 reps in the tank",   setMod: 1,  loadMult: 1.0,  isDeload: false, focus: "Extra set on main compound lifts to drive strength & muscle." },
    { week: 5, name: "Top Effort Week",          rir: 1, rirText: "Leave ~1–2 reps in the tank", setMod: 1,  loadMult: 1.0,  isDeload: false, focus: "Strongest effort of the block before next week's recovery." },
    { week: 6, name: "Recovery & Deload",        rir: 4, rirText: "Leave ~4+ reps in the tank",  setMod: -1, loadMult: 0.85, isDeload: true,  focus: "Cut sets and lighten load ~15% so joints and muscles rebound." }
  ];

  // ── FULL BODY A / B / C + OPTIONAL DAY D ──────────────────────────────────
  // Every slot defines a pattern + Gym primary + Home primary (unified parity).
  var PROGRAM_DAYS = {
    A: {
      key: "A",
      shortTitle: "Day A",
      title: "Full Body A — Strength",
      subtitle: "Squat · Horizontal Push · Row · Core",
      estMin: 45,
      coreSession: true,
      why: "Prioritizes heavy-feeling lower-body and upper-body strength patterns while you are fresh.",
      slots: [
        { pattern: "squat",           gymId: "gym_goblet_squat",  homeId: "home_bw_squat",       sets: 3, main: true },
        { pattern: "horizontal_push", gymId: "gym_db_bench",      homeId: "home_pushup",         sets: 3, main: true },
        { pattern: "horizontal_pull", gymId: "gym_cable_row",     homeId: "home_prone_ytw",      sets: 3, main: true },
        { pattern: "core",            gymId: "gym_dead_bug",      homeId: "home_dead_bug",       sets: 2, main: false }
      ]
    },
    B: {
      key: "B",
      shortTitle: "Day B",
      title: "Full Body B — Athletic & Pull",
      subtitle: "Hinge · Vertical Pull · Overhead Press · Conditioning",
      estMin: 45,
      coreSession: true,
      why: "Balances your week with posterior-chain hinge work, vertical pulling, overhead strength, and a short conditioning finisher.",
      slots: [
        { pattern: "hinge",           gymId: "gym_db_rdl",        homeId: "home_glute_bridge",   sets: 3, main: true },
        { pattern: "vertical_pull",   gymId: "gym_lat_pulldown",  homeId: "home_floor_pullover", sets: 3, main: true },
        { pattern: "vertical_push",   gymId: "gym_db_ohp",        homeId: "home_pike_pushup",    sets: 3, main: true },
        { pattern: "conditioning",    gymId: "gym_bike_intervals",homeId: "home_emom_cardio",    sets: 1, main: false, finisher: true }
      ]
    },
    C: {
      key: "C",
      shortTitle: "Day C",
      title: "Full Body C — Muscle & Balance",
      subtitle: "Single-Leg · Incline Push · Single-Arm Row · Core",
      estMin: 45,
      coreSession: true,
      why: "Builds unilateral leg strength, upper-chest and posture balance, and total weekly volume for muscle & fat loss.",
      slots: [
        { pattern: "lunge",           gymId: "gym_reverse_lunge",    homeId: "home_reverse_lunge",  sets: 3, main: true },
        { pattern: "horizontal_push", gymId: "gym_incline_db_press", homeId: "home_incline_pushup", sets: 3, main: true },
        { pattern: "horizontal_pull", gymId: "gym_db_row",           homeId: "home_towel_row",      sets: 3, main: true },
        { pattern: "core",            gymId: "gym_pallof_press",     homeId: "home_plank",          sets: 2, main: false }
      ]
    },
    D: {
      key: "D",
      shortTitle: "Day D",
      title: "Day D — Conditioning & Endurance",
      subtitle: "Zone 2 Aerobic Base · Optional Carry & Core",
      estMin: 30,
      coreSession: false,
      why: "Your core full-body sessions are done this week—this bonus session builds aerobic endurance and supports fat loss without beating up your joints.",
      slots: [
        { pattern: "conditioning",    gymId: "gym_incline_walk",  homeId: "home_brisk_walk",     sets: 1, main: true },
        { pattern: "lunge",           gymId: "gym_farmers_carry", homeId: "home_march_hold",     sets: 2, main: false },
        { pattern: "core",            gymId: "gym_plank",         homeId: "home_side_plank",     sets: 2, main: false }
      ]
    }
  };

  var CORE_ORDER = ["A", "B", "C"];

  // ── DATE HELPERS (LOCAL CALENDAR) ─────────────────────────────────────────
  function localISO(d) {
    var dt = d ? new Date(d) : new Date();
    var y = dt.getFullYear();
    var m = dt.getMonth() + 1;
    var day = dt.getDate();
    return y + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }

  function parseLocalDate(iso) {
    var parts = String(iso).split("-");
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
  }

  function daysBetween(isoA, isoB) {
    if (!isoA || !isoB) return null;
    var a = parseLocalDate(isoA);
    var b = parseLocalDate(isoB);
    return Math.round((b - a) / 86400000);
  }

  function weekStartISO(iso) {
    var dt = iso ? parseLocalDate(iso) : new Date();
    dt.setHours(12, 0, 0, 0);
    // Monday-based week start (Mon–Sun)
    var dow = dt.getDay(); // 0=Sun..6=Sat
    var diff = (dow === 0 ? -6 : 1 - dow);
    dt.setDate(dt.getDate() + diff);
    return localISO(dt);
  }

  function roundWeight(w) {
    if (!w || w <= 0) return 0;
    return Math.max(5, Math.round(w / 2.5) * 2.5);
  }

  // ── DEFAULT STATE FACTORY ─────────────────────────────────────────────────
  function createDefaultState(todayISO) {
    var today = todayISO || localISO();
    return {
      version: 2,
      onboarded: false,
      profile: {
        name: "Nana",
        goals: ["fat_loss", "strength", "endurance", "consistency"],
        experience: "returning", // beginner | returning | intermediate
        weeklyTarget: 3,         // 2 | 3 | 4
        defaultLocation: "gym",  // gym | home
        sessionMinutes: 45,
        stepGoal: 8000,
        createdAt: today
      },
      block: {
        number: 1,
        week: 1,               // 1..6 (session-driven, NOT calendar autopilot)
        sessionsInWeek: 0,     // core sessions completed toward current block week
        nextDayKey: "A",       // A -> B -> C
        startedAt: today
      },
      // Unified pattern progression: both gym weight & home variation live under pattern
      patternProgress: {},     // { [pattern]: { gymWeight, gymReps, homeExId, homeReps, calibrated, lastDate, history: [...] } }
      exerciseSwaps: {},       // { [loc + ":" + dayKey + ":" + slotIdx]: exId }
      painFlags: [],           // [{ id, joint, severity, note, createdAt, active }]
      workouts: [],            // [{ id, date, dayKey, location, readiness, blockNumber, blockWeek, reEntry, durationMin, exercises, debrief, createdAt }]
      cardio: [],              // [{ id, date, type, minutes, distance, effort, note }]
      bodyMetrics: [],         // [{ date, weight, waist, chest, hips, arms, thighs }]
      prs: [],                 // [{ date, pattern, exerciseName, weight, reps }]
      dismissedCoachHints: {}, // { [hintKey]: isoDate }
      customExercises: {},     // { [customId]: exerciseObj }
      exerciseNotes: {},       // { [exerciseId]: "pinned user note" }
      coachingAdaptations: {   // Multi-session struggle step-downs, re-introductions & exposure dismissals
        stepDowns: {},         // { [origExId]: { origExId, origName, altExId, altName, pattern, sessionsLeft, struggleWeight, createdAt, reason, active } }
        reintroductions: {},   // { [origExId]: { origExId, origName, pattern, calibratedWeight, prevStruggleWeight, createdAt, reason, active } }
        dismissedExposure: {}, // { [exId]: isoDate }
        dismissedStepDowns: {} // { [origExId]: lastWorkoutIdOrCount }
      }
    };
  }

  // ── CONSISTENCY & ADAPTATION ANALYTICS ────────────────────────────────────
  function getSessionsThisWeek(state, todayISO) {
    var today = todayISO || localISO();
    var ws = weekStartISO(today);
    var workouts = (state.workouts || []).filter(function (w) { return weekStartISO(w.date) === ws; });
    var coreCount = workouts.filter(function (w) { return w.dayKey !== "D"; }).length;
    var cardioDays = {};
    (state.cardio || []).forEach(function (c) {
      if (weekStartISO(c.date) === ws) cardioDays[c.date] = true;
    });
    return {
      weekStart: ws,
      workouts: workouts,
      totalCount: workouts.length,
      coreCount: coreCount,
      cardioMinutes: (state.cardio || []).filter(function (c) { return weekStartISO(c.date) === ws; })
        .reduce(function (sum, c) { return sum + (Number(c.minutes) || 0); }, 0)
    };
  }

  function getLastWorkoutGap(state, todayISO) {
    var today = todayISO || localISO();
    var list = (state.workouts || []).slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
    if (!list.length) return { daysSince: null, lastDate: null, isReEntry: false };
    var last = list[list.length - 1];
    var gap = daysBetween(last.date, today);
    return {
      daysSince: gap,
      lastDate: last.date,
      isReEntry: gap !== null && gap >= 10
    };
  }

  // Compute weekly session counts for the last N completed calendar weeks (excluding current week)
  function getRecentWeeklyAverages(state, todayISO, numWeeks) {
    var today = todayISO || localISO();
    var n = numWeeks || 3;
    var curWs = weekStartISO(today);
    var curStart = parseLocalDate(curWs);
    var counts = [];
    for (var i = 1; i <= n; i++) {
      var d = new Date(curStart.getTime());
      d.setDate(d.getDate() - 7 * i);
      var ws = localISO(d);
      var c = (state.workouts || []).filter(function (w) { return weekStartISO(w.date) === ws; }).length;
      counts.push({ weekStart: ws, count: c });
    }
    // Check if user has workouts spanning back at least numWeeks
    var allDates = (state.workouts || []).map(function (w) { return w.date; }).sort();
    var hasHistory = allDates.length >= 3 && daysBetween(allDates[0], curWs) >= (n - 1) * 7;
    var sum = counts.reduce(function (s, x) { return s + x.count; }, 0);
    return {
      weeks: counts,
      average: sum / n,
      hasEnoughHistory: hasHistory
    };
  }

  function getWeeklyStreak(state, todayISO) {
    var today = todayISO || localISO();
    var target = (state.profile && state.profile.weeklyTarget) || 3;
    var curWs = weekStartISO(today);
    var curStart = parseLocalDate(curWs);
    var byWeek = {};
    (state.workouts || []).forEach(function (w) {
      var ws = weekStartISO(w.date);
      byWeek[ws] = (byWeek[ws] || 0) + 1;
    });
    var streak = 0;
    // Include current week if already met
    if ((byWeek[curWs] || 0) >= target) streak++;
    for (var i = 1; i <= 52; i++) {
      var d = new Date(curStart.getTime());
      d.setDate(d.getDate() - 7 * i);
      var ws = localISO(d);
      if ((byWeek[ws] || 0) >= target) streak++;
      else break;
    }
    return streak;
  }

  // Adaptive weekly target suggestions:
  // - Over-consistent (avg >= 4 over 3 weeks while target < 4) -> offer bumping target to 4
  // - Low-consistency streak (avg <= 2.2 over 3 weeks while target >= 3) -> gently offer 2 solid days/wk
  function getAdaptiveTargetSuggestion(state, todayISO) {
    var target = (state.profile && state.profile.weeklyTarget) || 3;
    var recent = getRecentWeeklyAverages(state, todayISO, 3);
    if (!recent.hasEnoughHistory) return null;

    var allAtLeast4 = recent.weeks.every(function (w) { return w.count >= 4; });
    if (target < 4 && (recent.average >= 3.8 || allAtLeast4)) {
      return {
        type: "scale_up",
        suggestedTarget: 4,
        title: "Ready to bump your goal to 4 days/week?",
        message: "You averaged " + recent.average.toFixed(1) + " sessions/week over the last 3 weeks. We can make Day D Conditioning an official 4th weekly target."
      };
    }
    if (target >= 3 && recent.average > 0 && recent.average <= 2.2) {
      return {
        type: "scale_down",
        suggestedTarget: 2,
        title: "Build momentum with 2 solid days/week?",
        message: "You averaged " + recent.average.toFixed(1) + " sessions/week recently. Adjusting your goal to 2 full-body days keeps wins consistent—and we'll scale back up to 3 once the rhythm sticks."
      };
    }
    return null;
  }

  // ── PAIN-FREE SWAP ENGINE ─────────────────────────────────────────────────
  function getActivePainJoints(state) {
    var set = {};
    (state.painFlags || []).forEach(function (f) {
      if (f.active) set[f.joint] = f.severity || "moderate";
    });
    return set;
  }

  function findPainFreeSubstitute(currentEx, joint, location) {
    var loc = location || currentEx.loc;
    var candidates = Object.keys(EXERCISES).map(function (k) { return EXERCISES[k]; }).filter(function (ex) {
      return ex.loc === loc && ex.id !== currentEx.id && ex.jointLoad.indexOf(joint) === -1;
    });
    // 1. Prefer same movement pattern
    var samePattern = candidates.filter(function (ex) { return ex.pattern === currentEx.pattern; });
    if (samePattern.length) return samePattern[0];
    // 2. Adjacent lower/upper pattern
    var isLower = PATTERNS[currentEx.pattern] && PATTERNS[currentEx.pattern].lower;
    var sameHalf = candidates.filter(function (ex) {
      var p = PATTERNS[ex.pattern];
      return p && p.lower === isLower && ex.pattern !== "conditioning";
    });
    if (sameHalf.length) return sameHalf[0];
    // 3. Safe core/mobility fallback
    return candidates[0] || null;
  }

  function getSwapOptions(currentEx, location, activePainJoints) {
    var loc = location || currentEx.loc;
    var painMap = activePainJoints || {};
    var all = Object.keys(EXERCISES).map(function (k) { return EXERCISES[k]; }).filter(function (ex) {
      return ex.loc === loc && ex.id !== currentEx.id;
    });
    var samePattern = all.filter(function (ex) { return ex.pattern === currentEx.pattern; });
    var other = all.filter(function (ex) { return ex.pattern !== currentEx.pattern && ex.pattern !== "conditioning"; }).slice(0, 4);
    var combined = samePattern.concat(other);
    // Sort pain-free options first
    combined.sort(function (a, b) {
      var aBad = a.jointLoad.some(function (j) { return !!painMap[j]; }) ? 1 : 0;
      var bBad = b.jointLoad.some(function (j) { return !!painMap[j]; }) ? 1 : 0;
      return aBad - bBad;
    });
    return combined;
  }

  // ── SESSION BUILDER (UNIFIED GYM/HOME + READINESS + RE-ENTRY) ─────────────
  function getRecommendedDayKey(state, todayISO) {
    var weekInfo = getSessionsThisWeek(state, todayISO);
    var target = (state.profile && state.profile.weeklyTarget) || 3;
    // Flex / over-consistent week: once core 3 full-body sessions are done this week, offer Day D
    if (weekInfo.coreCount >= Math.min(3, target) && target <= 3) {
      return {
        dayKey: "D",
        reason: "flex_bonus",
        note: "You've completed all " + weekInfo.coreCount + " core full-body sessions this week. Here's your optional Day D Conditioning session."
      };
    }
    var nextKey = (state.block && state.block.nextDayKey) || "A";
    if (CORE_ORDER.indexOf(nextKey) === -1) nextKey = "A";
    return {
      dayKey: nextKey,
      reason: "scheduled",
      note: PROGRAM_DAYS[nextKey].why
    };
  }


  // ── "TELL COACH / ADJUST TODAY" NATURAL LANGUAGE PARSER & SESSION ADAPTER ──
  var HIGH_IMPACT_IDS = { home_emom_cardio: true, gym_kb_swing: true };
  var FLOOR_EXERCISE_IDS = {
    home_glute_bridge: true, home_single_leg_bridge: true, home_hamstring_walkout: true,
    home_pushup: true, home_decline_pushup: true, home_floor_squeeze: true,
    home_pike_pushup: true, home_prone_ytw: true, home_floor_pullover: true,
    home_superman_pull: true, gym_dead_bug: true, gym_plank: true,
    home_dead_bug: true, home_plank: true, home_side_plank: true
  };
  var NO_FLOOR_SWAP = {
    home_glute_bridge: "home_reverse_lunge",
    home_single_leg_bridge: "home_split_squat",
    home_hamstring_walkout: "home_reverse_lunge",
    home_pushup: "home_incline_pushup",
    home_decline_pushup: "home_incline_pushup",
    home_floor_squeeze: "home_incline_pushup",
    home_pike_pushup: "home_wall_slide",
    home_prone_ytw: "home_towel_row",
    home_floor_pullover: "home_towel_row",
    home_superman_pull: "home_wall_slide",
    gym_dead_bug: "gym_pallof_press",
    gym_plank: "gym_pallof_press",
    home_dead_bug: "home_march_hold",
    home_plank: "home_march_hold",
    home_side_plank: "home_march_hold"
  };

  function parseCoachNote(text, baseChips) {
    var raw = String(text || "").trim();
    var lower = raw.toLowerCase();
    var chips = baseChips || {};
    var out = {
      note: raw,
      noJumping: !!chips.noJumping,
      skipAbs: !!chips.skipAbs,
      noFloor: !!chips.noFloor,
      gentle: !!chips.gentle,
      focus: chips.focus || "planned" // planned | upper | lower | core | arms
    };

    if (!lower) return out;

    // Jumping / impact / heavy or spicy meal / stomach discomfort
    if (/(no jump|no jumping|avoid jump|without jump|no impact|low impact|no plyo|no burpee|spicy|heavy meal|ate heavy|ate something heavy|full stomach|bloated|nausea|stomach)/.test(lower)) {
      out.noJumping = true;
    }

    // Skip abs / core / abdomen discomfort
    var mentionsAb = /(abs|abdomen|abdominal|core|stomach|belly)/.test(lower);
    var negAb = /(skip|avoid|no |not feeling|isn't feeling|isnt feeling|doesn't feel|doesnt feel|aside from|except|sore|hurt|off|heavy|spicy|bloated|upset|leave out|without)/.test(lower);
    if ((mentionsAb && negAb) || /(spicy|heavy meal|ate heavy|ate something heavy|full stomach|bloated|nausea)/.test(lower)) {
      out.skipAbs = true;
    }

    // No floor work
    if (/(no floor|off the floor|standing only|don't want to lie|dont want to lie|no lying|stay standing|skip floor)/.test(lower)) {
      out.noFloor = true;
    }

    // Gentle / light / tired
    if (/(gentle|light day|take it easy|go easy|low energy|tired|exhausted|sluggish|not feeling great|rough day|easy day)/.test(lower)) {
      out.gentle = true;
    }

    // Focus overrides (only if not explicitly negated and user didn't already pick a non-planned chip)
    if (out.focus === "planned") {
      if (/(focus on upper|upper body|do upper|just upper|only upper)/.test(lower) && !/(no upper|skip upper|avoid upper)/.test(lower)) {
        out.focus = "upper";
      } else if (/(focus on lower|lower body|leg day|focus on legs|do legs|just legs)/.test(lower) && !/(no legs|skip legs|avoid legs|no lower)/.test(lower)) {
        out.focus = "lower";
      } else if (/(arms|shoulders|biceps|triceps)/.test(lower) && !/(no arms|skip arms|avoid arms|shoulder pain|shoulder hurt)/.test(lower)) {
        out.focus = "arms";
      } else if (mentionsAb && !negAb && /(focus|want to do|work on|hit|train|more)/.test(lower)) {
        out.focus = "core";
      }
    }

    return out;
  }

  var FOCUS_SLOTS = {
    upper: [
      { pattern: "horizontal_push", gymId: "gym_db_bench",     homeId: "home_pushup",      sets: 3, main: true },
      { pattern: "horizontal_pull", gymId: "gym_cable_row",    homeId: "home_towel_row",   sets: 3, main: true },
      { pattern: "vertical_push",   gymId: "gym_db_ohp",       homeId: "home_pike_pushup", sets: 3, main: true },
      { pattern: "vertical_pull",   gymId: "gym_lat_pulldown", homeId: "home_floor_pullover", sets: 3, main: false }
    ],
    lower: [
      { pattern: "squat", gymId: "gym_goblet_squat",  homeId: "home_bw_squat",          sets: 3, main: true },
      { pattern: "hinge", gymId: "gym_db_rdl",        homeId: "home_single_leg_bridge", sets: 3, main: true },
      { pattern: "lunge", gymId: "gym_reverse_lunge", homeId: "home_reverse_lunge",     sets: 3, main: true },
      { pattern: "core",  gymId: "gym_pallof_press",  homeId: "home_march_hold",        sets: 2, main: false }
    ],
    core: [
      { pattern: "core", gymId: "gym_dead_bug",     homeId: "home_dead_bug",   sets: 3, main: true },
      { pattern: "core", gymId: "gym_pallof_press", homeId: "home_side_plank", sets: 3, main: true },
      { pattern: "core", gymId: "gym_plank",        homeId: "home_plank",      sets: 3, main: true },
      { pattern: "conditioning", gymId: "gym_incline_walk", homeId: "home_brisk_walk", sets: 1, main: false }
    ],
    arms: [
      { pattern: "vertical_push",   gymId: "gym_db_ohp",       homeId: "home_pike_pushup", sets: 3, main: true },
      { pattern: "horizontal_push", gymId: "gym_incline_db_press", homeId: "home_pushup",  sets: 3, main: true },
      { pattern: "horizontal_pull", gymId: "gym_face_pull",    homeId: "home_prone_ytw",   sets: 3, main: true },
      { pattern: "vertical_pull",   gymId: "gym_neutral_pulldown", homeId: "home_towel_row", sets: 3, main: false }
    ]
  };

  function buildSessionPlan(state, opts) {
    opts = opts || {};
    var today = opts.todayISO || localISO();
    var location = opts.location || (state.profile && state.profile.defaultLocation) || "gym";
    var readiness = opts.readiness || "normal"; // normal | low_energy | express
    var rec = getRecommendedDayKey(state, today);
    var dayKey = opts.dayKey || rec.dayKey;
    var dayDef = PROGRAM_DAYS[dayKey] || PROGRAM_DAYS.A;

    var block = state.block || { number: 1, week: 1, sessionsInWeek: 0, nextDayKey: "A" };
    var weekIdx = Math.max(0, Math.min(5, (block.week || 1) - 1));
    var weekMeta = MESOCYCLE_WEEKS[weekIdx];

    var gapInfo = getLastWorkoutGap(state, today);
    var isReEntry = gapInfo.isReEntry;
    var activePain = getActivePainJoints(state);
    var adj = opts.coachAdjust ? parseCoachNote(opts.coachAdjust.note, opts.coachAdjust) : null;
    var isGentle = readiness === "low_energy" || !!(adj && adj.gentle);

    // Apply optional focus override (Upper / Lower / Core / Arms) or use planned day slots
    var slots = (adj && adj.focus && adj.focus !== "planned" && FOCUS_SLOTS[adj.focus])
      ? FOCUS_SLOTS[adj.focus].slice()
      : dayDef.slots.slice();

    if (adj && adj.skipAbs) {
      slots = slots.filter(function (s) { return s.pattern !== "core"; });
      if (slots.length < 3) {
        slots.push({ pattern: "horizontal_pull", gymId: "gym_face_pull", homeId: "home_wall_slide", sets: 2, main: false });
      }
    }

    // Filter slots for Express 25-min mode (keep 3 primary compound slots)
    if (readiness === "express") {
      slots = slots.filter(function (s) { return s.main; }).slice(0, 3);
    } else if (isGentle || isReEntry) {
      slots = slots.filter(function (s) { return !s.finisher; });
    }

    var exercises = slots.map(function (slot, idx) {
      var allExs = getAllExercises(state);
      var swapKey = location + ":" + dayKey + ":" + idx;
      var prog = (state.patternProgress && state.patternProgress[slot.pattern]) || {};
      var exId = (state.exerciseSwaps && state.exerciseSwaps[swapKey]) ||
        (location === "home" ? (prog.homeExId || slot.homeId) : slot.gymId);
      var ex = allExs[exId] || allExs[location === "home" ? slot.homeId : slot.gymId];

      // Apply multi-session Confidence Step-Down or Smart Re-Introduction
      var adapt = (state && state.coachingAdaptations) || {};
      var stepDownInfo = null;
      var reintroInfo = null;
      if (adapt.stepDowns && adapt.stepDowns[ex.id] && adapt.stepDowns[ex.id].active) {
        var sd = adapt.stepDowns[ex.id];
        var sdAlt = allExs[sd.altExId];
        if (sdAlt) {
          stepDownInfo = sd;
          ex = sdAlt;
        }
      } else if (adapt.reintroductions && adapt.reintroductions[ex.id] && adapt.reintroductions[ex.id].active) {
        reintroInfo = adapt.reintroductions[ex.id];
      }

      // Apply "Tell Coach / Adjust Today" exercise swaps (no jumping / no floor)
      var coachSwappedReason = null;
      if (adj && adj.noJumping && HIGH_IMPACT_IDS[ex.id]) {
        var lowImpactId = location === "gym" ? "gym_incline_walk" : "home_brisk_walk";
        if (ex.pattern === "hinge") lowImpactId = location === "gym" ? "gym_db_rdl" : "home_glute_bridge";
        if (EXERCISES[lowImpactId]) {
          coachSwappedReason = "Low-impact swap";
          ex = EXERCISES[lowImpactId];
        }
      }
      if (adj && adj.noFloor && FLOOR_EXERCISE_IDS[ex.id]) {
        var standId = NO_FLOOR_SWAP[ex.id];
        if (standId && EXERCISES[standId]) {
          coachSwappedReason = "Standing/no-floor swap";
          ex = EXERCISES[standId];
        }
      }

      // Auto-swap if active pain flag conflicts with this exercise's joint load
      var painSwappedFrom = null;
      var painJointHit = ex.jointLoad.find(function (j) { return !!activePain[j]; });
      if (painJointHit) {
        var safeSub = findPainFreeSubstitute(ex, painJointHit, location);
        if (safeSub) {
          painSwappedFrom = { name: ex.name, joint: painJointHit };
          ex = safeSub;
        }
      }

      // Compute sets: base + mesocycle week modifier + readiness/re-entry/gentle scaling
      var sets = slot.sets;
      if (slot.main && !ex.timedMinutes) {
        sets += weekMeta.setMod;
      }
      if (isReEntry && !ex.timedMinutes) sets = Math.max(2, sets - 1);
      if (isGentle && !ex.timedMinutes) sets = Math.max(2, sets - 1);
      if (readiness === "express" && !ex.timedMinutes) sets = Math.min(sets, 2);
      sets = Math.max(1, sets);

      // Compute target weight & reps from unified patternProgress
      var isCalibration = !prog.calibrated && !ex.timedMinutes;
      var targetWeight = 0;
      if (!ex.isBodyweight) {
        var baseW = prog.gymWeight || ex.startWeight || 25;
        if ((state.profile && state.profile.experience) === "beginner" && !prog.gymWeight) {
          baseW = roundWeight(baseW * 0.8);
        }
        var mult = weekMeta.loadMult;
        if (isReEntry) mult = Math.min(mult, 0.85);
        if (isGentle) mult = Math.min(mult, 0.9);
        targetWeight = roundWeight(baseW * mult);
        if (reintroInfo && reintroInfo.calibratedWeight > 0) {
          targetWeight = reintroInfo.calibratedWeight;
        }
      }

      var targetReps = ex.repRange[0];
      if (ex.isBodyweight && prog.homeReps) {
        targetReps = Math.max(ex.repRange[0], Math.min(ex.repRange[1], prog.homeReps));
      } else if (!ex.isBodyweight && prog.gymReps) {
        targetReps = Math.max(ex.repRange[0], Math.min(ex.repRange[1], prog.gymReps));
      }

      var rirText = isReEntry
        ? "Leave ~3–4 reps in the tank (Re-entry)"
        : readiness === "low_energy"
          ? "Leave ~3–4 reps in the tank (Low Energy)"
          : isCalibration
            ? "Find a smooth weight (~3 reps in reserve)"
            : weekMeta.rirText;

      return {
        slotIndex: idx,
        pattern: slot.pattern,
        patternLabel: PATTERNS[slot.pattern] ? PATTERNS[slot.pattern].label : slot.pattern,
        main: !!slot.main,
        exercise: ex,
        sets: sets,
        targetWeight: targetWeight,
        targetReps: targetReps,
        repRange: ex.repRange,
        restSec: ex.restSec,
        rirText: rirText,
        isCalibration: isCalibration,
        painSwappedFrom: painSwappedFrom,
        coachSwappedReason: coachSwappedReason,
        stepDownInfo: stepDownInfo,
        reintroInfo: reintroInfo,
        lastSummary: prog.lastDate
          ? (ex.isBodyweight
              ? ("Last: " + (prog.homeReps || ex.repRange[0]) + (ex.timed ? "s" : " reps"))
              : ("Last: " + (prog.gymWeight || targetWeight) + " lb × " + (prog.gymReps || ex.repRange[0])))
          : "First time — baseline calibration"
      };
    });

    var estMin = readiness === "express" ? 25 : readiness === "low_energy" ? Math.max(25, dayDef.estMin - 10) : dayDef.estMin;
    if (isReEntry) estMin = Math.max(25, estMin - 10);

    var briefingNote = dayDef.why;
    if (isReEntry) {
      briefingNote = "Welcome back (" + gapInfo.daysSince + " days since your last session). We held your Week " + block.week + " spot and dialed today's sets and load down ~15% so you ease back in feeling strong.";
    } else if (dayKey === "D" && rec.reason === "flex_bonus") {
      briefingNote = rec.note;
    } else if (weekMeta.isDeload) {
      briefingNote = "Week 6 Recovery Week: lighter weights (~85%) and fewer sets so your joints and strength rebound for Block " + (block.number + 1) + ".";
    } else if (readiness === "express") {
      briefingNote = "Express 25-minute mode: keeping your 3 core compound patterns with 2 focused sets each so you keep your consistency rolling.";
    } else if (readiness === "low_energy") {
      briefingNote = "Low-energy adjustment: trimmed 1 set per lift and dropped load ~10%. Showing up cleanly today beats skipping.";
    }

    var coachAdjustmentSummary = null;
    if (adj && (adj.noJumping || adj.skipAbs || adj.noFloor || adj.gentle || (adj.focus && adj.focus !== "planned"))) {
      var parts = [];
      if (adj.focus && adj.focus !== "planned") {
        var fLabel = adj.focus === "upper" ? "Upper Body" : adj.focus === "lower" ? "Lower Body" : adj.focus === "arms" ? "Arms & Shoulders" : "Core";
        parts.push("shifted today's focus to " + fLabel);
      }
      if (adj.noJumping) parts.push("removed jumping & high-impact moves");
      if (adj.skipAbs) parts.push("skipped direct ab/core work");
      if (adj.noFloor) parts.push("swapped out floor exercises");
      if (adj.gentle) parts.push("dialed load & sets down gently");
      coachAdjustmentSummary = "Adjusted for today: " + parts.join(", ") + ". Everything else stays on track.";
    }

    var warmups = (WARMUPS[dayKey] || WARMUPS.A).slice(0, readiness === "express" ? 2 : 4);
    var cooldowns = (COOLDOWNS[dayKey] || COOLDOWNS.A).slice(0, readiness === "express" ? 2 : 3);

    return {
      dayKey: dayKey,
      dayDef: dayDef,
      location: location,
      readiness: readiness,
      blockNumber: block.number,
      blockWeek: block.week,
      weekMeta: weekMeta,
      isReEntry: isReEntry,
      daysSinceLast: gapInfo.daysSince,
      estMin: estMin,
      briefingNote: briefingNote,
      coachAdjustmentSummary: coachAdjustmentSummary,
      warmups: warmups,
      exercises: exercises,
      cooldowns: cooldowns
    };
  }

  // ── LIVE SET-TO-SET AUTO-REGULATION ───────────────────────────────────────
  function computeNextSetAdjustment(loggedSet, exercise) {
    var effort = loggedSet.effort || "target";
    var w = Number(loggedSet.weight) || 0;
    var r = Number(loggedSet.reps) || exercise.repRange[0];
    var step = exercise.step || (PATTERNS[exercise.pattern] && PATTERNS[exercise.pattern].lower ? 5 : 2.5);

    if (effort === "easy") {
      if (!exercise.isBodyweight) {
        var nextW = roundWeight(w + step);
        return { weight: nextW, reps: r, tone: "green", message: "Felt easy — bumped next set to " + nextW + " lb." };
      }
      var nextR = r + (exercise.timed ? 5 : 2);
      return { weight: 0, reps: nextR, tone: "green", message: "Felt easy — aim for " + nextR + (exercise.timed ? " sec" : " reps") + " next set." };
    }
    if (effort === "target") {
      return { weight: w, reps: r, tone: "accent", message: "Right on target — hold " + (exercise.isBodyweight ? (r + (exercise.timed ? "s" : " reps")) : (w + " lb")) + " next set." };
    }
    if (effort === "hard") {
      return { weight: w, reps: r, tone: "amber", message: "Tough set — hold load and take your full rest." };
    }
    // missed
    if (!exercise.isBodyweight) {
      var dropW = roundWeight(w * 0.9);
      return { weight: dropW, reps: exercise.repRange[0], tone: "red", message: "Missed target — lowered next set ~10% to " + dropW + " lb to keep reps crisp." };
    }
    var dropR = Math.max(4, r - (exercise.timed ? 5 : 2));
    return { weight: 0, reps: dropR, tone: "red", message: "Missed target — dial next set to " + dropR + (exercise.timed ? " sec" : " reps") + " with clean form." };
  }

  // ── COMPLETE WORKOUT: DOUBLE PROGRESSION + SESSION-DRIVEN BLOCK ADVANCE ───
  function completeWorkout(state, sessionResult) {
    var next = JSON.parse(JSON.stringify(state));
    var today = sessionResult.date || localISO();
    var dayKey = sessionResult.dayKey || "A";
    var location = sessionResult.location || "gym";
    var wins = [];

    // 1. Update unified patternProgress & detect PRs
    (sessionResult.exercises || []).forEach(function (item) {
      var ex = item.exercise;
      var sets = (item.sets || []).filter(function (s) { return s && s.done !== false; });
      if (!sets.length || ex.timedMinutes) return;

      var pat = item.pattern;
      var prev = next.patternProgress[pat] || { history: [] };
      var topSet = sets.reduce(function (best, s) {
        return (Number(s.weight) || 0) >= (Number(best.weight) || 0) ? s : best;
      }, sets[0]);
      var avgReps = Math.round(sets.reduce(function (acc, s) { return acc + (Number(s.reps) || 0); }, 0) / sets.length);
      var allHitTop = sets.every(function (s) { return (Number(s.reps) || 0) >= ex.repRange[1]; });
      var anyMissed = sets.some(function (s) { return s.effort === "missed"; });
      var allEasy = sets.every(function (s) { return s.effort === "easy"; });

      if (!ex.isBodyweight) {
        var usedW = Number(topSet.weight) || ex.startWeight || 25;
        var step = ex.step || (PATTERNS[pat] && PATTERNS[pat].lower ? 5 : 2.5);
        var nextW = usedW;
        var nextReps = Math.min(ex.repRange[1], avgReps + 1);

        if (!sessionResult.isReEntry && !sessionResult.isDeload) {
          if (allEasy) {
            nextW = roundWeight(usedW + step);
            nextReps = ex.repRange[0];
            wins.push(ex.name + ": bumped to " + nextW + " lb next session");
          } else if (allHitTop && !anyMissed) {
            nextW = roundWeight(usedW + step);
            nextReps = ex.repRange[0];
            wins.push(ex.name + ": top of rep range hit — " + nextW + " lb next time");
          } else if (anyMissed) {
            nextW = roundWeight(usedW * 0.95);
            nextReps = ex.repRange[0];
          }
        }

        // PR detection
        var prevBestPR = (next.prs || []).filter(function (p) { return p.pattern === pat; })
          .reduce(function (m, p) { return Math.max(m, Number(p.weight) || 0); }, 0);
        if (usedW > prevBestPR && usedW > 0) {
          next.prs.unshift({ date: today, pattern: pat, exerciseName: ex.name, weight: usedW, reps: Number(topSet.reps) || avgReps });
          if (prevBestPR > 0) wins.push("New PR on " + ex.name + ": " + usedW + " lb");
        }

        prev.gymWeight = nextW;
        prev.gymReps = nextReps;
        prev.calibrated = true;
        prev.lastDate = today;
        prev.history = (prev.history || []).concat([{ date: today, loc: "gym", weight: usedW, reps: avgReps, exName: ex.name }]).slice(-30);
      } else {
        // Bodyweight double progression + ladder level-up
        var nextExId = ex.id;
        var nextBwReps = Math.min(ex.repRange[1], avgReps + (ex.timed ? 5 : 1));
        if (!sessionResult.isReEntry && !sessionResult.isDeload && allHitTop && allEasy && ex.ladderNext && EXERCISES[ex.ladderNext]) {
          nextExId = ex.ladderNext;
          nextBwReps = EXERCISES[ex.ladderNext].repRange[0];
          wins.push("Leveled up " + ex.name + " → " + EXERCISES[ex.ladderNext].name);
        }
        prev.homeExId = nextExId;
        prev.homeReps = nextBwReps;
        prev.calibrated = true;
        prev.lastDate = today;
        prev.history = (prev.history || []).concat([{ date: today, loc: "home", weight: 0, reps: avgReps, exName: ex.name }]).slice(-30);
      }

      next.patternProgress[pat] = prev;
    });

    // 2. Record workout
    var record = {
      id: "wk_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      date: today,
      dayKey: dayKey,
      location: location,
      readiness: sessionResult.readiness || "normal",
      blockNumber: next.block.number,
      blockWeek: next.block.week,
      reEntry: !!sessionResult.isReEntry,
      durationMin: sessionResult.durationMin || 35,
      exercises: (sessionResult.exercises || []).map(function (it) {
        return {
          pattern: it.pattern,
          exId: it.exercise.id,
          name: it.exercise.name,
          sets: it.sets || []
        };
      }),
      debrief: sessionResult.debrief || { feel: "solid", note: "", newAche: null },
      wins: wins,
      createdAt: new Date().toISOString()
    };
    next.workouts.push(record);

    // 3. Record any new ache flagged in debrief
    if (record.debrief && record.debrief.newAche && record.debrief.newAche.joint) {
      next.painFlags.unshift({
        id: "pf_" + Date.now(),
        joint: record.debrief.newAche.joint,
        severity: record.debrief.newAche.severity || "mild",
        note: record.debrief.newAche.note || "Flagged in post-workout debrief",
        createdAt: today,
        active: true
      });
    }

    // 4. Session-driven block progression (NOT calendar autopilot!)
    // Core days (A/B/C) advance the A->B->C sequence and count toward the current block week.
    // Re-entry sessions hold block.week (gentle ease-in) while advancing the day rotation.
    updateCoachingAdaptationsAfterWorkout(next, record, today, wins);

    if (CORE_ORDER.indexOf(dayKey) !== -1) {
      var curIdx = CORE_ORDER.indexOf(dayKey);
      next.block.nextDayKey = CORE_ORDER[(curIdx + 1) % CORE_ORDER.length];

      if (!sessionResult.isReEntry) {
        var targetForWeek = Math.min(3, (next.profile && next.profile.weeklyTarget) || 3);
        next.block.sessionsInWeek = (next.block.sessionsInWeek || 0) + 1;
        if (next.block.sessionsInWeek >= targetForWeek) {
          next.block.sessionsInWeek = 0;
          if (next.block.week >= 6) {
            next.block.number = (next.block.number || 1) + 1;
            next.block.week = 1;
            next.block.startedAt = today;
            wins.push("Block " + (next.block.number - 1) + " complete — starting Block " + next.block.number + "!");
          } else {
            next.block.week += 1;
          }
        }
      }
    }

    return { state: next, record: record, wins: wins };
  }


  // ── DELETE / UNDO A LOGGED WORKOUT (RESET THAT DAY) ──────────────────────
  // Removes the workout, then rebuilds every derived field (pattern progression,
  // PRs, block week / sessions / next day, struggle & re-introduction state) by
  // replaying the remaining workouts in order, so the day rolls back cleanly.
  function sessionResultFromRecord(state, w) {
    var allExs = getAllExercises(state);
    return {
      date: w.date,
      dayKey: w.dayKey,
      location: w.location,
      readiness: w.readiness,
      isReEntry: !!w.reEntry,
      isDeload: !!w.isDeload || w.blockWeek === 6,
      durationMin: w.durationMin,
      exercises: (w.exercises || []).map(function (ex) {
        var id = ex.exId || ex.exerciseId;
        var full = allExs[id] || ex.exercise || null;
        if (!full) {
          full = { id: id, name: ex.name, repRange: [8, 12], isBodyweight: w.location === "home" };
        }
        return { pattern: ex.pattern, exercise: full, sets: ex.sets || [] };
      }),
      debrief: w.debrief || { feel: "solid", note: "", newAche: null }
    };
  }

  function replayDerivedState(base, workouts) {
    var cur = base;
    var ordered = (workouts || []).slice().sort(function (a, b) {
      var d = String(a.date || "").localeCompare(String(b.date || ""));
      if (d !== 0) return d;
      return String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
    });
    ordered.forEach(function (w) {
      var res = completeWorkout(cur, sessionResultFromRecord(cur, w));
      cur = res.state;
      // Keep the original record (id, timestamps, stored wins) instead of the replayed copy
      cur.workouts[cur.workouts.length - 1] = JSON.parse(JSON.stringify(w));
    });
    return cur;
  }

  function deleteWorkout(state, workoutId) {
    var next = JSON.parse(JSON.stringify(state));
    var removed = (next.workouts || []).filter(function (w) { return w.id === workoutId; })[0];
    if (!removed) return next;
    var remaining = (next.workouts || []).filter(function (w) { return w.id !== workoutId; });

    var base = JSON.parse(JSON.stringify(next));
    base.workouts = [];
    base.patternProgress = {};
    base.prs = [];
    var adapt = ensureAdaptations(base);
    adapt.stepDowns = {};
    adapt.reintroductions = {};

    // Debrief aches are re-created by the replay, so drop all of them from the base first
    // (mid-workout "Something hurts" flags and onboarding flags are kept).
    base.painFlags = (base.painFlags || []).filter(function (f) {
      return String(f.note || "").indexOf("Noted after") !== 0;
    });

    var rebuilt = replayDerivedState(base, remaining);

    // Block position: replay core sessions, honouring a manual "Restart Block" marker.
    var marker = next.block && next.block.restartMarker;
    var blockBase = {
      number: marker ? (marker.number || 1) : 1,
      week: 1,
      sessionsInWeek: 0,
      nextDayKey: "A",
      startedAt: marker ? marker.startedAt : ((next.block && next.block.startedAt) || localISO())
    };
    var counted = remaining;
    if (marker && Array.isArray(marker.priorIds)) {
      counted = remaining.filter(function (w) { return marker.priorIds.indexOf(w.id) === -1; });
      blockBase.restartMarker = marker;
    }
    var sim = JSON.parse(JSON.stringify(rebuilt));
    sim.workouts = [];
    sim.block = blockBase;
    sim.patternProgress = {};
    sim.prs = [];
    sim.painFlags = [];
    var simAdapt = ensureAdaptations(sim);
    simAdapt.stepDowns = {};
    simAdapt.reintroductions = {};
    var after = replayDerivedState(sim, counted);
    rebuilt.block = after.block;
    if (marker) rebuilt.block.restartMarker = marker;
    return rebuilt;
  }

  function restartBlock(state, todayISO) {
    var next = JSON.parse(JSON.stringify(state));
    var today = todayISO || localISO();
    var num = (next.block && next.block.number) || 1;
    next.block = {
      number: num,
      week: 1,
      sessionsInWeek: 0,
      nextDayKey: "A",
      startedAt: today,
      restartMarker: {
        number: num,
        startedAt: today,
        priorIds: (next.workouts || []).map(function (w) { return w.id; })
      }
    };
    return next;
  }

  // ── WEEKLY COACH REVIEW GENERATOR ─────────────────────────────────────────
  function generateWeeklyReview(state, todayISO) {
    var today = todayISO || localISO();
    var weekInfo = getSessionsThisWeek(state, today);
    var target = (state.profile && state.profile.weeklyTarget) || 3;
    var streak = getWeeklyStreak(state, today);
    var gap = getLastWorkoutGap(state, today);
    var adaptiveHint = getAdaptiveTargetSuggestion(state, today);
    var activePain = (state.painFlags || []).filter(function (f) { return f.active; });

    var wins = [];
    if (weekInfo.totalCount >= target) {
      wins.push("Hit your weekly target (" + weekInfo.totalCount + " of " + target + " sessions).");
    } else if (weekInfo.totalCount > 0) {
      wins.push("Logged " + weekInfo.totalCount + " of " + target + " sessions so far this week.");
    }
    if (streak >= 2) wins.push(streak + "-week consistency streak active.");
    if (weekInfo.cardioMinutes > 0) wins.push(weekInfo.cardioMinutes + " minutes of conditioning logged this week.");

    var weekWins = [];
    weekInfo.workouts.forEach(function (w) {
      (w.wins || []).forEach(function (msg) { weekWins.push(msg); });
    });
    if (weekWins.length) wins.push(weekWins[0]);

    var focus = [];
    if (gap.isReEntry) {
      focus.push("Ease back in with your lighter Re-entry session—no need to make up missed weeks.");
    } else if (weekInfo.totalCount < target) {
      var left = target - weekInfo.totalCount;
      focus.push(left + " more session" + (left > 1 ? "s" : "") + " this week to hit your goal—Express 25-min mode counts.");
    } else if (weekInfo.coreCount >= 3 && weekInfo.totalCount === 3) {
      focus.push("Core lifting is done—optional Day D Conditioning is ready if you want a 4th day.");
    }
    if (activePain.length) {
      focus.push("Monitoring " + activePain.map(function (p) { return p.joint.replace("_", " "); }).join(", ") + " with joint-friendly exercise swaps.");
    }

    var block = state.block || { number: 1, week: 1 };
    var weekMeta = MESOCYCLE_WEEKS[Math.max(0, Math.min(5, block.week - 1))];
    var nextTarget = "Block " + block.number + ", Week " + block.week + " (" + weekMeta.name + "): " + weekMeta.focus;

    return {
      sessionsDone: weekInfo.totalCount,
      weeklyTarget: target,
      streak: streak,
      cardioMinutes: weekInfo.cardioMinutes,
      wins: wins.length ? wins : ["Fresh week ahead—one focused session builds momentum."],
      focus: focus.length ? focus : ["Keep reps smooth and log honest effort so your weights auto-progress."],
      nextTarget: nextTarget,
      adaptiveHint: adaptiveHint
    };
  }


  // ── MUSCLE ANATOMY HEATMAP & BALANCE ANALYZER ──
  var MAJOR_BALANCE_GROUPS = [
    "quads", "hamstrings", "glutes", "chest", "lats", "upper_back",
    "front_delts", "side_delts", "rear_delts", "abs", "biceps", "triceps", "calves"
  ];

  function computeMuscleHeatmap(state, timeframe, todayOverride) {
    var tf = timeframe || "30d";
    var today = todayOverride || localISO();
    var workouts = (state && state.workouts) ? state.workouts.slice() : [];
    // Sort newest first
    workouts.sort(function (a, b) {
      if (a.date === b.date) return (b.id || "").localeCompare(a.id || "");
      return a.date < b.date ? 1 : -1;
    });

    var filtered = [];
    if (tf === "last3") {
      filtered = workouts.slice(0, 3);
    } else {
      var windowDays = tf === "2d" ? 2 : tf === "7d" ? 7 : tf === "1y" ? 365 : 30;
      filtered = workouts.filter(function (w) {
        return daysBetween(w.date, today) <= windowDays;
      });
    }

    var groups = lib.MUSCLE_GROUPS || {};
    var stats = {};
    Object.keys(groups).forEach(function (id) {
      stats[id] = {
        id: id,
        label: groups[id].label,
        region: groups[id].region,
        effectiveSets: 0,
        primarySets: 0,
        secondarySets: 0,
        exercises: {}
      };
    });

    filtered.forEach(function (w) {
      (w.exercises || []).forEach(function (exRec) {
        var ex = getAllExercises(state)[exRec.exId || exRec.exerciseId];
        if (!ex) return;
        var setCount = (exRec.sets || []).length;
        if (!setCount) return;
        (ex.primaryMuscles || []).forEach(function (mId) {
          if (!stats[mId]) return;
          stats[mId].effectiveSets += setCount;
          stats[mId].primarySets += setCount;
          stats[mId].exercises[ex.name] = (stats[mId].exercises[ex.name] || 0) + setCount;
        });
        (ex.secondaryMuscles || []).forEach(function (mId) {
          if (!stats[mId]) return;
          stats[mId].effectiveSets += setCount * 0.5;
          stats[mId].secondarySets += setCount;
          stats[mId].exercises[ex.name] = (stats[mId].exercises[ex.name] || 0) + setCount;
        });
      });
    });

    var maxSets = 0;
    var list = Object.keys(stats).map(function (id) {
      var s = stats[id];
      s.effectiveSets = Math.round(s.effectiveSets * 10) / 10;
      if (s.effectiveSets > maxSets) maxSets = s.effectiveSets;
      s.exerciseList = Object.keys(s.exercises).map(function (name) {
        return { name: name, sets: s.exercises[name] };
      }).sort(function (a, b) { return b.sets - a.sets; });
      return s;
    });

    // Assign intensity level 0..4
    list.forEach(function (s) {
      if (s.effectiveSets <= 0) {
        s.level = 0;
      } else {
        var ratio = maxSets > 0 ? s.effectiveSets / maxSets : 0;
        if (ratio >= 0.78) s.level = 4;
        else if (ratio >= 0.5) s.level = 3;
        else if (ratio >= 0.25) s.level = 2;
        else s.level = 1;
      }
    });

    var worked = list.filter(function (s) { return s.effectiveSets > 0; })
      .sort(function (a, b) { return b.effectiveSets - a.effectiveSets; });
    var topMuscles = worked.slice(0, 3);

    var underworked = MAJOR_BALANCE_GROUPS.map(function (id) { return stats[id]; })
      .filter(function (s) { return s && (s.effectiveSets === 0 || (maxSets >= 4 && s.effectiveSets < maxSets * 0.25)); })
      .sort(function (a, b) { return a.effectiveSets - b.effectiveSets; })
      .slice(0, 3);

    var tfLabel = tf === "2d" ? "the last 2 days" : tf === "last3" ? "your last 3 sessions" : tf === "7d" ? "the last 7 days" : tf === "1y" ? "the last year" : "the last 30 days";

    // Compute Even-vs-Skewed Balance Summary across Upper Push, Upper Pull, Core, Lower
    var regTotals = { upper_push: 0, upper_pull: 0, core: 0, lower: 0 };
    list.forEach(function (s) {
      if (regTotals[s.region] !== undefined) regTotals[s.region] += s.effectiveSets;
    });
    var upperSum = regTotals.upper_push + regTotals.upper_pull;
    var lowerSum = regTotals.lower;
    var totalReg = upperSum + lowerSum + regTotals.core;
    var balanceStatus = "Getting Started";
    var balanceTone = "cobalt";
    if (filtered.length > 0 && totalReg > 0) {
      if (upperSum > lowerSum * 1.75 && lowerSum < 4) {
        balanceStatus = "Skewed Toward Upper Body";
        balanceTone = "amber";
      } else if (lowerSum > upperSum * 1.75 && upperSum < 4) {
        balanceStatus = "Skewed Toward Lower Body";
        balanceTone = "amber";
      } else if (regTotals.upper_push > regTotals.upper_pull * 1.7 && regTotals.upper_push >= 4) {
        balanceStatus = "Push-Heavy (Add Rows/Pulls)";
        balanceTone = "amber";
      } else if (regTotals.upper_pull > regTotals.upper_push * 1.7 && regTotals.upper_pull >= 4) {
        balanceStatus = "Pull-Heavy (Add Presses)";
        balanceTone = "amber";
      } else {
        balanceStatus = "Evenly Balanced";
        balanceTone = "green";
      }
    }
    var balanceInsight = "";
    if (!filtered.length) {
      balanceInsight = "Complete your first workout to light up your anatomy map and see which muscles are getting the most work.";
    } else if (!underworked.length) {
      balanceInsight = "Super balanced training across " + tfLabel + "! Strongest focus on " +
        topMuscles.map(function (m) { return m.label + " (" + m.effectiveSets + ")"; }).join(", ") + ".";
    } else {
      var topStr = topMuscles.slice(0, 2).map(function (m) { return m.label + " (" + m.effectiveSets + " sets)"; }).join(" & ");
      var underStr = underworked.slice(0, 2).map(function (m) { return m.label; }).join(" and ");
      var recDay = underworked.some(function (m) { return m.id === "hamstrings" || m.id === "rear_delts" || m.id === "lats" || m.id === "side_delts"; })
        ? "Day B (Athletic)"
        : underworked.some(function (m) { return m.id === "chest" || m.id === "quads"; })
          ? "Day A (Strength)"
          : "Day C (Muscle)";
      balanceInsight = "Leading work over " + tfLabel + ": " + topStr + ". " +
        underStr + (underworked.length === 1 ? " is" : " are") + " currently underworked—your next " + recDay + " session will help balance this out.";
    }

    return {
      timeframe: tf,
      sessionCount: filtered.length,
      maxSets: maxSets,
      muscles: stats,
      topMuscles: topMuscles,
      underworkedMuscles: underworked,
      balanceStatus: balanceStatus,
      balanceTone: balanceTone,
      balanceInsight: balanceInsight
    };
  }


  // ── 6-AXIS MUSCLE DISTRIBUTION RADAR (CURRENT VS PREVIOUS EQUIVALENT WINDOW) ──
  var RADAR_AXES = [
    { id: "chest",     label: "Chest",     muscles: ["chest"] },
    { id: "back",      label: "Back",      muscles: ["upper_back", "lats", "traps", "lower_back"] },
    { id: "shoulders", label: "Shoulders", muscles: ["front_delts", "side_delts", "rear_delts"] },
    { id: "arms",      label: "Arms",      muscles: ["biceps", "triceps", "forearms"] },
    { id: "core",      label: "Core",      muscles: ["abs", "obliques"] },
    { id: "legs",      label: "Legs",      muscles: ["quads", "hamstrings", "glutes", "calves"] }
  ];

  function scoreAxesFromWorkouts(wkts, allExs) {
    allExs = allExs || EXERCISES;
    var raw = { chest: 0, back: 0, shoulders: 0, arms: 0, core: 0, legs: 0 };
    var muscleToAxis = {};
    RADAR_AXES.forEach(function (a) {
      a.muscles.forEach(function (m) { muscleToAxis[m] = a.id; });
    });
    wkts.forEach(function (w) {
      (w.exercises || []).forEach(function (exRec) {
        var ex = allExs[exRec.exId || exRec.exerciseId];
        if (!ex) return;
        var sc = (exRec.sets || []).length;
        if (!sc) return;
        var hitPrim = {};
        (ex.primaryMuscles || []).forEach(function (m) {
          var ax = muscleToAxis[m];
          if (ax && !hitPrim[ax]) { raw[ax] += sc; hitPrim[ax] = true; }
        });
        var hitSec = {};
        (ex.secondaryMuscles || []).forEach(function (m) {
          var ax = muscleToAxis[m];
          if (ax && !hitPrim[ax] && !hitSec[ax]) { raw[ax] += sc * 0.5; hitSec[ax] = true; }
        });
      });
    });
    Object.keys(raw).forEach(function (k) { raw[k] = Math.round(raw[k] * 10) / 10; });
    return raw;
  }

  function computeMuscleRadar(state, timeframe, todayOverride) {
    var tf = timeframe || "30d";
    var today = todayOverride || localISO();
    var workouts = (state && state.workouts) ? state.workouts.slice() : [];
    workouts.sort(function (a, b) {
      if (a.date === b.date) return (b.id || "").localeCompare(a.id || "");
      return a.date < b.date ? 1 : -1;
    });

    var curW = [], prevW = [];
    if (tf === "last3") {
      curW = workouts.slice(0, 3);
      prevW = workouts.slice(3, 6);
    } else {
      var win = tf === "2d" ? 2 : tf === "7d" ? 7 : tf === "1y" ? 365 : 30;
      curW = workouts.filter(function (w) {
        var d = daysBetween(w.date, today);
        return d >= 0 && d <= win;
      });
      prevW = workouts.filter(function (w) {
        var d = daysBetween(w.date, today);
        return d > win && d <= win * 2;
      });
    }

    var current = scoreAxesFromWorkouts(curW);
    var previous = scoreAxesFromWorkouts(prevW);
    var maxVal = 1;
    RADAR_AXES.forEach(function (a) {
      if (current[a.id] > maxVal) maxVal = current[a.id];
      if (previous[a.id] > maxVal) maxVal = previous[a.id];
    });

    return {
      timeframe: tf,
      axes: RADAR_AXES,
      current: current,
      previous: previous,
      hasPrevious: prevW.length > 0,
      maxVal: maxVal
    };
  }

  function getLast7DaysActivity(state, todayOverride) {
    var todayStr = todayOverride || localISO();
    var parts = todayStr.split("-");
    var base = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var wSet = {};
    ((state && state.workouts) || []).forEach(function (w) { wSet[w.date] = true; });
    var cSet = {};
    ((state && state.cardio) || []).forEach(function (c) { cSet[c.date] = true; });
    var DOW = ["S", "M", "T", "W", "T", "F", "S"];
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
      var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      days.push({
        iso: iso,
        dow: DOW[d.getDay()],
        dayNum: d.getDate(),
        isToday: i === 0,
        trained: !!wSet[iso],
        cardio: !!cSet[iso]
      });
    }
    return days;
  }

  // ── LAST TIME VS TODAY + LIVE PR HELPER ──
  function getExerciseHistory(state, exerciseId, pattern) {
    var workouts = (state && state.workouts) ? state.workouts : [];
    var lastMatch = null;
    var bestWeight = 0;
    var bestReps = 0;
    var bestE1RM = 0;
    var allExs = getAllExercises(state);
    var ex = allExs[exerciseId];
    var isBW = ex ? ex.isBodyweight : false;

    for (var i = 0; i < workouts.length; i++) {
      var w = workouts[i];
      var exs = w.exercises || [];
      for (var j = 0; j < exs.length; j++) {
        var rec = exs[j];
        var recId = rec.exId || rec.exerciseId;
        if (recId === exerciseId || (!lastMatch && pattern && rec.pattern === pattern && !allExs[recId])) {
          var sets = rec.sets || [];
          if (!sets.length) continue;
          if (!lastMatch || w.date >= lastMatch.date) {
            lastMatch = { date: w.date, sets: sets, exerciseName: rec.name || (ex && ex.name) || "" };
          }
          sets.forEach(function (s) {
            var wt = Number(s.weight) || 0;
            var rp = Number(s.reps) || 0;
            if (wt > bestWeight) bestWeight = wt;
            if (rp > bestReps) bestReps = rp;
            var e1rm = wt > 0 ? Math.round(wt * (1 + rp / 30)) : rp;
            if (e1rm > bestE1RM) bestE1RM = e1rm;
          });
        }
      }
    }

    var summaryText = null;
    if (lastMatch && lastMatch.sets.length) {
      var repsList = lastMatch.sets.map(function (s) { return s.reps; }).join(", ");
      if (isBW) {
        summaryText = "BW × " + repsList;
      } else {
        var wts = lastMatch.sets.map(function (s) { return Number(s.weight) || 0; });
        var allSame = wts.every(function (v) { return v === wts[0]; });
        summaryText = allSame
          ? (wts[0] + " lb × " + repsList)
          : lastMatch.sets.map(function (s) { return (s.weight || 0) + "×" + s.reps; }).join(", ");
      }
    }

    return {
      lastSession: lastMatch ? { date: lastMatch.date, sets: lastMatch.sets, summaryText: summaryText } : null,
      bestWeight: bestWeight,
      bestReps: bestReps,
      bestE1RM: bestE1RM
    };
  }

  // ── SMART WARM-UP SET RAMP FOR HEAVY COMPOUND GYM LIFTS ──
  function getWarmupSetSuggestion(exercise, targetWeight) {
    if (!exercise || !exercise.compound || exercise.isBodyweight || exercise.loc !== "gym") return null;
    var w = Number(targetWeight) || 0;
    if (w < 30) return null;
    var step = exercise.step || 5;
    function roundToStep(val) {
      return Math.max(step, Math.round(val / step) * step);
    }
    var sets = [];
    if (w >= 115) {
      sets.push({ weight: roundToStep(w * 0.45), reps: 8, label: "Ramp 1" });
      sets.push({ weight: roundToStep(w * 0.7), reps: 5, label: "Ramp 2" });
    } else {
      sets.push({ weight: roundToStep(w * 0.55), reps: 8, label: "Primer Set" });
    }
    return {
      sets: sets,
      note: "Light primer to groove the pattern and warm up your joints before working sets."
    };
  }

  // ── SPECIFIC ENCOURAGING PT SESSION COMMENTARY & CONFETTI TRIGGER ──
  function generateSessionCommentary(stateBefore, sessionResult, outcome) {
    var exs = (sessionResult && sessionResult.exercises) || [];
    var totalLogged = 0;
    var totalTarget = 0;
    var totalVolume = 0;
    var prs = [];

    exs.forEach(function (exRec) {
      var sets = exRec.sets || [];
      totalLogged += sets.length;
      totalTarget += exRec.targetSets || sets.length;
      var hist = getExerciseHistory(stateBefore, exRec.exerciseId, exRec.pattern);
      var exObj = getAllExercises(stateBefore)[exRec.exId || exRec.exerciseId];
      var isBW = exObj ? exObj.isBodyweight : false;
      var beatBest = false;
      var topSetLabel = "";
      sets.forEach(function (s) {
        var wt = Number(s.weight) || 0;
        var rp = Number(s.reps) || 0;
        totalVolume += wt > 0 ? wt * rp : rp * 10;
        var e1rm = wt > 0 ? Math.round(wt * (1 + rp / 30)) : rp;
        if (hist.lastSession && e1rm > hist.bestE1RM) {
          beatBest = true;
          topSetLabel = isBW ? ("BW × " + rp + " reps") : (wt + " lb × " + rp);
        }
      });
      if (beatBest) {
        prs.push((exObj ? exObj.name : exRec.name) + " (" + topSetLabel + ")");
      }
    });

    var hitAllTargets = totalTarget > 0 && totalLogged >= totalTarget;
    var afterState = outcome && outcome.state ? outcome.state : stateBefore;
    var wkAfter = getSessionsThisWeek(afterState);
    var wkTarget = (afterState.profile && afterState.profile.weeklyTarget) || 3;
    var closedRing = wkAfter.totalCount >= wkTarget && getSessionsThisWeek(stateBefore).totalCount < wkTarget;
    var gap = getLastWorkoutGap(stateBefore);
    var bouncedBack = gap !== null && gap >= 7;
    var isLowEnergy = sessionResult && (sessionResult.readiness === "low" || sessionResult.readiness === "low_energy");
    var isExpress = sessionResult && sessionResult.readiness === "express";

    var headline = "Strong Work Today!";
    if (prs.length > 0) headline = "New PR Unlocked!";
    else if (closedRing) headline = "Weekly Ring Closed!";
    else if (bouncedBack) headline = "Welcome Back — Momentum Restarted!";
    else if (hitAllTargets) headline = "100% Target Crushed!";
    else if (isLowEnergy) headline = "Smart Low-Energy Win!";

    var lines = [];
    if (prs.length > 0) {
      lines.push("You beat your previous best on " + prs.slice(0, 2).join(" and ") + "—real measurable strength gain.");
    }
    if (hitAllTargets) {
      lines.push("You nailed all " + totalLogged + " of " + totalTarget + " target sets" + (totalVolume > 0 ? " (~" + totalVolume.toLocaleString() + " lb total work)" : "") + ".");
    } else if (totalLogged > 0) {
      lines.push("You banked " + totalLogged + " quality working sets—showing up beats perfection every single time.");
    }
    if (closedRing) {
      lines.push("That locks in " + wkAfter.totalCount + "/" + wkTarget + " sessions this week. Your consistency engine is rolling.");
    } else if (bouncedBack) {
      lines.push("Coming back after " + gap + " days away is the hardest rep of all, and you just crushed it.");
    } else if (isLowEnergy) {
      lines.push("Training smart on a low-energy day keeps your habit intact without digging a recovery hole.");
    } else if (isExpress) {
      lines.push("Focused Express session done in " + (sessionResult.durationMin || 25) + " min—high ROI on a busy day.");
    } else {
      var remaining = Math.max(0, wkTarget - wkAfter.totalCount);
      if (remaining > 0) {
        lines.push("Just " + remaining + " more session" + (remaining > 1 ? "s" : "") + " left to close your weekly ring.");
      }
    }

    return {
      headline: headline,
      lines: lines,
      prs: prs,
      hitAllTargets: hitAllTargets,
      totalLogged: totalLogged,
      totalTarget: totalTarget,
      totalVolume: totalVolume,
      shouldCelebrate: totalLogged > 0 && (hitAllTargets || prs.length > 0 || closedRing || totalLogged >= 4)
    };
  }

  // ── INTERACTIVE SMART COACH Q&A / QUICK ADJUST ──
  function answerCoachQuestion(state, questionId) {
    var loc = (state.profile && state.profile.defaultLocation) || "gym";
    var plan = buildSessionPlan(state, { location: loc, readiness: "normal" });
    var target = (state.profile && state.profile.weeklyTarget) || 3;

    if (questionId === "why_weights") {
      var samples = plan.exercises.slice(0, 3).map(function (it) {
        var wStr = it.exercise.isBodyweight ? ("BW × " + it.targetReps + " reps") : (it.targetWeight + " lb × " + it.targetReps);
        return it.exercise.name + " (" + wStr + ")";
      }).join(" · ");
      return {
        title: "Why These Weights Today",
        body: "You're in Block " + ((state.block && state.block.number) || 1) + ", Week " + ((state.block && state.block.week) || 1) + " (" + plan.weekMeta.name + "). " +
          "We use double progression: hit the top of your rep range with crisp form and I automatically bump the load next time. " +
          "Up next (" + plan.dayDef.title + "): " + samples + "."
      };
    }
    if (questionId === "sore_body") {
      return {
        title: "Training Smart While Sore",
        body: "Mild muscle soreness is normal and light blood flow actually speeds recovery. Switch today's readiness to Low Energy (drops 1 set & trims load ~10% while keeping your habit alive), or swap any exercise that feels sharp using 'Something Hurts'.",
        action: { type: "set_readiness_low", label: "Switch Today to Low Energy" }
      };
    }
    if (questionId === "two_days") {
      return {
        title: "Busy Week? 2 Days Still Builds Strength",
        body: "Research shows 2 quality full-body sessions per week preserves and builds real strength and muscle while protecting your streak. You're currently set to " + target + " days/week—want to dial your target to 2 days until life settles down?",
        action: target !== 2 ? { type: "set_target_2", label: "Set Weekly Target to 2 Days" } : null
      };
    }
    if (questionId === "muscle_balance") {
      var hm = computeMuscleHeatmap(state, "30d");
      return {
        title: "Your 30-Day Muscle Balance",
        body: hm.balanceInsight
      };
    }
    if (questionId === "fat_loss_protein") {
      return {
        title: "Fat-Loss & Recovery Targets",
        body: "Keep resistance training as your #1 anchor so weight lost comes from fat, not muscle. Aim for a palm-and-a-half of lean protein at each meal (roughly 0.7–0.8g per lb of goal bodyweight), 7,000–9,000 daily steps on non-lifting days, and 7+ hours of sleep."
      };
    }
    return { title: "Coach Tip", body: "Show up, control every rep, and let the progression engine do the math." };
  }


  // ── CUSTOM EXERCISES & PINNED NOTES ───────────────────────────────────────
  function getAllExercises(state) {
    var merged = {};
    Object.keys(EXERCISES).forEach(function (k) { merged[k] = EXERCISES[k]; });
    var custom = (state && state.customExercises) || {};
    Object.keys(custom).forEach(function (k) { merged[k] = custom[k]; });
    return merged;
  }

  function addCustomExercise(state, input) {
    var next = JSON.parse(JSON.stringify(state));
    next.customExercises = next.customExercises || {};
    var name = String((input && input.name) || "").trim();
    if (!name) throw new Error("Exercise name is required");
    var slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 28);
    var id = "custom_" + slug + "_" + (Date.now().toString(36).slice(-4));
    var pattern = (input.pattern && PATTERNS[input.pattern]) ? input.pattern : "horizontal_push";
    var isBW = !!input.isBodyweight || input.equipment === "Bodyweight";
    var primary = Array.isArray(input.primaryMuscles) && input.primaryMuscles.length ? input.primaryMuscles : ["chest"];
    var secondary = Array.isArray(input.secondaryMuscles) ? input.secondaryMuscles : [];
    var diagramMap = {
      squat: "squat", hinge: "hinge", horizontal_push: "push", vertical_push: "press",
      horizontal_pull: "row", vertical_pull: "pull", lunge: "lunge", core: "core", conditioning: "cardio"
    };
    var exObj = {
      id: id,
      name: name,
      pattern: pattern,
      loc: isBW ? "home" : (input.loc || "gym"),
      equipment: input.equipment || (isBW ? "Bodyweight" : "Dumbbell"),
      cues: [
        (input.cue && String(input.cue).trim()) || "Control the lowering phase and move through a smooth, pain-free range.",
        "Brace your core, breathe steadily, and finish every rep with crisp posture."
      ],
      diagram: diagramMap[pattern] || "push",
      repRange: Array.isArray(input.repRange) && input.repRange.length === 2 ? input.repRange : [8, 12],
      restSec: Number(input.restSec) || 75,
      isBodyweight: isBW,
      startWeight: isBW ? 0 : (Number(input.startWeight) || 25),
      step: 5,
      jointLoad: [],
      compound: true,
      primaryMuscles: primary,
      secondaryMuscles: secondary,
      custom: true
    };
    next.customExercises[id] = exObj;
    return { state: next, exercise: exObj };
  }

  function saveExerciseNote(state, exerciseId, noteText) {
    var next = JSON.parse(JSON.stringify(state));
    next.exerciseNotes = next.exerciseNotes || {};
    var clean = String(noteText || "").trim();
    if (clean) next.exerciseNotes[exerciseId] = clean;
    else delete next.exerciseNotes[exerciseId];
    return next;
  }

  // ── MULTI-SESSION STRUGGLE DETECTION, STEP-DOWN & SMART RE-INTRODUCTION ──
  function ensureAdaptations(st) {
    st.coachingAdaptations = st.coachingAdaptations || {};
    st.coachingAdaptations.stepDowns = st.coachingAdaptations.stepDowns || {};
    st.coachingAdaptations.reintroductions = st.coachingAdaptations.reintroductions || {};
    st.coachingAdaptations.dismissedExposure = st.coachingAdaptations.dismissedExposure || {};
    st.coachingAdaptations.dismissedStepDowns = st.coachingAdaptations.dismissedStepDowns || {};
    return st.coachingAdaptations;
  }

  function isStruggleSession(rec, ex) {
    var sets = (rec && rec.sets ? rec.sets : []).filter(function (s) { return s.done !== false; });
    if (!sets.length) return false;
    var minRep = (ex && ex.repRange && ex.repRange[0]) ? ex.repRange[0] : 8;
    var anyMissed = sets.some(function (s) { return s.effort === "missed"; });
    if (anyMissed) return true;
    var hardCount = sets.filter(function (s) { return s.effort === "hard" || s.effort === "missed"; }).length;
    var missedRepTarget = sets.some(function (s) { return s.effort === "hard" && (Number(s.reps) || 0) < minRep; });
    return missedRepTarget || hardCount >= Math.ceil(sets.length / 2);
  }

  function findStepDownAlternative(origEx, location, allExs) {
    if (!origEx) return null;
    allExs = allExs || EXERCISES;
    var loc = location || origEx.loc || "gym";
    var candidates = Object.keys(allExs).map(function (k) { return allExs[k]; }).filter(function (e) {
      return e.id !== origEx.id && e.pattern === origEx.pattern && !e.timedMinutes;
    });
    if (!candidates.length) return null;
    // Prefer same location, machine/supported/accessible equipment, or lower startWeight
    candidates.sort(function (a, b) {
      var locA = a.loc === loc ? 0 : 1;
      var locB = b.loc === loc ? 0 : 1;
      if (locA !== locB) return locA - locB;
      var accA = (a.equipment === "Machine" || a.equipment === "Cable" || a.equipment === "Dumbbell + Bench" || a.isBodyweight) ? 0 : 1;
      var accB = (b.equipment === "Machine" || b.equipment === "Cable" || b.equipment === "Dumbbell + Bench" || b.isBodyweight) ? 0 : 1;
      if (accA !== accB) return accA - accB;
      return (a.startWeight || 0) - (b.startWeight || 0);
    });
    return candidates[0];
  }

  function getExerciseSessionsChronological(state, exerciseId) {
    var workouts = (state && state.workouts) ? state.workouts : [];
    var out = [];
    for (var i = 0; i < workouts.length; i++) {
      var w = workouts[i];
      var exs = w.exercises || [];
      for (var j = 0; j < exs.length; j++) {
        var rec = exs[j];
        var recId = rec.exId || rec.exerciseId;
        if (recId === exerciseId) {
          out.push({ workout: w, rec: rec });
        }
      }
    }
    out.sort(function (a, b) { return String(a.workout.date || "").localeCompare(String(b.workout.date || "")); });
    return out;
  }

  function updateCoachingAdaptationsAfterWorkout(next, record, today, wins) {
    var adapt = ensureAdaptations(next);
    var allExs = getAllExercises(next);
    var loggedIds = {};
    (record.exercises || []).forEach(function (rec) {
      var id = rec.exId || rec.exerciseId;
      if (id) loggedIds[id] = rec;
    });

    // 1. Advance active step-downs if the user completed a solid session on the alternative
    Object.keys(adapt.stepDowns).forEach(function (origId) {
      var sd = adapt.stepDowns[origId];
      if (!sd || !sd.active) return;
      var altRec = loggedIds[sd.altExId];
      if (!altRec) return;
      var altEx = allExs[sd.altExId];
      if (!isStruggleSession(altRec, altEx)) {
        sd.sessionsLeft = Math.max(0, (sd.sessionsLeft || 2) - 1);
        sd.lastProgressDate = today;
        if (sd.sessionsLeft <= 0) {
          delete adapt.stepDowns[origId];
          var origEx = allExs[origId];
          var calW = sd.struggleWeight > 0 ? roundWeight(sd.struggleWeight * 0.9) : 0;
          adapt.reintroductions[origId] = {
            origExId: origId,
            origName: (origEx && origEx.name) || sd.origName,
            pattern: sd.pattern,
            calibratedWeight: calW,
            prevStruggleWeight: sd.struggleWeight || 0,
            createdAt: today,
            active: true,
            reason: "You nailed 2 smooth sessions on " + sd.altName + "—re-introducing " + ((origEx && origEx.name) || sd.origName) + (calW > 0 ? (" at " + calW + " lb (~10% lighter)") : " at a comfortable pace") + " to lock in clean reps."
          };
          if (wins) wins.push("Ready to re-introduce " + ((origEx && origEx.name) || sd.origName) + " next session!");
        }
      }
    });

    // 2. Complete active re-introductions if the user performed the original exercise solidly
    Object.keys(adapt.reintroductions).forEach(function (origId) {
      var re = adapt.reintroductions[origId];
      if (!re || !re.active) return;
      var origRec = loggedIds[origId];
      if (!origRec) return;
      var origEx = allExs[origId];
      if (!isStruggleSession(origRec, origEx)) {
        delete adapt.reintroductions[origId];
        if (wins) wins.push("Smooth comeback on " + ((origEx && origEx.name) || re.origName) + "!");
      }
    });

    // 3. Detect new 2-session struggle streaks on exercises logged in this workout
    Object.keys(loggedIds).forEach(function (exId) {
      if (adapt.stepDowns[exId] && adapt.stepDowns[exId].active) return;
      var origEx = allExs[exId];
      if (!origEx || origEx.timedMinutes) return;

      var history = getExerciseSessionsChronological(next, exId);
      if (history.length < 2) return;
      // Don't re-trigger if user explicitly kept original for this exact history length
      if (adapt.dismissedStepDowns[exId] && adapt.dismissedStepDowns[exId] >= history.length) return;

      var lastTwo = history.slice(-2);
      if (isStruggleSession(lastTwo[0].rec, origEx) && isStruggleSession(lastTwo[1].rec, origEx)) {
        var alt = findStepDownAlternative(origEx, record.location || origEx.loc, allExs);
        if (!alt) return;
        // Calculate struggle weight from the most recent struggle session
        var recentSets = (lastTwo[1].rec.sets || []).filter(function (s) { return s.done !== false; });
        var struggleW = recentSets.reduce(function (m, s) { return Math.max(m, Number(s.weight) || 0); }, 0);
        if (!struggleW && !origEx.isBodyweight) struggleW = origEx.startWeight || 25;

        // If this was a re-introduction that struggled again, clear re-intro and step back down
        if (adapt.reintroductions[exId]) delete adapt.reintroductions[exId];

        adapt.stepDowns[exId] = {
          origExId: exId,
          origName: origEx.name,
          altExId: alt.id,
          altName: alt.name,
          pattern: origEx.pattern,
          sessionsLeft: 2,
          struggleWeight: struggleW,
          createdAt: today,
          active: true,
          reason: "You've had to grind on " + origEx.name + " two sessions in a row—stepping to " + alt.name + " for 2 sessions to build smooth reps, then we'll bring it back at a comfortable weight."
        };
      }
    });
  }

  function getCoachingIntelligence(state, todayISO) {
    var today = todayISO || localISO();
    var adapt = (state && state.coachingAdaptations) || {};
    var allExs = getAllExercises(state);
    var loc = (state && state.profile && state.profile.defaultLocation) || "gym";

    var stepDowns = Object.keys(adapt.stepDowns || {}).map(function (k) { return adapt.stepDowns[k]; })
      .filter(function (sd) { return sd && sd.active; });

    var reintroductions = Object.keys(adapt.reintroductions || {}).map(function (k) { return adapt.reintroductions[k]; })
      .filter(function (r) { return r && r.active; });

    // Detect core exercises/patterns needing more exposure (14+ days unperformed or swapped away)
    var needsExposure = [];
    var workouts = (state && state.workouts) || [];
    if (workouts.length > 0) {
      // Build last-performed map by exId and by pattern
      var lastExDate = {};
      var lastPatDate = {};
      workouts.forEach(function (w) {
        (w.exercises || []).forEach(function (rec) {
          var id = rec.exId || rec.exerciseId;
          if (id && (!lastExDate[id] || w.date > lastExDate[id])) lastExDate[id] = w.date;
          if (rec.pattern && (!lastPatDate[rec.pattern] || w.date > lastPatDate[rec.pattern])) lastPatDate[rec.pattern] = w.date;
        });
      });

      // Check core slots from Days A, B, C for user's default location
      var seenCore = {};
      var swaps = (state && state.exerciseSwaps) || {};
      var dismissed = adapt.dismissedExposure || {};
      ["A", "B", "C"].forEach(function (dk) {
        var day = PROGRAM_DAYS[dk];
        (day.slots || []).forEach(function (slot, idx) {
          if (slot.pattern === "conditioning") return;
          var coreId = loc === "home" ? slot.homeId : slot.gymId;
          if (seenCore[coreId]) return;
          seenCore[coreId] = true;
          if (dismissed[coreId]) return;
          if (adapt.stepDowns && adapt.stepDowns[coreId] && adapt.stepDowns[coreId].active) return;

          var ex = allExs[coreId];
          if (!ex) return;
          var swapKey = loc + ":" + dk + ":" + idx;
          var wasSwappedAway = !!(swaps[swapKey] && swaps[swapKey] !== coreId);
          var lastDate = lastExDate[coreId] || null;
          var daysAgo = lastDate ? daysBetween(lastDate, today) : null;

          // Also check earliest workout date so we don't nag brand-new users on day 1
          var earliest = workouts.reduce(function (m, w) { return (!m || w.date < m) ? w.date : m; }, null);
          var accountSpanDays = earliest ? daysBetween(earliest, today) : 0;

          if (wasSwappedAway && (!lastDate || daysAgo >= 14)) {
            needsExposure.push({
              exId: coreId,
              name: ex.name,
              pattern: slot.pattern,
              patternLabel: PATTERNS[slot.pattern] ? PATTERNS[slot.pattern].label : slot.pattern,
              daysSince: daysAgo,
              reason: "Swapped away from your " + day.shortTitle + " plan — consider bringing " + ex.name + " back for a light exposure set soon."
            });
          } else if (lastDate && daysAgo >= 14) {
            needsExposure.push({
              exId: coreId,
              name: ex.name,
              pattern: slot.pattern,
              patternLabel: PATTERNS[slot.pattern] ? PATTERNS[slot.pattern].label : slot.pattern,
              daysSince: daysAgo,
              reason: "Not trained in " + daysAgo + " days — next " + day.shortTitle + " is a great chance to get fresh exposure on " + ex.name + "."
            });
          } else if (!lastDate && accountSpanDays >= 14) {
            needsExposure.push({
              exId: coreId,
              name: ex.name,
              pattern: slot.pattern,
              patternLabel: PATTERNS[slot.pattern] ? PATTERNS[slot.pattern].label : slot.pattern,
              daysSince: accountSpanDays,
              reason: "Hasn't been logged yet across your last " + accountSpanDays + " days — worth rotating in for balanced " + (PATTERNS[slot.pattern] ? PATTERNS[slot.pattern].short.toLowerCase() : "pattern") + " development."
            });
          }
        });
      });
    }

    return {
      stepDowns: stepDowns,
      reintroductions: reintroductions,
      needsExposure: needsExposure.slice(0, 4)
    };
  }

  function keepOriginalExercise(state, origExId) {
    var next = JSON.parse(JSON.stringify(state));
    var adapt = ensureAdaptations(next);
    var hist = getExerciseSessionsChronological(next, origExId);
    delete adapt.stepDowns[origExId];
    adapt.dismissedStepDowns[origExId] = hist.length;
    return next;
  }

  function dismissReintroduction(state, origExId) {
    var next = JSON.parse(JSON.stringify(state));
    var adapt = ensureAdaptations(next);
    delete adapt.reintroductions[origExId];
    return next;
  }

  function dismissExposureHint(state, exId, todayISO) {
    var next = JSON.parse(JSON.stringify(state));
    var adapt = ensureAdaptations(next);
    adapt.dismissedExposure[exId] = todayISO || localISO();
    return next;
  }

  // ── EXERCISE DETAIL METRICS & HISTORY (HEVY-STYLE DEEP DIVE) ─────────────
  function getExerciseDetailData(state, exerciseId) {
    var allExs = getAllExercises(state);
    var ex = allExs[exerciseId] || null;
    var isBW = ex ? !!ex.isBodyweight : false;
    var sessions = getExerciseSessionsChronological(state, exerciseId);

    var points = [];
    var historyFeed = [];
    var prs = {
      heaviestWeight: { value: 0, date: null },
      bestE1RM: { value: 0, date: null },
      bestSetVolume: { value: 0, date: null },
      maxReps: { value: 0, date: null },
      totalRepsBest: { value: 0, date: null }
    };

    sessions.forEach(function (entry) {
      var w = entry.workout;
      var rec = entry.rec;
      var sets = (rec.sets || []).filter(function (s) { return s.done !== false; });
      if (!sets.length) return;

      var heaviest = 0;
      var est1RM = 0;
      var bestSetVol = 0;
      var maxReps = 0;
      var totalReps = 0;
      var totalVol = 0;

      sets.forEach(function (s) {
        var wt = Number(s.weight) || 0;
        var rp = Number(s.reps) || 0;
        var e1 = wt > 0 ? Math.round(wt * (1 + rp / 30)) : 0;
        var vol = wt * rp;
        if (wt > heaviest) heaviest = wt;
        if (e1 > est1RM) est1RM = e1;
        if (vol > bestSetVol) bestSetVol = vol;
        if (rp > maxReps) maxReps = rp;
        totalReps += rp;
        totalVol += vol;
      });

      if (heaviest > prs.heaviestWeight.value) prs.heaviestWeight = { value: heaviest, date: w.date };
      if (est1RM > prs.bestE1RM.value) prs.bestE1RM = { value: est1RM, date: w.date };
      if (bestSetVol > prs.bestSetVolume.value) prs.bestSetVolume = { value: bestSetVol, date: w.date };
      if (maxReps > prs.maxReps.value) prs.maxReps = { value: maxReps, date: w.date };
      if (totalReps > prs.totalRepsBest.value) prs.totalRepsBest = { value: totalReps, date: w.date };

      var dayTitle = (w.dayKey && PROGRAM_DAYS[w.dayKey]) ? PROGRAM_DAYS[w.dayKey].title : (w.routineTitle || "Quick Routine");

      points.push({
        date: w.date,
        heaviestWeight: heaviest,
        est1RM: est1RM,
        bestSetVolume: bestSetVol,
        maxReps: maxReps,
        totalReps: totalReps,
        totalVolume: totalVol,
        setsCount: sets.length
      });

      historyFeed.push({
        workoutId: w.id,
        date: w.date,
        dayKey: w.dayKey,
        title: dayTitle,
        location: w.location || "gym",
        sets: sets
      });
    });

    historyFeed.reverse(); // newest first for History tab

    return {
      exercise: ex,
      isBodyweight: isBW,
      totalSessions: points.length,
      points: points,
      history: historyFeed,
      prs: prs
    };
  }

  // ── QUICK ROUTINES (ON-DEMAND FOCUSED SESSIONS WITHOUT DISTURBING BLOCK) ──
  var QUICK_ROUTINES = [
    {
      id: "at_home",
      title: "At Home",
      subtitle: "No-equipment full body",
      estMin: 28,
      location: "home",
      color: "accent",
      slots: [
        { pattern: "squat",           exId: "home_bw_squat",       sets: 3, main: true },
        { pattern: "horizontal_push", exId: "home_pushup",         sets: 3, main: true },
        { pattern: "hinge",           exId: "home_glute_bridge",   sets: 3, main: true },
        { pattern: "core",            exId: "home_dead_bug",       sets: 2, main: false }
      ]
    },
    {
      id: "gym",
      title: "Gym",
      subtitle: "Classic 4-move strength",
      estMin: 38,
      location: "gym",
      color: "cobalt",
      slots: [
        { pattern: "squat",           exId: "gym_goblet_squat",    sets: 3, main: true },
        { pattern: "horizontal_push", exId: "gym_db_bench",        sets: 3, main: true },
        { pattern: "vertical_pull",   exId: "gym_lat_pulldown",    sets: 3, main: true },
        { pattern: "core",            exId: "gym_pallof_press",    sets: 2, main: false }
      ]
    },
    {
      id: "dumbbells",
      title: "Dumbbells Only",
      subtitle: "Full-body DB flow",
      estMin: 32,
      location: "gym",
      color: "indigo",
      slots: [
        { pattern: "squat",           exId: "gym_goblet_squat",    sets: 3, main: true },
        { pattern: "hinge",           exId: "gym_db_rdl",          sets: 3, main: true },
        { pattern: "horizontal_push", exId: "gym_incline_db_press",sets: 3, main: true },
        { pattern: "horizontal_pull", exId: "gym_db_row",          sets: 3, main: true }
      ]
    },
    {
      id: "bodyweight",
      title: "Bodyweight",
      subtitle: "Calisthenics & core",
      estMin: 25,
      location: "home",
      color: "green",
      slots: [
        { pattern: "lunge",           exId: "home_reverse_lunge",  sets: 3, main: true },
        { pattern: "horizontal_push", exId: "home_pushup",         sets: 3, main: true },
        { pattern: "vertical_push",   exId: "home_pike_pushup",    sets: 2, main: true },
        { pattern: "core",            exId: "home_plank",          sets: 2, main: false }
      ]
    },
    {
      id: "cardio_hiit",
      title: "Cardio & HIIT",
      subtitle: "Conditioning & sweat",
      estMin: 22,
      location: "home",
      color: "accent",
      slots: [
        { pattern: "conditioning",    exId: "home_emom_cardio",    sets: 1, main: true },
        { pattern: "lunge",           exId: "home_march_hold",     sets: 2, main: false },
        { pattern: "core",            exId: "home_side_plank",     sets: 2, main: false }
      ]
    },
    {
      id: "travel_express",
      title: "Travel / Express",
      subtitle: "Fast 20m hotel session",
      estMin: 20,
      location: "home",
      color: "cobalt",
      slots: [
        { pattern: "squat",           exId: "home_bw_squat",       sets: 2, main: true },
        { pattern: "horizontal_push", exId: "home_incline_pushup", sets: 2, main: true },
        { pattern: "horizontal_pull", exId: "home_prone_ytw",      sets: 2, main: true }
      ]
    }
  ];

  function buildQuickRoutinePlan(state, routineId, opts) {
    opts = opts || {};
    var routine = QUICK_ROUTINES.find(function (r) { return r.id === routineId; }) || QUICK_ROUTINES[0];
    var allExs = getAllExercises(state);
    var block = (state && state.block) || { number: 1, week: 1 };
    var weekMeta = MESOCYCLE_WEEKS[Math.max(0, Math.min(5, (block.week || 1) - 1))];
    var loc = opts.location || routine.location;

    var exercises = routine.slots.map(function (slot, idx) {
      var ex = allExs[slot.exId] || EXERCISES.home_bw_squat;
      var prog = (state && state.patternProgress && state.patternProgress[slot.pattern]) || {};
      var targetWeight = ex.isBodyweight ? 0 : roundWeight(prog.gymWeight || ex.startWeight || 25);
      var targetReps = ex.isBodyweight ? (prog.homeReps || ex.repRange[0]) : (prog.gymReps || ex.repRange[0]);
      targetReps = Math.max(ex.repRange[0], Math.min(ex.repRange[1], targetReps));

      return {
        slotIndex: idx,
        pattern: slot.pattern,
        patternLabel: PATTERNS[slot.pattern] ? PATTERNS[slot.pattern].label : slot.pattern,
        main: !!slot.main,
        exercise: ex,
        sets: slot.sets,
        targetWeight: targetWeight,
        targetReps: targetReps,
        repRange: ex.repRange,
        restSec: ex.restSec,
        rirText: "Leave ~2–3 reps in the tank",
        isCalibration: !prog.calibrated && !ex.timedMinutes,
        painSwappedFrom: null,
        coachSwappedReason: null,
        stepDownInfo: null,
        reintroInfo: null,
        lastSummary: prog.lastDate
          ? (ex.isBodyweight ? ("Last: " + targetReps + " reps") : ("Last: " + targetWeight + " lb × " + targetReps))
          : "Quick routine — smooth, controlled reps"
      };
    });

    return {
      dayKey: "Q",
      routineId: routine.id,
      isQuickRoutine: true,
      dayDef: {
        key: "Q",
        shortTitle: routine.title,
        title: routine.title + " Routine",
        subtitle: routine.subtitle,
        estMin: routine.estMin,
        coreSession: false,
        why: "On-demand focused routine—counts toward your muscle heatmap, volume, and consistency without changing your 6-week block order."
      },
      location: loc,
      readiness: "normal",
      blockNumber: block.number,
      blockWeek: block.week,
      weekMeta: weekMeta,
      isReEntry: false,
      daysSinceLast: null,
      estMin: routine.estMin,
      briefingNote: "Quick Routine (" + routine.title + "): focused, standalone session that keeps your 6-week block right where you left it.",
      coachAdjustmentSummary: null,
      warmups: (WARMUPS.A || []).slice(0, 2),
      exercises: exercises,
      cooldowns: (COOLDOWNS.A || []).slice(0, 2)
    };
  }

  PT.MESOCYCLE_WEEKS = MESOCYCLE_WEEKS;
  PT.PROGRAM_DAYS = PROGRAM_DAYS;
  PT.localISO = localISO;
  PT.weekStartISO = weekStartISO;
  PT.daysBetween = daysBetween;
  PT.createDefaultState = createDefaultState;
  PT.getSessionsThisWeek = getSessionsThisWeek;
  PT.getLastWorkoutGap = getLastWorkoutGap;
  PT.getRecentWeeklyAverages = getRecentWeeklyAverages;
  PT.getWeeklyStreak = getWeeklyStreak;
  PT.getAdaptiveTargetSuggestion = getAdaptiveTargetSuggestion;
  PT.findPainFreeSubstitute = findPainFreeSubstitute;
  PT.getSwapOptions = getSwapOptions;
  PT.getRecommendedDayKey = getRecommendedDayKey;
  PT.buildSessionPlan = buildSessionPlan;
  PT.computeNextSetAdjustment = computeNextSetAdjustment;
  PT.completeWorkout = completeWorkout;
  // Rebuild derived progression (patternProgress, PRs, block position, debrief aches)
  // from the workout list — used after a cloud merge combines two devices' logs.
  function rebuildMergedState(state) {
    var next = JSON.parse(JSON.stringify(state));
    var remaining = next.workouts || [];
    var base = JSON.parse(JSON.stringify(next));
    base.workouts = [];
    base.patternProgress = {};
    base.prs = [];
    var adapt = ensureAdaptations(base);
    adapt.stepDowns = {};
    adapt.reintroductions = {};
    base.painFlags = (base.painFlags || []).filter(function (f) {
      return String(f.note || "").indexOf("Noted after") !== 0;
    });
    var rebuilt = replayDerivedState(base, remaining);
    var marker = next.block && next.block.restartMarker;
    var blockBase = {
      number: marker ? (marker.number || 1) : 1,
      week: 1,
      sessionsInWeek: 0,
      nextDayKey: "A",
      startedAt: marker ? marker.startedAt : ((next.block && next.block.startedAt) || localISO())
    };
    var counted = remaining;
    if (marker && Array.isArray(marker.priorIds)) {
      counted = remaining.filter(function (w) { return marker.priorIds.indexOf(w.id) === -1; });
      blockBase.restartMarker = marker;
    }
    var sim = JSON.parse(JSON.stringify(rebuilt));
    sim.workouts = [];
    sim.block = blockBase;
    sim.patternProgress = {};
    sim.prs = [];
    sim.painFlags = [];
    var simAdapt = ensureAdaptations(sim);
    simAdapt.stepDowns = {};
    simAdapt.reintroductions = {};
    var after = replayDerivedState(sim, counted);
    rebuilt.block = after.block;
    if (marker) rebuilt.block.restartMarker = marker;
    return rebuilt;
  }

  PT.rebuildMergedState = rebuildMergedState;
  PT.deleteWorkout = deleteWorkout;
  PT.restartBlock = restartBlock;
  PT.generateWeeklyReview = generateWeeklyReview;
  PT.computeMuscleHeatmap = computeMuscleHeatmap;
  PT.getExerciseHistory = getExerciseHistory;
  PT.getWarmupSetSuggestion = getWarmupSetSuggestion;
  PT.generateSessionCommentary = generateSessionCommentary;
  PT.answerCoachQuestion = answerCoachQuestion;
  PT.parseCoachNote = parseCoachNote;
  PT.computeMuscleRadar = computeMuscleRadar;
  PT.getLast7DaysActivity = getLast7DaysActivity;
  PT.getAllExercises = getAllExercises;
  PT.addCustomExercise = addCustomExercise;
  PT.saveExerciseNote = saveExerciseNote;
  PT.isStruggleSession = isStruggleSession;
  PT.findStepDownAlternative = findStepDownAlternative;
  PT.getCoachingIntelligence = getCoachingIntelligence;
  PT.keepOriginalExercise = keepOriginalExercise;
  PT.dismissReintroduction = dismissReintroduction;
  PT.dismissExposureHint = dismissExposureHint;
  PT.getExerciseDetailData = getExerciseDetailData;
  PT.QUICK_ROUTINES = QUICK_ROUTINES;
  PT.buildQuickRoutinePlan = buildQuickRoutinePlan;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      MESOCYCLE_WEEKS: MESOCYCLE_WEEKS,
      PROGRAM_DAYS: PROGRAM_DAYS,
      localISO: localISO,
      weekStartISO: weekStartISO,
      daysBetween: daysBetween,
      createDefaultState: createDefaultState,
      getSessionsThisWeek: getSessionsThisWeek,
      getLastWorkoutGap: getLastWorkoutGap,
      getRecentWeeklyAverages: getRecentWeeklyAverages,
      getWeeklyStreak: getWeeklyStreak,
      getAdaptiveTargetSuggestion: getAdaptiveTargetSuggestion,
      findPainFreeSubstitute: findPainFreeSubstitute,
      getSwapOptions: getSwapOptions,
      getRecommendedDayKey: getRecommendedDayKey,
      buildSessionPlan: buildSessionPlan,
      computeNextSetAdjustment: computeNextSetAdjustment,
      completeWorkout: completeWorkout,
      generateWeeklyReview: generateWeeklyReview,
      computeMuscleHeatmap: computeMuscleHeatmap,
      getExerciseHistory: getExerciseHistory,
      getWarmupSetSuggestion: getWarmupSetSuggestion,
      generateSessionCommentary: generateSessionCommentary,
      answerCoachQuestion: answerCoachQuestion,
      parseCoachNote: parseCoachNote,
      computeMuscleRadar: computeMuscleRadar,
      getLast7DaysActivity: getLast7DaysActivity,
      getAllExercises: getAllExercises,
      addCustomExercise: addCustomExercise,
      saveExerciseNote: saveExerciseNote,
      isStruggleSession: isStruggleSession,
      findStepDownAlternative: findStepDownAlternative,
      getCoachingIntelligence: getCoachingIntelligence,
      keepOriginalExercise: keepOriginalExercise,
      dismissReintroduction: dismissReintroduction,
      dismissExposureHint: dismissExposureHint,
      getExerciseDetailData: getExerciseDetailData,
      QUICK_ROUTINES: QUICK_ROUTINES,
      buildQuickRoutinePlan: buildQuickRoutinePlan,
      deleteWorkout: deleteWorkout,
      rebuildMergedState: rebuildMergedState,
      restartBlock: restartBlock
    };
  }
})(typeof window !== "undefined" ? window : globalThis);
