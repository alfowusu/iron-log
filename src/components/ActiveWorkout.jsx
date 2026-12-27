// Personal Trainer — Guided Full-Screen Active Workout (Anatomy Map, Last-Time PRs, Warm-Up Ramp, Edit/Undo Sets, Confetti & PT Commentary)
(function (root) {
  var PT = root.PT = root.PT || {};

  function fmtSec(s) {
    var m = Math.floor(s / 60);
    var rem = s % 60;
    return m + ":" + (rem < 10 ? "0" : "") + rem;
  }

  function fmtClock(totalSec) {
    var t = Math.max(0, Math.floor(totalSec || 0));
    var h = Math.floor(t / 3600);
    var m = Math.floor((t % 3600) / 60);
    var s = t % 60;
    var mm = (h > 0 && m < 10 ? "0" : "") + m;
    var ss = (s < 10 ? "0" : "") + s;
    return (h > 0 ? h + ":" : "") + mm + ":" + ss;
  }

  function holdTargetSeconds(ex, targetReps) {
    var base = Number(targetReps) || (ex.repRange && ex.repRange[0]) || 30;
    return ex.timedMinutes ? Math.max(60, Math.round(base * 60)) : Math.max(5, Math.round(base));
  }

  function RestRing(props) {
    var left = props.left || 0;
    var total = Math.max(1, props.total || 90);
    var size = 48, sw = 5, r = (size - sw) / 2, circ = 2 * Math.PI * r;
    var pct = Math.min(1, left / total);
    return (
      <div style={{ position: "relative", width: size + "px", height: size + "px", flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={"0 0 " + size + " " + size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={sw} />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--accent)" strokeWidth={sw}
            strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)}
            style={{ transition: "stroke-dashoffset 0.35s linear" }}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)" }}>
          <PT.Icons.Clock size={16} />
        </div>
      </div>
    );
  }

  function ActiveWorkout(props) {
    var Icons = PT.Icons;
    var AnatomyMap = PT.AnatomyMap;
    var ConfettiBurst = PT.ConfettiBurst;
    var plan = props.plan;
    var resume = props.resumeSnapshot || null;
    var soundEnabled = props.soundEnabled !== false;

    var phaseState = React.useState(function () { return (resume && resume.phase) || "warmup"; });
    var phase = phaseState[0], setPhase = phaseState[1];

    var startTsRef = React.useRef((resume && resume.startTs) || Date.now());

    // Live overall session elapsed clock (derived from persisted startTs so resume is accurate)
    var elapsedState = React.useState(function () { return Math.max(0, Math.floor((Date.now() - startTsRef.current) / 1000)); });
    var elapsedSec = elapsedState[0], setElapsedSec = elapsedState[1];

    // Exit / reset sheet (Save & Exit · Restart · Discard)
    var exitOpenState = React.useState(false);
    var exitOpen = exitOpenState[0], setExitOpen = exitOpenState[1];
    var restartKeyState = React.useState(0);
    var restartKey = restartKeyState[0], setRestartKey = restartKeyState[1];

    // Timed-exercise hold / interval countdown
    var holdTotalState = React.useState(0);
    var holdTotal = holdTotalState[0], setHoldTotal = holdTotalState[1];
    var holdLeftState = React.useState(0);
    var holdLeft = holdLeftState[0], setHoldLeft = holdLeftState[1];
    var holdRunState = React.useState(false);
    var holdRunning = holdRunState[0], setHoldRunning = holdRunState[1];
    var holdDoneState = React.useState(false);
    var holdDone = holdDoneState[0], setHoldDone = holdDoneState[1];
    var holdPausedState = React.useState(null); // elapsed seconds when paused early
    var holdPausedElapsed = holdPausedState[0], setHoldPausedElapsed = holdPausedState[1];
    var holdEndRef = React.useRef(0);

    var wuDoneState = React.useState(function () { return (resume && resume.wuDone) || {}; });
    var wuDone = wuDoneState[0], setWuDone = wuDoneState[1];
    var cdDoneState = React.useState(function () { return (resume && resume.cdDone) || {}; });
    var cdDone = cdDoneState[0], setCdDone = cdDoneState[1];

    var itemsState = React.useState(function () {
      if (resume && Array.isArray(resume.items) && resume.items.length) {
        return resume.items;
      }
      return plan.exercises.map(function (item) {
        return Object.assign({}, item, {
          loggedSets: [],
          nextWeight: item.targetWeight,
          nextReps: item.targetReps,
          coachFeedback: null,
          warmupDone: false
        });
      });
    });
    var items = itemsState[0], setItems = itemsState[1];

    var exIdxState = React.useState(function () {
      return (resume && typeof resume.exIdx === "number" && resume.exIdx < plan.exercises.length) ? resume.exIdx : 0;
    });
    var exIdx = exIdxState[0], setExIdx = exIdxState[1];

    var curItem = items[exIdx] || items[0];
    var curEx = curItem.exercise;

    var wtState = React.useState(curItem.nextWeight);
    var weight = wtState[0], setWeight = wtState[1];
    var rpState = React.useState(curItem.nextReps);
    var reps = rpState[0], setReps = rpState[1];
    var effState = React.useState("target");
    var effort = effState[0], setEffort = effState[1];

    // Collapsible anatomy & warm-up ramp toggles
    var showAnatState = React.useState(true);
    var showAnat = showAnatState[0], setShowAnat = showAnatState[1];
    var showDemoState = React.useState(true);
    var showDemo = showDemoState[0], setShowDemo = showDemoState[1];
    var moveDemoState = React.useState(null);
    var moveDemo = moveDemoState[0], setMoveDemo = moveDemoState[1];
    var showRampState = React.useState(false);
    var showRamp = showRampState[0], setShowRamp = showRampState[1];

    // Inline Edit / Undo state for logged sets
    var editIdxState = React.useState(null);
    var editIdx = editIdxState[0], setEditIdx = editIdxState[1];
    var editWtState = React.useState(0);
    var editWt = editWtState[0], setEditWt = editWtState[1];
    var editRpState = React.useState(0);
    var editRp = editRpState[0], setEditRp = editRpState[1];
    var editEffState = React.useState("target");
    var editEff = editEffState[0], setEditEff = editEffState[1];

    // Micro-encouragement toast
    var toastState = React.useState(null);
    var toast = toastState[0], setToast = toastState[1];

    // Rest timer
    var restLeftState = React.useState(0);
    var restLeft = restLeftState[0], setRestLeft = restLeftState[1];
    var restTotalState = React.useState(90);
    var restTotal = restTotalState[0], setRestTotal = restTotalState[1];
    var restRunState = React.useState(false);
    var restRunning = restRunState[0], setRestRunning = restRunState[1];

    // Sheets: null | "swap" | "hurt" | "overview"
    var sheetState = React.useState(null);
    var openSheet = sheetState[0], setOpenSheet = sheetState[1];

    // Something hurts state
    var hurtJointState = React.useState("shoulder");
    var hurtJoint = hurtJointState[0], setHurtJoint = hurtJointState[1];
    var hurtSevState = React.useState("mild");
    var hurtSev = hurtSevState[0], setHurtSev = hurtSevState[1];

    // Debrief state
    var feelState = React.useState("strong");
    var feel = feelState[0], setFeel = feelState[1];
    var noteState = React.useState("");
    var note = noteState[0], setNote = noteState[1];
    var acheJointState = React.useState("");
    var acheJoint = acheJointState[0], setAcheJoint = acheJointState[1];

    // Saved outcome + commentary
    var summaryState = React.useState(null);
    var summary = summaryState[0], setSummary = summaryState[1];

    // Sync inputs when switching exercises
    React.useEffect(function () {
      if (!curItem) return;
      setWeight(curItem.nextWeight);
      setReps(curItem.nextReps);
      setEffort("target");
      setEditIdx(null);
      setShowRamp(false);
    }, [exIdx, curEx.id]);

    // Auto-save active workout snapshot for bulletproof resume safety
    React.useEffect(function () {
      if (phase === "summary") {
        PT.clearActiveWorkout();
        return;
      }
      PT.saveActiveWorkout({
        plan: plan,
        phase: phase,
        wuDone: wuDone,
        cdDone: cdDone,
        items: items,
        exIdx: exIdx,
        startTs: startTsRef.current,
        savedAt: Date.now()
      });
    }, [phase, wuDone, cdDone, items, exIdx]);

    // Session clock tick
    React.useEffect(function () {
      function tick() { setElapsedSec(Math.max(0, Math.floor((Date.now() - startTsRef.current) / 1000))); }
      tick();
      var iv = setInterval(tick, 1000);
      return function () { clearInterval(iv); };
    }, [restartKey]);

    // Reset the hold timer whenever the exercise (or restart) changes
    React.useEffect(function () {
      var ex = curItem && curItem.exercise;
      var isTimed = !!(ex && (ex.timed || ex.timedMinutes));
      var tgt = isTimed ? holdTargetSeconds(ex, curItem.targetReps) : 0;
      setHoldTotal(tgt);
      setHoldLeft(tgt);
      setHoldRunning(false);
      setHoldDone(false);
      setHoldPausedElapsed(null);
    }, [exIdx, curEx.id, restartKey]);

    function applyHoldElapsed(elapsedSecVal) {
      var ex = curEx;
      if (ex.timedMinutes) {
        var mins = Math.round((elapsedSecVal / 60) * 10) / 10;
        setReps(mins > 0 ? mins : 0);
      } else {
        setReps(Math.max(0, Math.round(elapsedSecVal)));
      }
    }

    // Hold timer countdown (timestamp based so it stays accurate)
    React.useEffect(function () {
      if (!holdRunning) return;
      var iv = setInterval(function () {
        var left = Math.max(0, Math.ceil((holdEndRef.current - Date.now()) / 1000));
        if (left <= 0) {
          setHoldLeft(0);
          setHoldRunning(false);
          setHoldDone(true);
          setHoldPausedElapsed(null);
          applyHoldElapsed(holdTotal);
          if (soundEnabled && PT.playRestChime) PT.playRestChime();
        } else {
          setHoldLeft(left);
        }
      }, 250);
      return function () { clearInterval(iv); };
    }, [holdRunning, holdTotal, soundEnabled, curEx.id]);

    function startHold() {
      var from = holdLeft > 0 && !holdDone ? holdLeft : holdTotal;
      if (holdDone || holdLeft <= 0) {
        setHoldLeft(holdTotal);
        from = holdTotal;
      }
      setHoldDone(false);
      setHoldPausedElapsed(null);
      holdEndRef.current = Date.now() + from * 1000;
      setHoldRunning(true);
      setRestRunning(false);
      setRestLeft(0);
    }

    function pauseHold() {
      var left = Math.max(0, Math.ceil((holdEndRef.current - Date.now()) / 1000));
      setHoldRunning(false);
      setHoldLeft(left);
      var elapsed = Math.max(0, holdTotal - left);
      if (elapsed > 0 && left > 0) {
        setHoldPausedElapsed(elapsed);
        applyHoldElapsed(elapsed);
      }
    }

    function resetHold() {
      setHoldRunning(false);
      setHoldDone(false);
      setHoldPausedElapsed(null);
      setHoldLeft(holdTotal);
    }

    function restartWorkout() {
      startTsRef.current = Date.now();
      setElapsedSec(0);
      setItems(plan.exercises.map(function (item) {
        return Object.assign({}, item, {
          loggedSets: [],
          nextWeight: item.targetWeight,
          nextReps: item.targetReps,
          coachFeedback: null,
          warmupDone: false
        });
      }));
      setExIdx(0);
      setWuDone({});
      setCdDone({});
      setRestRunning(false);
      setRestLeft(0);
      setEditIdx(null);
      setToast(null);
      setPhase("warmup");
      setRestartKey(function (k) { return k + 1; });
      setExitOpen(false);
    }

    function renderExitSheet() {
      if (!exitOpen) return null;
      return (
        <div className="sheet-backdrop" data-testid="exit-sheet" onClick={function () { setExitOpen(false); }}>
          <div className="sheet-panel stack-sm" onClick={function (e) { e.stopPropagation(); }}>
            <div className="row-between" style={{ marginBottom: "4px" }}>
              <div>
                <div className="eyebrow">Workout In Progress · <span className="tabular">{fmtClock(elapsedSec)}</span></div>
                <div className="h2">Leave this workout?</div>
              </div>
              <button type="button" className="btn-ghost" aria-label="Close" onClick={function () { setExitOpen(false); }}>
                <Icons.Close size={20} />
              </button>
            </div>
            <button type="button" className="exit-option" data-testid="exit-save-btn" onClick={function () { setExitOpen(false); props.onCancel(); }}>
              <span className="exit-option-icon" style={{ background: "var(--cobalt-soft)", color: "var(--cobalt)" }}><Icons.Play size={18} /></span>
              <span>
                <span className="exit-option-title">Save &amp; Exit (Resume later)</span>
                <span className="exit-option-sub">Keeps every logged set. Pick up right where you left off from Today.</span>
              </span>
            </button>
            <button type="button" className="exit-option" data-testid="exit-restart-btn" onClick={restartWorkout}>
              <span className="exit-option-icon" style={{ background: "var(--amber-soft)", color: "var(--amber)" }}><Icons.Swap size={18} /></span>
              <span>
                <span className="exit-option-title">Restart Workout</span>
                <span className="exit-option-sub">Clears logged sets and resets the clock to 0:00, starting again from the warm-up.</span>
              </span>
            </button>
            <button type="button" className="exit-option" data-testid="exit-discard-btn" onClick={function () { setExitOpen(false); if (props.onDiscard) props.onDiscard(); else props.onCancel(); }}>
              <span className="exit-option-icon" style={{ background: "var(--red-soft)", color: "var(--red)" }}><Icons.Close size={18} /></span>
              <span>
                <span className="exit-option-title" style={{ color: "var(--red)" }}>Discard Session</span>
                <span className="exit-option-sub">Started by mistake? Cancels this session completely. Nothing is logged and Today stays fresh.</span>
              </span>
            </button>
            <button type="button" className="btn-subtle" data-testid="exit-keep-going-btn" onClick={function () { setExitOpen(false); }}>
              Keep Going
            </button>
          </div>
        </div>
      );
    }

    // Rest timer countdown + gentle Web Audio chime at 0:00
    React.useEffect(function () {
      if (!restRunning || restLeft <= 0) return;
      var t = setTimeout(function () {
        setRestLeft(function (s) {
          if (s <= 1) {
            setRestRunning(false);
            if (soundEnabled && PT.playRestChime) PT.playRestChime();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
      return function () { clearTimeout(t); };
    }, [restRunning, restLeft, soundEnabled]);

    // Auto-clear micro-encouragement toast
    React.useEffect(function () {
      if (!toast) return;
      var t = setTimeout(function () { setToast(null); }, 3200);
      return function () { clearTimeout(t); };
    }, [toast]);

    var exHistory = PT.getExerciseHistory(props.state, curEx.id, curItem.pattern);
    var warmupRamp = PT.getWarmupSetSuggestion(curEx, curItem.targetWeight);

    function toggleWarmup(id) {
      setWuDone(function (prev) {
        var n = Object.assign({}, prev);
        n[id] = !n[id];
        return n;
      });
    }

    function toggleCooldown(id) {
      setCdDone(function (prev) {
        var n = Object.assign({}, prev);
        n[id] = !n[id];
        return n;
      });
    }

    function toggleRampDone() {
      setItems(function (prev) {
        return prev.map(function (it, idx) {
          return idx === exIdx ? Object.assign({}, it, { warmupDone: !it.warmupDone }) : it;
        });
      });
    }

    function handleLogSet() {
      var loggedWeight = curEx.isBodyweight ? 0 : Math.max(0, Number(weight) || 0);
      var loggedReps = Math.max(1, Number(reps) || 1);
      var e1rm = loggedWeight > 0 ? Math.round(loggedWeight * (1 + loggedReps / 30)) : loggedReps;
      var isPR = !!(exHistory.lastSession && e1rm > exHistory.bestE1RM);

      var setEntry = { weight: loggedWeight, reps: loggedReps, effort: effort, isPR: isPR, done: true };
      var adj = PT.computeNextSetAdjustment(setEntry, curEx);

      var newCount = curItem.loggedSets.length + 1;
      setItems(function (prev) {
        return prev.map(function (it, idx) {
          if (idx !== exIdx) return it;
          return Object.assign({}, it, {
            loggedSets: it.loggedSets.concat([setEntry]),
            nextWeight: adj.weight,
            nextReps: adj.reps,
            coachFeedback: { tone: adj.tone, message: adj.message }
          });
        });
      });

      setWeight(adj.weight);
      setReps(adj.reps);
      setEffort("target");
      setEditIdx(null);
      if (curEx.timed || curEx.timedMinutes) resetHold();

      if (isPR) {
        setToast({ tone: "coral", text: "New PR on " + curEx.name + "! " + (loggedWeight > 0 ? (loggedWeight + " lb × " + loggedReps) : ("BW × " + loggedReps)) });
      } else if (newCount === curItem.sets) {
        setToast({ tone: "green", text: curEx.name + " complete! All " + curItem.sets + " target sets banked." });
      }

      if (newCount < curItem.sets && !curEx.timedMinutes) {
        var rs = curItem.restSec || 90;
        setRestTotal(rs);
        setRestLeft(rs);
        setRestRunning(true);
      } else {
        setRestRunning(false);
        setRestLeft(0);
      }
    }

    function openEditSet(idx) {
      if (editIdx === idx) {
        setEditIdx(null);
        return;
      }
      var s = curItem.loggedSets[idx];
      if (!s) return;
      setEditIdx(idx);
      setEditWt(s.weight || 0);
      setEditRp(s.reps || 1);
      setEditEff(s.effort || "target");
    }

    function saveEditedSet() {
      if (editIdx === null) return;
      setItems(function (prev) {
        return prev.map(function (it, idx) {
          if (idx !== exIdx) return it;
          var nextSets = it.loggedSets.map(function (s, si) {
            if (si !== editIdx) return s;
            return Object.assign({}, s, {
              weight: curEx.isBodyweight ? 0 : Math.max(0, Number(editWt) || 0),
              reps: Math.max(1, Number(editRp) || 1),
              effort: editEff
            });
          });
          return Object.assign({}, it, { loggedSets: nextSets });
        });
      });
      setEditIdx(null);
    }

    function removeLoggedSet(idxToRemove) {
      setItems(function (prev) {
        return prev.map(function (it, idx) {
          if (idx !== exIdx) return it;
          var nextSets = it.loggedSets.filter(function (_, si) { return si !== idxToRemove; });
          return Object.assign({}, it, {
            loggedSets: nextSets,
            coachFeedback: nextSets.length ? it.coachFeedback : null
          });
        });
      });
      setEditIdx(null);
    }

    function handleAddExercise(newEx) {
      if (!newEx) return;
      var newItem = {
        slotIndex: items.length,
        pattern: newEx.pattern || "horizontal_push",
        patternLabel: (PT.PATTERNS && PT.PATTERNS[newEx.pattern]) ? PT.PATTERNS[newEx.pattern].label : (newEx.pattern || "Accessory"),
        main: false,
        exercise: newEx,
        sets: 3,
        targetWeight: newEx.isBodyweight ? 0 : (newEx.startWeight || 25),
        targetReps: (newEx.repRange && newEx.repRange[0]) || 10,
        repRange: newEx.repRange || [8, 12],
        restSec: newEx.restSec || 75,
        rirText: "Leave ~2–3 reps in the tank",
        isCalibration: false,
        painSwappedFrom: null,
        coachSwappedReason: null,
        stepDownInfo: null,
        reintroInfo: null,
        loggedSets: []
      };
      setItems(function (prev) { return prev.concat([newItem]); });
      setExIdx(items.length);
      setOpenSheet(null);
      setLiveNote("Added " + newEx.name + " to today's session.");
    }

    function applySwap(newEx, noteText) {
      setItems(function (prev) {
        return prev.map(function (it, i) {
          if (i !== exIdx) return it;
          var newWt = newEx.isBodyweight ? 0 : (newEx.startWeight || 25);
          return Object.assign({}, it, {
            exercise: newEx,
            targetWeight: newWt,
            targetReps: newEx.repRange[0],
            nextWeight: newWt,
            nextReps: newEx.repRange[0],
            restSec: newEx.restSec,
            coachFeedback: noteText ? { tone: "amber", message: noteText } : null
          });
        });
      });
      if (props.onRecordSwap) {
        props.onRecordSwap(plan.location, plan.dayKey, curItem.slotIndex, newEx.id);
      }
      setOpenSheet(null);
    }

    function handleSomethingHurts() {
      var sub = PT.findPainFreeSubstitute(curEx, hurtJoint, plan.location);
      if (props.onFlagPain) {
        props.onFlagPain({
          id: "pf_" + Date.now(),
          joint: hurtJoint,
          severity: hurtSev,
          note: "Swapped from " + curEx.name + " during " + plan.dayDef.shortTitle,
          createdAt: PT.localISO(),
          active: true
        });
      }
      if (hurtSev === "sharp") {
        if (sub) {
          applySwap(sub, "Flagged sharp " + hurtJoint.replace("_", " ") + " pain — switched to " + sub.name + ". Stop if anything feels sharp.");
        } else {
          setOpenSheet(null);
          goNextExercise();
        }
      } else if (sub) {
        applySwap(sub, "Adjusted for " + hurtJoint.replace("_", " ") + " — switched to " + sub.name + " (pain-free alternative).");
      } else {
        setOpenSheet(null);
      }
    }

    function goNextExercise() {
      setRestRunning(false);
      setRestLeft(0);
      setEditIdx(null);
      if (exIdx < items.length - 1) {
        setExIdx(exIdx + 1);
      } else {
        setPhase("cooldown");
      }
    }

    function finishAndSave() {
      var durMin = Math.max(10, Math.round((Date.now() - startTsRef.current) / 60000));
      var result = {
        date: PT.localISO(),
        dayKey: plan.dayKey,
        location: plan.location,
        readiness: plan.readiness,
        isReEntry: plan.isReEntry,
        isDeload: plan.weekMeta.isDeload,
        durationMin: durMin,
        exercises: items.map(function (it) {
          return {
            pattern: it.pattern,
            exercise: it.exercise,
            exerciseId: it.exercise.id,
            name: it.exercise.name,
            targetSets: it.sets,
            sets: it.loggedSets
          };
        }),
        debrief: {
          feel: feel,
          note: note.trim(),
          newAche: acheJoint ? { joint: acheJoint, severity: "mild", note: "Noted after " + plan.dayDef.shortTitle } : null
        }
      };
      var stateBefore = props.state;
      var saved = props.onComplete(result);
      var commentary = PT.generateSessionCommentary(stateBefore, result, saved);
      PT.clearActiveWorkout();
      setSummary(Object.assign({}, saved, { durMin: durMin, commentary: commentary }));
      setPhase("summary");
    }

    var totalSetsDone = items.reduce(function (s, it) { return s + it.loggedSets.length; }, 0);
    var stepInc = curEx.step || 5;

    // ── PHASE 1: WARM-UP ────────────────────────────────────────────────────
    if (phase === "warmup") {
      return (
        <div className="workout-shell">
          <div style={{ padding: "12px 18px", background: "var(--surface)", borderBottom: "1px solid var(--border)" }} className="row-between">
            <button type="button" className="btn-ghost" data-testid="pause-exit-btn" aria-label="Exit options" onClick={function () { setExitOpen(true); }}>
              <Icons.Close size={20} />
            </button>
            <div className="row gap-8">
              <span className="badge badge-cobalt">Step 1 · Dynamic Warm-Up</span>
              <span className="session-clock tabular" data-testid="session-clock"><Icons.Clock size={13} /> {fmtClock(elapsedSec)}</span>
            </div>
            <button type="button" className="btn-ghost" data-testid="skip-warmup-btn" onClick={function () { setPhase("working"); }}>
              Skip
            </button>
          </div>

          <div className="screen-scroll stack-md" style={{ paddingBottom: "110px" }}>
            <div>
              <h1 className="h1">Warm up for {plan.dayDef.shortTitle}</h1>
              <p className="body-sm" style={{ margin: "6px 0 0" }}>
                3–5 minutes matched to today's movements so joints glide smoothly into your working sets.
              </p>
            </div>

            <div className="stack-sm">
              {plan.warmups.map(function (w) {
                var checked = !!wuDone[w.id];
                return (
                  <div
                    key={w.id}
                    className="card"
                    data-testid={"warmup-card-" + w.id}
                    onClick={function () { toggleWarmup(w.id); }}
                    style={{
                      textAlign: "left", padding: "15px 16px",
                      borderColor: checked ? "var(--green-border)" : "var(--border)",
                      background: checked ? "var(--green-soft)" : "var(--surface)"
                    }}
                  >
                    <div className="row-between">
                      <div style={{ paddingRight: "12px" }}>
                        <div style={{ fontSize: "16px", fontWeight: 700 }}>{w.name}</div>
                        <div className="body-xs" style={{ marginTop: "3px" }}>{w.cue}</div>
                      </div>
                      <div className="row gap-8" style={{ flexShrink: 0 }}>
                        <button
                          type="button"
                          className="ex-info-btn"
                          data-testid={"warmup-info-" + w.id}
                          aria-label={"How to do " + w.name}
                          onClick={function (e) { e.stopPropagation(); setMoveDemo({ move: w, kind: "Warm-Up" }); }}
                        >i</button>
                        <span className="badge tabular">{w.duration}</span>
                        <div style={{
                          width: "28px", height: "28px", borderRadius: "99px",
                          background: checked ? "var(--green-bright)" : "var(--surface-2)",
                          border: checked ? "none" : "1px solid var(--border-strong)",
                          color: "#fff", display: "flex", alignItems: "center", justifyContent: "center"
                        }}>
                          {checked && <Icons.Check size={15} />}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {moveDemo && PT.MoveDemoModal && (
            <PT.MoveDemoModal move={moveDemo.move} kind={moveDemo.kind} onClose={function () { setMoveDemo(null); }} />
          )}
          {renderExitSheet()}
          <div className="rest-bar">
            <button type="button" className="btn-primary" data-testid="begin-working-btn" onClick={function () { setPhase("working"); }}>
              Start Working Sets <Icons.ChevronRight size={18} />
            </button>
          </div>
        </div>
      );
    }

    // ── PHASE 2: WORKING SETS ───────────────────────────────────────────────
    if (phase === "working") {
      var setsCompleted = curItem.loggedSets.length;
      var targetSets = curItem.sets;
      var allSetsDone = setsCompleted >= targetSets;
      var unitLabel = curEx.timedMinutes ? "MIN" : curEx.timed ? "SEC" : "REPS";

      return (
        <div className="workout-shell">
          {/* Sleek Gradient Progress Header */}
          <div style={{ padding: "12px 16px", background: "var(--surface)", borderBottom: "1px solid var(--border)" }} className="stack-sm">
            <div className="row-between">
              <button type="button" className="btn-ghost" data-testid="pause-exit-btn" style={{ paddingLeft: 0 }} onClick={function () { setExitOpen(true); }} title="Exit options" aria-label="Exit options">
                <Icons.Close size={20} />
              </button>
              <div style={{ textAlign: "center" }}>
                <div className="eyebrow tabular" style={{ color: "var(--accent)" }}>Exercise {exIdx + 1} of {items.length}</div>
                <div className="row" style={{ justifyContent: "center", gap: "8px", marginTop: "1px" }}>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-2)" }}>{plan.dayDef.shortTitle} · {plan.location === "gym" ? "Gym" : "Home"}</span>
                  <span className="session-clock tabular" data-testid="session-clock" aria-label="Session time">
                    <Icons.Clock size={12} /> {fmtClock(elapsedSec)}
                  </span>
                </div>
              </div>
              <button type="button" className="btn-ghost" data-testid="workout-overview-btn" style={{ paddingRight: 0 }} onClick={function () { setOpenSheet("overview"); }}>
                <Icons.List size={20} />
              </button>
            </div>
            <div className="prog-track">
              <div className="prog-fill" style={{ width: (((exIdx + (allSetsDone ? 1 : 0.35)) / items.length) * 100) + "%" }} />
            </div>
          </div>

          <div className="screen-scroll stack-md" style={{ paddingBottom: restLeft > 0 ? "135px" : "44px" }}>
            {/* Micro-encouragement Toast */}
            {toast && (
              <div
                data-testid="workout-micro-toast"
                className={"coach-note " + (toast.tone === "coral" ? "" : "coach-note-green")}
                style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }}
              >
                <Icons.Trophy size={16} />
                <span>{toast.text}</span>
              </div>
            )}

            {/* Exercise Header */}
            <div className="row-between" style={{ alignItems: "flex-start" }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="row gap-8" style={{ flexWrap: "wrap", marginBottom: "6px" }}>
                  <span className="badge badge-accent">{curItem.patternLabel}</span>
                  <span className="badge badge-cobalt">{curEx.equipment}</span>
                </div>
                <h1 className="h1" style={{ fontSize: "24px" }} data-testid="active-exercise-name">{curEx.name}</h1>
              </div>
              <div className="row gap-6" style={{ flexShrink: 0 }}>
                {props.onInspectExercise && (
                  <button
                    type="button"
                    className="ex-info-btn"
                    data-testid="active-exercise-info-btn"
                    aria-label={"Exercise details for " + curEx.name}
                    onClick={function () { props.onInspectExercise(curEx.id, "summary"); }}
                  >
                    i
                  </button>
                )}
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ fontSize: "12px", padding: "6px 10px", borderRadius: "10px", background: "var(--surface-2)" }}
                  onClick={function () { setShowAnat(function (v) { return !v; }); }}
                >
                  {showAnat ? "Hide Body" : "Muscles"}
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  data-testid="toggle-inline-demo"
                  style={{ fontSize: "12px", padding: "6px 10px", borderRadius: "10px", background: "var(--surface-2)" }}
                  onClick={function () { setShowDemo(function (v) { return !v; }); }}
                >
                  {showDemo ? "Hide Demo" : "Show Demo"}
                </button>
              </div>
            </div>

            {/* Step-Down or Re-Introduction Coach Note */}
            {curItem.stepDownInfo && (
              <div className="coach-note" data-testid="active-stepdown-note" style={{ fontSize: "13px" }}>
                <strong>Confidence Step-Down ({curItem.stepDownInfo.sessionsLeft} left):</strong> {curItem.stepDownInfo.reason}
              </div>
            )}
            {curItem.reintroInfo && (
              <div className="coach-note coach-note-green" data-testid="active-reintro-note" style={{ fontSize: "13px" }}>
                <strong>Re-Introducing {curEx.name}:</strong> {curItem.reintroInfo.reason}
              </div>
            )}

            {/* Pinned User Exercise Note (from Exercise Detail -> How To) */}
            {props.state && props.state.exerciseNotes && props.state.exerciseNotes[curEx.id] && (
              <div className="pinned-note-card" data-testid="active-pinned-note">
                <div className="row-between" style={{ marginBottom: "2px" }}>
                  <span className="eyebrow" style={{ color: "var(--cobalt)", fontSize: "10.5px" }}>Pinned Note</span>
                  {props.onInspectExercise && (
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ fontSize: "11.5px", padding: "0 4px", color: "var(--cobalt)" }}
                      onClick={function () { props.onInspectExercise(curEx.id, "howto"); }}
                    >
                      Edit
                    </button>
                  )}
                </div>
                <div style={{ fontSize: "13.5px", color: "var(--text)", lineHeight: 1.4, fontWeight: 500 }}>
                  {props.state.exerciseNotes[curEx.id]}
                </div>
              </div>
            )}

            {/* Hevy-Style Front + Back Human Anatomy Muscle Map */}
            {showAnat && (
              <div className="card" style={{ padding: "12px 14px" }}>
                <div className="row-between" style={{ marginBottom: "6px" }}>
                  <span className="eyebrow" style={{ color: "var(--text-2)" }}>Muscles Worked</span>
                  <span className="body-xs" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      <span className="muscle-dot" style={{ background: "#FF5A1F" }} /> Primary
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      <span className="muscle-dot" style={{ background: "#60A5FA" }} /> Secondary
                    </span>
                  </span>
                </div>
                <AnatomyMap
                  mode="exercise"
                  compact={true}
                  primaryMuscles={curEx.primaryMuscles || []}
                  secondaryMuscles={curEx.secondaryMuscles || []}
                />
              </div>
            )}

            {showDemo && PT.MotionDemo && (
              <div className="card" data-testid="active-motion-demo" style={{ padding: "10px" }}>
                <div className="row-between" style={{ marginBottom: "6px", padding: "0 4px" }}>
                  <span className="eyebrow" style={{ color: "var(--cobalt)" }}>Motion Demo</span>
                  <span className="body-xs">Loops so you can check your form</span>
                </div>
                <PT.MotionDemo id={curEx.id} name={curEx.name} compact={true} testId="active-demo-player" videoTestId="active-demo-video" toggleTestId="active-demo-toggle" />
              </div>
            )}

            {/* 2 Crisp Form Cues */}
            <div className="card stack-sm" style={{ padding: "14px 16px", gap: "8px" }}>
              <div className="eyebrow" style={{ color: "var(--cobalt)" }}>Coach Form Cues</div>
              {curEx.cues.map(function (cue, i) {
                return (
                  <div key={i} className="row" style={{ alignItems: "flex-start", gap: "10px" }}>
                    <div style={{ width: "7px", height: "7px", borderRadius: "99px", background: "var(--accent)", marginTop: "7px", flexShrink: 0 }} />
                    <div style={{ fontSize: "14px", color: "var(--text)", lineHeight: 1.45, fontWeight: 500 }}>{cue}</div>
                  </div>
                );
              })}
            </div>

            {/* Target & "Last Time vs. Today" Comparison Strip */}
            <div className="card stack-sm" style={{ padding: "13px 16px", background: "var(--surface-2)", boxShadow: "none", gap: "6px" }}>
              <div className="row-between">
                <div>
                  <div style={{ fontSize: "15px", fontWeight: 700 }} className="tabular">
                    Target: {targetSets} × {curItem.repRange[0]}–{curItem.repRange[1]}{curEx.timedMinutes ? " min" : curEx.timed ? "s" : ""}
                    {!curEx.isBodyweight ? (" @ " + curItem.targetWeight + " lb") : ""}
                  </div>
                  <div className="body-xs" style={{ marginTop: "2px", color: "var(--cobalt)", fontWeight: 600 }}>{curItem.rirText}</div>
                </div>
                {exHistory.bestWeight > 0 && !curEx.isBodyweight && (
                  <span className="badge badge-accent tabular">Best: {exHistory.bestWeight} lb</span>
                )}
              </div>
              <div className="body-xs tabular" data-testid="last-time-strip" style={{ color: "var(--text-2)", borderTop: "1px solid var(--border)", paddingTop: "6px" }}>
                {exHistory.lastSession
                  ? ("Last time (" + exHistory.lastSession.date + "): " + exHistory.lastSession.summaryText)
                  : "First time logging this lift — nail smooth form to set your baseline."}
              </div>
            </div>

            {/* Smart Warm-Up Set Ramp (Heavy Compound Gym Lifts) */}
            {warmupRamp && (
              <div className="card" style={{ padding: "12px 14px", borderColor: curItem.warmupDone ? "var(--green-border)" : "var(--border)" }}>
                <button
                  type="button"
                  data-testid="warmup-ramp-toggle"
                  style={{ width: "100%", textAlign: "left" }}
                  onClick={function () { setShowRamp(function (v) { return !v; }); }}
                >
                  <div className="row-between">
                    <div className="row gap-8">
                      <span className={"badge " + (curItem.warmupDone ? "badge-green" : "badge-amber")}>
                        {curItem.warmupDone ? "Primer Done" : "Warm-Up Ramp"}
                      </span>
                      <span className="body-xs tabular" style={{ fontWeight: 600, color: "var(--text)" }}>
                        {warmupRamp.sets.map(function (s) { return "1×" + s.reps + " @ " + s.weight + " lb"; }).join(" → ")}
                      </span>
                    </div>
                    <Icons.ChevronRight size={16} />
                  </div>
                </button>
                {showRamp && (
                  <div className="stack-sm" style={{ marginTop: "10px", paddingTop: "10px", borderTop: "1px solid var(--border)" }}>
                    <div className="body-xs">{warmupRamp.note}</div>
                    <button
                      type="button"
                      className={curItem.warmupDone ? "btn-secondary" : "btn-subtle"}
                      style={{ minHeight: "38px", fontSize: "13px" }}
                      onClick={toggleRampDone}
                    >
                      {curItem.warmupDone ? "Mark Warm-Up Undone" : "Check Off Warm-Up Primer"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Live Auto-Regulation Coach Note */}
            {curItem.coachFeedback && (
              <div
                data-testid="live-autoreg-note"
                className={"coach-note" + (curItem.coachFeedback.tone === "green" ? " coach-note-green" : curItem.coachFeedback.tone === "amber" ? " coach-note-amber" : curItem.coachFeedback.tone === "red" ? " coach-note-red" : "")}
              >
                {curItem.coachFeedback.message}
              </div>
            )}

            {/* Logged Sets Summary (Tappable to Edit or Undo!) */}
            {curItem.loggedSets.length > 0 && (
              <div className="stack-sm" style={{ gap: "6px" }}>
                <div className="body-xs" style={{ paddingLeft: "2px" }}>Tap any completed set to edit or undo:</div>
                {curItem.loggedSets.map(function (s, i) {
                  var isEditing = editIdx === i;
                  return (
                    <div key={i} className="stack-sm" style={{ gap: "6px" }}>
                      <button
                        type="button"
                        data-testid={"logged-set-" + i}
                        className="set-pill done tabular"
                        style={{ width: "100%", borderColor: isEditing ? "var(--cobalt)" : undefined }}
                        onClick={function () { openEditSet(i); }}
                      >
                        <span className="row gap-8" style={{ fontWeight: 700, color: "var(--green)" }}>
                          <Icons.Check size={15} /> Set {i + 1}
                        </span>
                        <span style={{ fontWeight: 700 }}>
                          {!curEx.isBodyweight ? (s.weight + " lb × ") : ""}{s.reps} {unitLabel.toLowerCase()}
                          {s.isPR && <span className="badge badge-accent" style={{ marginLeft: "6px", padding: "2px 6px", fontSize: "10px" }}>PR</span>}
                        </span>
                        <span className="badge badge-green" style={{ textTransform: "capitalize" }}>{s.effort}</span>
                      </button>

                      {isEditing && (
                        <div className="card stack-sm" data-testid="edit-set-panel" style={{ padding: "12px 14px", borderColor: "var(--cobalt)" }}>
                          <div className="row-between">
                            <span className="eyebrow" style={{ color: "var(--cobalt)" }}>Edit Set {i + 1}</span>
                            <button type="button" className="btn-ghost" style={{ padding: "2px 6px", fontSize: "12px" }} onClick={function () { setEditIdx(null); }}>Cancel</button>
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: curEx.isBodyweight ? "1fr" : "1fr 1fr", gap: "8px" }}>
                            {!curEx.isBodyweight && (
                              <div>
                                <div className="body-xs" style={{ marginBottom: "4px" }}>Weight (lb)</div>
                                <input className="input tabular" type="number" value={editWt} onChange={function (e) { setEditWt(e.target.value); }} />
                              </div>
                            )}
                            <div>
                              <div className="body-xs" style={{ marginBottom: "4px" }}>{unitLabel}</div>
                              <input className="input tabular" type="number" value={editRp} onChange={function (e) { setEditRp(e.target.value); }} />
                            </div>
                          </div>
                          <div className="row gap-8">
                            <button type="button" className="btn-primary" data-testid="save-edit-set-btn" style={{ flex: 1, minHeight: "40px", fontSize: "14px" }} onClick={saveEditedSet}>
                              Save
                            </button>
                            <button type="button" className="btn-danger" data-testid="undo-set-btn" style={{ flex: 1, minHeight: "40px", fontSize: "14px" }} onClick={function () { removeLoggedSet(i); }}>
                              Undo Set
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Luminous Active Set Logger Card */}
            <div className="card-elevated stack-md">
              <div className="row-between">
                <span className="h3">
                  {allSetsDone ? ("Bonus Set " + (setsCompleted + 1)) : ("Set " + (setsCompleted + 1) + " of " + targetSets)}
                </span>
                <span className={"badge tabular " + (allSetsDone ? "badge-green" : "badge-accent")}>
                  {setsCompleted}/{targetSets} done
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: curEx.isBodyweight ? "1fr" : "1fr 1fr", gap: "10px" }}>
                {!curEx.isBodyweight && (
                  <div className="stepper-box">
                    <div className="stepper-label">WEIGHT (LB)</div>
                    <div className="stepper-controls">
                      <button type="button" className="stepper-btn" aria-label="Decrease weight" onClick={function () { setWeight(function (w) { return Math.max(0, (Number(w) || 0) - stepInc); }); }}>−</button>
                      <input
                        className="stepper-val tabular"
                        type="number"
                        inputMode="decimal"
                        aria-label="Weight"
                        value={weight}
                        onChange={function (e) { setWeight(e.target.value); }}
                      />
                      <button type="button" className="stepper-btn" aria-label="Increase weight" onClick={function () { setWeight(function (w) { return (Number(w) || 0) + stepInc; }); }}>+</button>
                    </div>
                  </div>
                )}

                <div className="stepper-box">
                  <div className="stepper-label">{unitLabel}</div>
                  <div className="stepper-controls">
                    <button type="button" className="stepper-btn" aria-label="Decrease reps" onClick={function () { setReps(function (r) { return Math.max(1, (Number(r) || 1) - 1); }); }}>−</button>
                    <input
                      className="stepper-val tabular"
                      type="number"
                      inputMode="numeric"
                      aria-label="Reps"
                      value={reps}
                      onChange={function (e) { setReps(e.target.value); }}
                    />
                    <button type="button" className="stepper-btn" aria-label="Increase reps" onClick={function () { setReps(function (r) { return (Number(r) || 0) + 1; }); }}>+</button>
                  </div>
                </div>
              </div>

              {/* Built-In Hold / Interval Countdown for Timed Exercises */}
              {(curEx.timed || curEx.timedMinutes) && (
                <div
                  className={"hold-timer" + (holdDone ? " hold-timer-done" : holdRunning ? " hold-timer-running" : "")}
                  data-testid="hold-timer"
                >
                  <div className="row-between">
                    <div>
                      <div className="eyebrow" style={{ color: holdDone ? "var(--green)" : "var(--cobalt)" }}>
                        {curEx.timedMinutes ? "Interval Timer" : "Hold Timer"} · Set {setsCompleted + 1}
                      </div>
                      <div className="tabular hold-timer-value" data-testid="hold-timer-display">{fmtClock(holdLeft)}</div>
                      <div className="body-xs" data-testid="hold-timer-status">
                        {holdDone
                          ? "Time's Up! Logged " + (curEx.timedMinutes ? (Math.round((holdTotal / 60) * 10) / 10) + " min" : holdTotal + "s") + " — tap Log Set."
                          : holdRunning
                            ? "Counting down… stay strong!"
                            : holdPausedElapsed !== null
                              ? ("Paused at " + fmtClock(holdPausedElapsed) + " — your " + (curEx.timedMinutes ? "minutes" : "seconds") + " were filled in above.")
                              : ("Target " + fmtClock(holdTotal) + " · tap Start when you begin")}
                      </div>
                    </div>
                    {holdDone && <span className="badge badge-green" data-testid="hold-times-up">Time's Up!</span>}
                  </div>
                  <div className="hold-timer-track">
                    <div
                      className="hold-timer-fill"
                      style={{
                        width: (holdTotal > 0 ? Math.min(100, ((holdTotal - holdLeft) / holdTotal) * 100) : 0) + "%",
                        background: holdDone ? "var(--green-grad)" : "var(--cobalt-grad)"
                      }}
                    />
                  </div>
                  <div className="row gap-8">
                    <button
                      type="button"
                      className={holdRunning ? "btn-secondary" : "btn-primary"}
                      data-testid="hold-start-pause-btn"
                      style={{ flex: 2, minHeight: "42px", fontSize: "14px" }}
                      onClick={holdRunning ? pauseHold : startHold}
                    >
                      {holdRunning ? "Pause" : (holdDone ? "Start Again" : (holdLeft < holdTotal && holdLeft > 0 ? "Resume" : "Start"))}
                    </button>
                    <button
                      type="button"
                      className="btn-subtle"
                      data-testid="hold-reset-btn"
                      style={{ flex: 1, minHeight: "42px", fontSize: "14px" }}
                      onClick={resetHold}
                    >
                      Reset
                    </button>
                  </div>
                  {holdPausedElapsed !== null && !holdRunning && (
                    <button
                      type="button"
                      className="btn-secondary"
                      data-testid="hold-use-elapsed-btn"
                      style={{ minHeight: "38px", fontSize: "13px" }}
                      onClick={function () { applyHoldElapsed(holdPausedElapsed); }}
                    >
                      Use {curEx.timedMinutes ? (Math.round((holdPausedElapsed / 60) * 10) / 10 + " min") : (holdPausedElapsed + "s")}
                    </button>
                  )}
                </div>
              )}

              {/* Effort Check */}
              <div>
                <div className="body-xs" style={{ marginBottom: "8px", fontWeight: 600 }}>How did that feel? (Auto-adjusts your next set)</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
                  {[
                    { id: "easy", label: "Easy" },
                    { id: "target", label: "Solid" },
                    { id: "hard", label: "Hard" },
                    { id: "pain", label: "Pain" }
                  ].map(function (ef) {
                    var active = effort === ef.id;
                    return (
                      <button
                        key={ef.id}
                        type="button"
                        data-testid={"effort-" + ef.id}
                        className={"pill" + (active ? " active" : "")}
                        style={active && ef.id === "pain" ? { background: "var(--red-soft)", borderColor: "var(--red)", color: "var(--red)" } : undefined}
                        onClick={function () {
                          setEffort(ef.id);
                          if (ef.id === "pain") setOpenSheet("hurt");
                        }}
                      >
                        {ef.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button type="button" className="btn-primary" data-testid="log-set-btn" onClick={handleLogSet}>
                <Icons.Check size={18} /> Log Set {setsCompleted + 1}
              </button>
            </div>

            {/* Swap & Something Hurts Actions */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <button type="button" className="btn-secondary" data-testid="swap-exercise-btn" onClick={function () { setOpenSheet("swap"); }}>
                <Icons.Swap size={16} /> Swap Exercise
              </button>
              <button type="button" className="btn-danger" data-testid="something-hurts-btn" onClick={function () { setOpenSheet("hurt"); }}>
                <Icons.Alert size={16} /> Something Hurts
              </button>
            </div>

            <button type="button" className="btn-subtle" data-testid="add-exercise-btn" style={{ minHeight: "42px", fontSize: "13.5px" }} onClick={function () { setOpenSheet("add_lib"); }}>
              + Add Exercise from Library
            </button>

            {/* Exercise Navigation */}
            <div className="row gap-10">
              {exIdx > 0 && (
                <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={function () { setExIdx(exIdx - 1); }}>
                  Previous
                </button>
              )}
              <button
                type="button"
                data-testid="next-exercise-btn"
                className={allSetsDone ? "btn-primary" : "btn-secondary"}
                style={{ flex: 2 }}
                onClick={goNextExercise}
              >
                {exIdx < items.length - 1 ? ("Next: " + items[exIdx + 1].exercise.name) : "Finish & Cool Down"}
                <Icons.ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Floating Rest Timer Dock with Circular Countdown Ring & Audio Mute Toggle */}
          {restLeft > 0 && (
            <div className="rest-bar" data-testid="rest-timer-bar">
              <div className="row-between">
                <div className="row gap-12">
                  <RestRing left={restLeft} total={restTotal} />
                  <div>
                    <div className="eyebrow" style={{ color: "var(--accent)" }}>Rest Timer</div>
                    <div className="tabular" style={{ fontSize: "24px", fontWeight: 800, lineHeight: 1.1 }}>{fmtSec(restLeft)}</div>
                  </div>
                </div>
                <div className="row gap-8">
                  <button
                    type="button"
                    className="btn-subtle"
                    data-testid="rest-sound-toggle"
                    style={{ minHeight: "38px", padding: "0 10px", fontSize: "12px" }}
                    onClick={function () { if (props.onToggleSound) props.onToggleSound(); }}
                    title={soundEnabled ? "Mute chime" : "Unmute chime"}
                  >
                    {soundEnabled ? "Sound On" : "Muted"}
                  </button>
                  <button type="button" className="btn-subtle" data-testid="rest-plus-30" style={{ minHeight: "38px", padding: "0 12px", fontSize: "13px" }} onClick={function () { setRestLeft(function (s) { return s + 30; }); setRestTotal(function (t) { return t + 30; }); }}>
                    +30s
                  </button>
                  <button type="button" className="btn-primary" data-testid="rest-skip" style={{ width: "auto", minHeight: "38px", padding: "0 14px", fontSize: "13px" }} onClick={function () { setRestRunning(false); setRestLeft(0); }}>
                    Skip
                  </button>
                </div>
              </div>
            </div>
          )}

          {renderExitSheet()}

          {/* ── SWAP EXERCISE SHEET ── */}
          {openSheet === "swap" && (
            <div className="sheet-backdrop" onClick={function () { setOpenSheet(null); }}>
              <div className="sheet-panel stack-md" onClick={function (e) { e.stopPropagation(); }}>
                <div className="row-between">
                  <div>
                    <div className="eyebrow">Equipment Busy or Preference</div>
                    <div className="h2">Swap {curItem.patternLabel}</div>
                  </div>
                  <button type="button" className="btn-ghost" onClick={function () { setOpenSheet(null); }}>
                    <Icons.Close size={20} />
                  </button>
                </div>
                <div className="stack-sm">
                  {PT.getSwapOptions(curEx.id, plan.location).map(function (opt) {
                    var MUSCLE_GROUPS = PT.MUSCLE_GROUPS || {};
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className="card"
                        style={{ textAlign: "left", padding: "14px" }}
                        onClick={function () { applySwap(opt, "Swapped to " + opt.name + ". Target adjusted automatically."); }}
                      >
                        <div className="row-between">
                          <div style={{ fontSize: "15px", fontWeight: 700 }}>{opt.name}</div>
                          <span className="badge badge-cobalt">{opt.equipment}</span>
                        </div>
                        <div className="body-xs" style={{ marginTop: "4px" }}>{opt.cues[0]}</div>
                        {opt.primaryMuscles && opt.primaryMuscles.length > 0 && (
                          <div className="row gap-6" style={{ marginTop: "6px", flexWrap: "wrap" }}>
                            {opt.primaryMuscles.map(function (mId) {
                              return <span key={mId} className="muscle-pill muscle-pill-primary" style={{ fontSize: "11px", padding: "2px 7px" }}>{MUSCLE_GROUPS[mId] ? MUSCLE_GROUPS[mId].label : mId}</span>;
                            })}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  data-testid="swap-open-full-library"
                  style={{ minHeight: "44px", fontSize: "13.5px" }}
                  onClick={function () { setOpenSheet("swap_lib"); }}
                >
                  Search All Exercises &amp; Custom Moves
                </button>
              </div>
            </div>
          )}

          {/* ── FULL EXERCISE LIBRARY MODAL (SWAP OR ADD) ── */}
          {(openSheet === "swap_lib" || openSheet === "add_lib") && PT.ExerciseLibraryModal && (
            <PT.ExerciseLibraryModal
              state={props.state}
              mode={openSheet === "swap_lib" ? "swap" : "add"}
              title={openSheet === "swap_lib" ? ("Swap " + curEx.name) : "Add Exercise"}
              onInspect={function (id) { if (props.onInspectExercise) props.onInspectExercise(id, "summary"); }}
              onCreateCustom={function (inp) { return props.onCreateCustomExercise ? props.onCreateCustomExercise(inp) : null; }}
              onSelect={function (chosen) {
                if (openSheet === "swap_lib") {
                  applySwap(chosen, "Swapped to " + chosen.name + ". Target adjusted automatically.");
                } else {
                  handleAddExercise(chosen);
                }
              }}
              onClose={function () { setOpenSheet(null); }}
            />
          )}

          {/* ── SOMETHING HURTS SHEET ── */}
          {openSheet === "hurt" && (
            <div className="sheet-backdrop" onClick={function () { setOpenSheet(null); }}>
              <div className="sheet-panel stack-md" onClick={function (e) { e.stopPropagation(); }}>
                <div className="row-between">
                  <div>
                    <div className="eyebrow" style={{ color: "var(--red)" }}>Joint-Safe Coach Adjustment</div>
                    <div className="h2">What's bothering you?</div>
                  </div>
                  <button type="button" className="btn-ghost" onClick={function () { setOpenSheet(null); }}>
                    <Icons.Close size={20} />
                  </button>
                </div>

                <div>
                  <div className="body-xs" style={{ marginBottom: "8px", fontWeight: 600 }}>Select the area</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {PT.JOINTS.map(function (j) {
                      return (
                        <button
                          key={j.id}
                          type="button"
                          data-testid={"hurt-joint-" + j.id}
                          className={"pill" + (hurtJoint === j.id ? " active" : "")}
                          onClick={function () { setHurtJoint(j.id); }}
                        >
                          {j.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="body-xs" style={{ marginBottom: "8px", fontWeight: 600 }}>How does it feel?</div>
                  <div className="row gap-8">
                    <button type="button" className={"pill" + (hurtSev === "mild" ? " active" : "")} style={{ flex: 1 }} onClick={function () { setHurtSev("mild"); }}>
                      Mild tightness / ache
                    </button>
                    <button type="button" className={"pill" + (hurtSev === "sharp" ? " active" : "")} style={{ flex: 1 }} onClick={function () { setHurtSev("sharp"); }}>
                      Sharp / pinching pain
                    </button>
                  </div>
                </div>

                <div className="coach-note coach-note-amber">
                  {hurtSev === "sharp"
                    ? "Sharp pain is a stop sign. I'll substitute a joint-friendly exercise now and remember this area for future sessions."
                    : "I'll swap in a lower-stress alternative for this movement pattern and track this flag until it clears."}
                </div>

                <button type="button" className="btn-primary" data-testid="apply-pain-sub-btn" onClick={handleSomethingHurts}>
                  Swap to Pain-Free Alternative
                </button>
              </div>
            </div>
          )}

          {/* ── WORKOUT OVERVIEW SHEET ── */}
          {openSheet === "overview" && (
            <div className="sheet-backdrop" onClick={function () { setOpenSheet(null); }}>
              <div className="sheet-panel stack-md" onClick={function (e) { e.stopPropagation(); }}>
                <div className="row-between">
                  <div className="h2">Today's Exercises</div>
                  <button type="button" className="btn-ghost" onClick={function () { setOpenSheet(null); }}>
                    <Icons.Close size={20} />
                  </button>
                </div>
                <div className="stack-sm">
                  {items.map(function (it, i) {
                    var active = i === exIdx;
                    var done = it.loggedSets.length >= it.sets;
                    return (
                      <button
                        key={i}
                        type="button"
                        className="card"
                        style={{
                          textAlign: "left", padding: "13px 14px",
                          borderColor: active ? "var(--accent)" : done ? "var(--green-border)" : "var(--border)"
                        }}
                        onClick={function () { setExIdx(i); setOpenSheet(null); }}
                      >
                        <div className="row-between">
                          <div>
                            <div style={{ fontSize: "15px", fontWeight: 700 }}>{i + 1}. {it.exercise.name}</div>
                            <div className="body-xs">{it.patternLabel} · {it.loggedSets.length}/{it.sets} sets</div>
                          </div>
                          {done && <span className="badge badge-green">Done</span>}
                          {active && !done && <span className="badge badge-accent">Current</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <button type="button" className="btn-secondary" onClick={function () { setOpenSheet(null); setPhase("cooldown"); }}>
                  Jump to Cool-Down & Finish
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    // ── PHASE 3: COOL-DOWN ──────────────────────────────────────────────────
    if (phase === "cooldown") {
      return (
        <div className="workout-shell">
          <div style={{ padding: "12px 18px", background: "var(--surface)", borderBottom: "1px solid var(--border)" }} className="row-between">
            <button type="button" className="btn-ghost" onClick={function () { setPhase("working"); }}>
              Back
            </button>
            <span className="badge badge-green">Step 3 · Cool-Down</span>
            <button type="button" className="btn-ghost" data-testid="skip-cooldown-btn" onClick={function () { setPhase("debrief"); }}>
              Skip
            </button>
          </div>

          <div className="screen-scroll stack-md" style={{ paddingBottom: "110px" }}>
            <div>
              <h1 className="h1">Bring your heart rate down</h1>
              <p className="body-sm" style={{ margin: "6px 0 0" }}>
                2–3 minutes of light stretching to jump-start recovery before your next session.
              </p>
            </div>
            <div className="stack-sm">
              {plan.cooldowns.map(function (c) {
                var checked = !!cdDone[c.id];
                return (
                  <div
                    key={c.id}
                    className="card"
                    data-testid={"cooldown-card-" + c.id}
                    onClick={function () { toggleCooldown(c.id); }}
                    style={{
                      textAlign: "left", padding: "15px 16px",
                      borderColor: checked ? "var(--green-border)" : "var(--border)",
                      background: checked ? "var(--green-soft)" : "var(--surface)"
                    }}
                  >
                    <div className="row-between">
                      <div style={{ paddingRight: "12px" }}>
                        <div style={{ fontSize: "16px", fontWeight: 700 }}>{c.name}</div>
                        <div className="body-xs" style={{ marginTop: "3px" }}>{c.cue}</div>
                      </div>
                      <div className="row gap-8" style={{ flexShrink: 0 }}>
                        <button
                          type="button"
                          className="ex-info-btn"
                          data-testid={"cooldown-info-" + c.id}
                          aria-label={"How to do " + c.name}
                          onClick={function (e) { e.stopPropagation(); setMoveDemo({ move: c, kind: "Cool-Down" }); }}
                        >i</button>
                        <button
                          type="button"
                          className="badge tabular"
                          data-testid={"cooldown-check-" + c.id}
                          onClick={function () { toggleCooldown(c.id); }}
                          style={{ border: "none" }}
                        >{c.duration}</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {moveDemo && PT.MoveDemoModal && (
            <PT.MoveDemoModal move={moveDemo.move} kind={moveDemo.kind} onClose={function () { setMoveDemo(null); }} />
          )}
          <div className="rest-bar">
            <button type="button" className="btn-primary" data-testid="to-debrief-btn" onClick={function () { setPhase("debrief"); }}>
              Continue to 15-Sec Debrief <Icons.ChevronRight size={18} />
            </button>
          </div>
        </div>
      );
    }

    // ── PHASE 4: 15-SECOND DEBRIEF ──────────────────────────────────────────
    if (phase === "debrief") {
      return (
        <div className="workout-shell">
          <div style={{ padding: "12px 18px", background: "var(--surface)", borderBottom: "1px solid var(--border)" }} className="row-between">
            <button type="button" className="btn-ghost" onClick={function () { setPhase("cooldown"); }}>Back</button>
            <span className="badge badge-accent">Quick Debrief</span>
            <span className="body-xs tabular">{totalSetsDone} sets</span>
          </div>

          <div className="screen-scroll stack-lg" style={{ paddingBottom: "110px" }}>
            <div>
              <h1 className="h1">How did today feel?</h1>
              <p className="body-sm" style={{ margin: "6px 0 0" }}>
                One quick check-in so your coach dials in your next session.
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              {[
                { id: "strong", label: "Strong & energized" },
                { id: "solid",  label: "Solid work" },
                { id: "tired",  label: "Tired but got it done" },
                { id: "rough",  label: "Rough / beat up" }
              ].map(function (f) {
                var active = feel === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    className="card"
                    style={{
                      textAlign: "left", padding: "14px",
                      borderColor: active ? "var(--accent)" : "var(--border)",
                      background: active ? "var(--accent-soft)" : "var(--surface)"
                    }}
                    onClick={function () { setFeel(f.id); }}
                  >
                    <div style={{ fontSize: "15px", fontWeight: 700, color: active ? "var(--accent)" : "var(--text)" }}>{f.label}</div>
                  </button>
                );
              })}
            </div>

            <div>
              <div className="body-xs" style={{ marginBottom: "8px", fontWeight: 600 }}>Any new aches to remember? (Optional)</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <button type="button" className={"pill" + (acheJoint === "" ? " active" : "")} onClick={function () { setAcheJoint(""); }}>None</button>
                {PT.JOINTS.map(function (j) {
                  return (
                    <button key={j.id} type="button" className={"pill" + (acheJoint === j.id ? " active" : "")} onClick={function () { setAcheJoint(j.id); }}>
                      {j.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="body-xs" style={{ marginBottom: "8px", fontWeight: 600 }}>Quick note (Optional)</div>
              <input
                className="input"
                type="text"
                placeholder="e.g. Goblet squats felt super smooth today"
                value={note}
                onChange={function (e) { setNote(e.target.value); }}
              />
            </div>
          </div>

          <div className="rest-bar">
            <button type="button" className="btn-primary" data-testid="save-workout-btn" onClick={finishAndSave}>
              Save & Finish Workout
            </button>
          </div>
        </div>
      );
    }

    // ── PHASE 5: UPLIFTING SESSION COMPLETE CELEBRATION + CONFETTI + PT COMMENTARY ──
    var commentary = (summary && summary.commentary) || null;
    var showConfetti = commentary ? commentary.shouldCelebrate : true;

    return (
      <div className="workout-shell">
        <ConfettiBurst active={showConfetti} />
        <div className="screen-scroll stack-lg" style={{ paddingTop: "28px", paddingBottom: "40px" }}>
          <div className="hero-card" data-testid="celebration-card">
            <div className="hero-banner hero-banner-D" style={{ textAlign: "center", padding: "26px 20px" }}>
              <div style={{
                width: "66px", height: "66px", borderRadius: "99px",
                background: "rgba(255,255,255,0.22)", border: "1px solid rgba(255,255,255,0.35)",
                color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px"
              }}>
                <Icons.Trophy size={32} />
              </div>
              <div className="eyebrow" style={{ color: "rgba(255,255,255,0.88)" }}>SESSION COMPLETE</div>
              <h1 className="h1" style={{ color: "#fff", marginTop: "4px" }} data-testid="celebration-headline">
                {(commentary && commentary.headline) || "Strong Work Today!"}
              </h1>
              <p style={{ margin: "6px 0 0", fontSize: "14px", color: "rgba(255,255,255,0.92)" }}>
                {plan.dayDef.title} · {plan.location === "gym" ? "Gym" : "Home"}
              </p>
            </div>
            <div className="hero-body stack-md">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
                <div style={{ padding: "12px 8px", borderRadius: "14px", background: "var(--surface-2)", textAlign: "center" }}>
                  <div className="tabular" style={{ fontSize: "22px", fontWeight: 800, color: "var(--accent)" }}>{totalSetsDone}</div>
                  <div className="body-xs">Sets Logged</div>
                </div>
                <div style={{ padding: "12px 8px", borderRadius: "14px", background: "var(--surface-2)", textAlign: "center" }}>
                  <div className="tabular" style={{ fontSize: "22px", fontWeight: 800, color: "var(--green)" }}>{(summary && summary.durMin) || 30}m</div>
                  <div className="body-xs">Active Time</div>
                </div>
                <div style={{ padding: "12px 8px", borderRadius: "14px", background: "var(--surface-2)", textAlign: "center" }}>
                  <div className="tabular" style={{ fontSize: "22px", fontWeight: 800, color: "var(--cobalt)" }}>{(commentary && commentary.prs && commentary.prs.length) || 0}</div>
                  <div className="body-xs">New PRs</div>
                </div>
              </div>

              {/* Specific, Encouraging PT Commentary */}
              {commentary && commentary.lines && commentary.lines.length > 0 && (
                <div className="coach-note stack-sm" data-testid="pt-commentary-box" style={{ gap: "6px" }}>
                  <div className="eyebrow" style={{ color: "var(--accent)" }}>Coach Commentary</div>
                  {commentary.lines.map(function (line, i) {
                    return <div key={i} style={{ fontSize: "14px", fontWeight: 600, lineHeight: 1.45 }}>{line}</div>;
                  })}
                </div>
              )}

              {summary && summary.wins && summary.wins.length > 0 && (
                <div className="coach-note coach-note-green stack-sm" style={{ gap: "4px" }}>
                  <div className="eyebrow" style={{ color: "var(--green)" }}>Progression Wins</div>
                  {summary.wins.map(function (w, i) {
                    return <div key={i} style={{ fontSize: "14px", fontWeight: 600 }}>{w}</div>;
                  })}
                </div>
              )}

              <button type="button" className="btn-primary" data-testid="done-summary-btn" onClick={props.onDone}>
                Back to Today
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  PT.ActiveWorkout = ActiveWorkout;
})(typeof window !== "undefined" ? window : globalThis);
