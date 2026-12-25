// Personal Trainer — Guided Full-Screen Active Workout (Premium Athletic Edition)
(function (root) {
  var PT = root.PT = root.PT || {};

  function fmtSec(s) {
    var m = Math.floor(s / 60);
    var rem = s % 60;
    return m + ":" + (rem < 10 ? "0" : "") + rem;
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
    var MovementVisual = PT.MovementVisual;
    var plan = props.plan;

    var phaseState = React.useState("warmup");
    var phase = phaseState[0], setPhase = phaseState[1];

    var startTsRef = React.useRef(Date.now());

    var wuDoneState = React.useState({});
    var wuDone = wuDoneState[0], setWuDone = wuDoneState[1];
    var cdDoneState = React.useState({});
    var cdDone = cdDoneState[0], setCdDone = cdDoneState[1];

    var itemsState = React.useState(function () {
      return plan.exercises.map(function (item) {
        return Object.assign({}, item, {
          loggedSets: [],
          nextWeight: item.targetWeight,
          nextReps: item.targetReps,
          coachFeedback: null
        });
      });
    });
    var items = itemsState[0], setItems = itemsState[1];

    var idxState = React.useState(0);
    var exIdx = idxState[0], setExIdx = idxState[1];

    var curItem = items[exIdx] || items[0];
    var curEx = curItem.exercise;

    var wtState = React.useState(curItem.nextWeight || 0);
    var wtInput = wtState[0], setWtInput = wtState[1];
    var repState = React.useState(curItem.nextReps || curEx.repRange[0]);
    var repInput = repState[0], setRepInput = repState[1];
    var effState = React.useState("target");
    var effInput = effState[0], setEffInput = effState[1];

    React.useEffect(function () {
      var it = items[exIdx];
      if (!it) return;
      setWtInput(it.nextWeight || 0);
      setRepInput(it.nextReps || it.exercise.repRange[0]);
      setEffInput("target");
    }, [exIdx, curEx.id]);

    var restLeftState = React.useState(0);
    var restLeft = restLeftState[0], setRestLeft = restLeftState[1];
    var restTotalState = React.useState(90);
    var restTotal = restTotalState[0], setRestTotal = restTotalState[1];
    var restRunningState = React.useState(false);
    var restRunning = restRunningState[0], setRestRunning = restRunningState[1];

    React.useEffect(function () {
      if (!restRunning || restLeft <= 0) return;
      var t = setInterval(function () {
        setRestLeft(function (s) {
          if (s <= 1) {
            setRestRunning(false);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
      return function () { clearInterval(t); };
    }, [restRunning, restLeft > 0]);

    var sheetState = React.useState(null);
    var openSheet = sheetState[0], setOpenSheet = sheetState[1];

    var hurtJointState = React.useState("shoulder");
    var hurtJoint = hurtJointState[0], setHurtJoint = hurtJointState[1];
    var hurtSevState = React.useState("moderate");
    var hurtSev = hurtSevState[0], setHurtSev = hurtSevState[1];

    var feelState = React.useState("solid");
    var feel = feelState[0], setFeel = feelState[1];
    var noteState = React.useState("");
    var note = noteState[0], setNote = noteState[1];
    var acheJointState = React.useState("");
    var acheJoint = acheJointState[0], setAcheJoint = acheJointState[1];

    var summaryState = React.useState(null);
    var summary = summaryState[0], setSummary = summaryState[1];

    function toggleWarmup(id) {
      setWuDone(function (p) { var n = Object.assign({}, p); n[id] = !n[id]; return n; });
    }
    function toggleCooldown(id) {
      setCdDone(function (p) { var n = Object.assign({}, p); n[id] = !n[id]; return n; });
    }

    function logCurrentSet() {
      var logged = {
        weight: curEx.isBodyweight ? 0 : (Number(wtInput) || 0),
        reps: Number(repInput) || curEx.repRange[0],
        effort: effInput,
        done: true
      };
      var adj = PT.computeNextSetAdjustment(logged, curEx);

      setItems(function (prev) {
        return prev.map(function (it, i) {
          if (i !== exIdx) return it;
          return Object.assign({}, it, {
            loggedSets: it.loggedSets.concat([logged]),
            nextWeight: adj.weight,
            nextReps: adj.reps,
            coachFeedback: adj
          });
        });
      });

      setWtInput(adj.weight);
      setRepInput(adj.reps);
      setEffInput("target");

      if (curItem.loggedSets.length + 1 < curItem.sets && !curEx.timedMinutes) {
        var rs = curItem.restSec || 90;
        setRestTotal(rs);
        setRestLeft(rs);
        setRestRunning(true);
      } else {
        setRestRunning(false);
        setRestLeft(0);
      }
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
            sets: it.loggedSets
          };
        }),
        debrief: {
          feel: feel,
          note: note.trim(),
          newAche: acheJoint ? { joint: acheJoint, severity: "mild", note: "Noted after " + plan.dayDef.shortTitle } : null
        }
      };
      var saved = props.onComplete(result);
      setSummary(Object.assign({}, saved, { durMin: durMin }));
      setPhase("summary");
    }

    var totalSetsDone = items.reduce(function (s, it) { return s + it.loggedSets.length; }, 0);
    var stepInc = curEx.step || 5;

    // ── PHASE 1: WARM-UP ────────────────────────────────────────────────────
    if (phase === "warmup") {
      return (
        <div className="workout-shell">
          <div style={{ padding: "12px 18px", background: "var(--surface)", borderBottom: "1px solid var(--border)" }} className="row-between">
            <button type="button" className="btn-ghost" onClick={props.onCancel}>
              <Icons.Close size={20} /> Exit
            </button>
            <span className="badge badge-cobalt">Step 1 · Dynamic Warm-Up</span>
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
                  <button
                    key={w.id}
                    type="button"
                    className="card"
                    style={{
                      textAlign: "left", padding: "15px 16px",
                      borderColor: checked ? "var(--green-border)" : "var(--border)",
                      background: checked ? "var(--green-soft)" : "var(--surface)"
                    }}
                    onClick={function () { toggleWarmup(w.id); }}
                  >
                    <div className="row-between">
                      <div style={{ paddingRight: "12px" }}>
                        <div style={{ fontSize: "16px", fontWeight: 700 }}>{w.name}</div>
                        <div className="body-xs" style={{ marginTop: "3px" }}>{w.cue}</div>
                      </div>
                      <div className="row gap-8" style={{ flexShrink: 0 }}>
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
                  </button>
                );
              })}
            </div>
          </div>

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
              <button type="button" className="btn-ghost" style={{ paddingLeft: 0 }} onClick={props.onCancel}>
                <Icons.Close size={20} />
              </button>
              <div style={{ textAlign: "center" }}>
                <div className="eyebrow tabular" style={{ color: "var(--accent)" }}>Exercise {exIdx + 1} of {items.length}</div>
                <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-2)" }}>{plan.dayDef.shortTitle} · {plan.location === "gym" ? "Gym" : "Home"}</div>
              </div>
              <button type="button" className="btn-ghost" style={{ paddingRight: 0 }} onClick={function () { setOpenSheet("overview"); }}>
                <Icons.List size={20} />
              </button>
            </div>
            <div className="prog-track">
              <div className="prog-fill" style={{ width: (((exIdx + (allSetsDone ? 1 : 0.35)) / items.length) * 100) + "%" }} />
            </div>
          </div>

          <div className="screen-scroll stack-md" style={{ paddingBottom: restLeft > 0 ? "135px" : "40px" }}>
            {/* Exercise Header + Modern Athletic Vector Illustration */}
            <div className="row-between" style={{ alignItems: "center" }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="row gap-8" style={{ flexWrap: "wrap", marginBottom: "6px" }}>
                  <span className="badge badge-accent">{curItem.patternLabel}</span>
                  <span className="badge badge-cobalt">{curEx.equipment}</span>
                </div>
                <h1 className="h1" style={{ fontSize: "24px" }} data-testid="active-exercise-name">{curEx.name}</h1>
              </div>
              <MovementVisual type={curEx.diagram} />
            </div>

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

            {/* Target & Last Session Strip */}
            <div className="card" style={{ padding: "13px 16px", background: "var(--surface-2)", boxShadow: "none" }}>
              <div className="row-between">
                <div>
                  <div style={{ fontSize: "15px", fontWeight: 700 }} className="tabular">
                    Target: {targetSets} × {curItem.repRange[0]}–{curItem.repRange[1]}{curEx.timedMinutes ? " min" : curEx.timed ? "s" : ""}
                    {!curEx.isBodyweight ? (" @ " + curItem.targetWeight + " lb") : ""}
                  </div>
                  <div className="body-xs" style={{ marginTop: "2px", color: "var(--cobalt)", fontWeight: 600 }}>{curItem.rirText}</div>
                </div>
                <div className="body-xs" style={{ textAlign: "right" }}>{curItem.lastSummary}</div>
              </div>
            </div>

            {/* Live Auto-Regulation Coach Note */}
            {curItem.coachFeedback && (
              <div
                data-testid="live-autoreg-note"
                className={"coach-note" + (curItem.coachFeedback.tone === "green" ? " coach-note-green" : curItem.coachFeedback.tone === "amber" ? " coach-note-amber" : curItem.coachFeedback.tone === "red" ? " coach-note-red" : "")}
              >
                {curItem.coachFeedback.message}
              </div>
            )}

            {/* Logged Sets Summary */}
            {curItem.loggedSets.length > 0 && (
              <div className="stack-sm" style={{ gap: "6px" }}>
                {curItem.loggedSets.map(function (s, i) {
                  return (
                    <div key={i} className="set-pill done tabular">
                      <span className="row gap-8" style={{ fontWeight: 700, color: "var(--green)" }}>
                        <Icons.Check size={15} /> Set {i + 1}
                      </span>
                      <span style={{ fontWeight: 700 }}>
                        {!curEx.isBodyweight ? (s.weight + " lb × ") : ""}{s.reps} {unitLabel.toLowerCase()}
                      </span>
                      <span className="badge badge-green" style={{ textTransform: "capitalize" }}>{s.effort}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Luminous Active Set Logger Card */}
            <div className="card-elevated stack-md">
              <div className="row-between">
                <span className="h3 tabular">
                  {allSetsDone ? "Bonus Set (Optional)" : ("Set " + (setsCompleted + 1) + " of " + targetSets)}
                </span>
                <span className="badge">Prefilled</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: curEx.isBodyweight ? "1fr" : "1fr 1fr", gap: "12px" }}>
                {!curEx.isBodyweight && (
                  <div className="stack-sm" style={{ gap: "6px" }}>
                    <span className="eyebrow">Weight (lb)</span>
                    <div className="stepper-box">
                      <button type="button" className="stepper-btn" onClick={function () { setWtInput(Math.max(0, (Number(wtInput) || 0) - stepInc)); }}>−</button>
                      <input
                        type="number"
                        className="stepper-input"
                        data-testid="set-weight-input"
                        value={wtInput}
                        onChange={function (e) { setWtInput(e.target.value); }}
                      />
                      <button type="button" className="stepper-btn" onClick={function () { setWtInput((Number(wtInput) || 0) + stepInc); }}>+</button>
                    </div>
                  </div>
                )}

                <div className="stack-sm" style={{ gap: "6px" }}>
                  <span className="eyebrow">{unitLabel}{curEx.perSide ? " / side" : ""}</span>
                  <div className="stepper-box">
                    <button type="button" className="stepper-btn" onClick={function () { setRepInput(Math.max(1, (Number(repInput) || 1) - 1)); }}>−</button>
                    <input
                      type="number"
                      className="stepper-input"
                      data-testid="set-reps-input"
                      value={repInput}
                      onChange={function (e) { setRepInput(e.target.value); }}
                    />
                    <button type="button" className="stepper-btn" onClick={function () { setRepInput((Number(repInput) || 0) + 1); }}>+</button>
                  </div>
                </div>
              </div>

              <div className="stack-sm" style={{ gap: "6px" }}>
                <span className="eyebrow">How did this set feel?</span>
                <div className="effort-grid">
                  {[
                    { id: "easy",   label: "Easy",      cls: "sel-easy" },
                    { id: "target", label: "On Target", cls: "sel-target" },
                    { id: "hard",   label: "Hard",      cls: "sel-hard" },
                    { id: "missed", label: "Missed",    cls: "sel-missed" }
                  ].map(function (ef) {
                    return (
                      <button
                        key={ef.id}
                        type="button"
                        data-testid={"effort-" + ef.id}
                        className={"effort-btn" + (effInput === ef.id ? (" " + ef.cls) : "")}
                        onClick={function () { setEffInput(ef.id); }}
                      >
                        {ef.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button type="button" className="btn-primary" data-testid="log-set-btn" onClick={logCurrentSet}>
                <Icons.Check size={18} /> Log Set {setsCompleted + 1}
              </button>
            </div>

            {/* Swap & Something Hurts */}
            <div className="row gap-12">
              <button
                type="button"
                className="btn-secondary"
                data-testid="swap-exercise-btn"
                onClick={function () { setOpenSheet("swap"); }}
              >
                <Icons.Swap size={16} /> Swap Exercise
              </button>
              <button
                type="button"
                className="btn-danger-soft"
                style={{ width: "100%" }}
                data-testid="something-hurts-btn"
                onClick={function () { setOpenSheet("hurt"); }}
              >
                <Icons.Alert size={16} /> Something Hurts
              </button>
            </div>

            <button
              type="button"
              className={allSetsDone ? "btn-primary" : "btn-secondary"}
              data-testid="next-exercise-btn"
              onClick={goNextExercise}
            >
              {exIdx < items.length - 1
                ? ("Next: " + items[exIdx + 1].exercise.name)
                : "Finish Working Sets → Cool-Down"}
            </button>
          </div>

          {/* Vibrant Rest Timer Dock with Circular Countdown Ring */}
          {restLeft > 0 && (
            <div className="rest-bar" data-testid="rest-timer-bar">
              <div className="row-between">
                <div className="row gap-12">
                  <RestRing left={restLeft} total={restTotal} />
                  <div>
                    <div className="eyebrow">Rest Timer</div>
                    <div className="tabular" style={{ fontSize: "24px", fontWeight: 800, color: "var(--accent)", lineHeight: 1.1 }}>
                      {fmtSec(restLeft)}
                    </div>
                  </div>
                </div>
                <div className="row gap-8">
                  <button type="button" className="rest-chip" onClick={function () { setRestLeft(function (s) { return Math.max(5, s - 15); }); }}>−15s</button>
                  <button type="button" className="rest-chip" data-testid="rest-plus-15" onClick={function () { setRestLeft(function (s) { return s + 15; }); setRestTotal(function (t) { return Math.max(t, restLeft + 15); }); }}>+15s</button>
                  <button type="button" className="rest-chip" style={{ background: "var(--accent-soft)", color: "var(--accent)", borderColor: "var(--accent-border)" }} data-testid="rest-skip" onClick={function () { setRestRunning(false); setRestLeft(0); }}>
                    Skip
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Overview Sheet */}
          {openSheet === "overview" && (
            <div className="sheet-backdrop" onClick={function () { setOpenSheet(null); }}>
              <div className="sheet-panel stack-md" onClick={function (e) { e.stopPropagation(); }}>
                <div className="sheet-handle" />
                <div className="row-between">
                  <h2 className="h2">Workout Overview</h2>
                  <button type="button" className="btn-ghost" onClick={function () { setOpenSheet(null); }}><Icons.Close size={20} /></button>
                </div>
                <div className="stack-sm">
                  {items.map(function (it, i) {
                    var done = it.loggedSets.length >= it.sets;
                    return (
                      <button
                        key={i}
                        type="button"
                        className="card"
                        style={{
                          textAlign: "left", padding: "14px 16px",
                          borderColor: i === exIdx ? "var(--accent-border)" : "var(--border)"
                        }}
                        onClick={function () { setExIdx(i); setOpenSheet(null); }}
                      >
                        <div className="row-between">
                          <div>
                            <div style={{ fontWeight: 700 }}>{i + 1}. {it.exercise.name}</div>
                            <div className="body-xs tabular">{it.loggedSets.length} / {it.sets} sets logged</div>
                          </div>
                          {done && <span className="badge badge-green">Done</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Swap Exercise Sheet */}
          {openSheet === "swap" && (
            <div className="sheet-backdrop" onClick={function () { setOpenSheet(null); }}>
              <div className="sheet-panel stack-md" onClick={function (e) { e.stopPropagation(); }}>
                <div className="sheet-handle" />
                <div className="row-between">
                  <div>
                    <h2 className="h2">Swap {curEx.name}</h2>
                    <div className="body-xs">Matched to {plan.location === "gym" ? "Gym" : "Home (No Equipment)"}</div>
                  </div>
                  <button type="button" className="btn-ghost" onClick={function () { setOpenSheet(null); }}><Icons.Close size={20} /></button>
                </div>
                <div className="stack-sm">
                  {PT.getSwapOptions(curEx, plan.location).map(function (alt) {
                    return (
                      <button
                        key={alt.id}
                        type="button"
                        className="card"
                        style={{ textAlign: "left", padding: "14px 16px" }}
                        onClick={function () { applySwap(alt, "Swapped to " + alt.name + " for today."); }}
                      >
                        <div className="row-between">
                          <div style={{ fontWeight: 700 }}>{alt.name}</div>
                          <span className="badge">{alt.equipment}</span>
                        </div>
                        <div className="body-xs" style={{ marginTop: "3px" }}>{alt.cues[0]}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Something Hurts Sheet */}
          {openSheet === "hurt" && (
            <div className="sheet-backdrop" onClick={function () { setOpenSheet(null); }}>
              <div className="sheet-panel stack-md" onClick={function (e) { e.stopPropagation(); }}>
                <div className="sheet-handle" />
                <div className="row-between">
                  <div>
                    <h2 className="h2">Something Hurts</h2>
                    <div className="body-xs">We'll swap immediately to a pain-free move and save a flag.</div>
                  </div>
                  <button type="button" className="btn-ghost" onClick={function () { setOpenSheet(null); }}><Icons.Close size={20} /></button>
                </div>

                <div className="stack-sm">
                  <div className="eyebrow">Where do you feel it?</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {PT.JOINTS.map(function (j) {
                      var on = hurtJoint === j.id;
                      return (
                        <button
                          key={j.id}
                          type="button"
                          data-testid={"hurt-joint-" + j.id}
                          onClick={function () { setHurtJoint(j.id); }}
                          style={{
                            minHeight: "42px", padding: "8px 14px", borderRadius: "99px",
                            fontSize: "14px", fontWeight: 700,
                            background: on ? "var(--red-soft)" : "var(--surface-2)",
                            border: "1px solid " + (on ? "var(--red-border)" : "var(--border)"),
                            color: on ? "var(--red)" : "var(--text-2)"
                          }}
                        >
                          {j.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="stack-sm">
                  <div className="eyebrow">Pain Level</div>
                  <div className="segmented" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                    {[
                      { id: "mild",     label: "Mild (1–3)" },
                      { id: "moderate", label: "Moderate (4–5)" },
                      { id: "sharp",    label: "Sharp (6+)" }
                    ].map(function (sv) {
                      return (
                        <button
                          key={sv.id}
                          type="button"
                          className={"seg-btn" + (hurtSev === sv.id ? " active-accent" : "")}
                          style={{ fontSize: "13px" }}
                          onClick={function () { setHurtSev(sv.id); }}
                        >
                          {sv.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="body-xs">
                    {hurtSev === "sharp"
                      ? "Sharp pain (6+/10): stop loading that joint immediately and consult a clinician if it persists."
                      : "We'll substitute a joint-friendly alternative now and check in on it next session."}
                  </div>
                </div>

                <button type="button" className="btn-primary" data-testid="confirm-hurt-swap" onClick={handleSomethingHurts}>
                  Swap to Pain-Free Move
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
              <Icons.ChevronLeft size={18} /> Back
            </button>
            <span className="badge badge-green">Step 3 · Targeted Cool-Down</span>
            <button type="button" className="btn-ghost" onClick={function () { setPhase("debrief"); }}>
              Skip
            </button>
          </div>

          <div className="screen-scroll stack-md" style={{ paddingBottom: "110px" }}>
            <div>
              <h1 className="h1">Cool down &amp; recover.</h1>
              <p className="body-sm" style={{ margin: "6px 0 0" }}>
                2–3 minutes of targeted stretching and slow breathing to jump-start recovery.
              </p>
            </div>
            <div className="stack-sm">
              {plan.cooldowns.map(function (c) {
                var checked = !!cdDone[c.id];
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="card"
                    style={{
                      textAlign: "left", padding: "15px 16px",
                      borderColor: checked ? "var(--green-border)" : "var(--border)",
                      background: checked ? "var(--green-soft)" : "var(--surface)"
                    }}
                    onClick={function () { toggleCooldown(c.id); }}
                  >
                    <div className="row-between">
                      <div style={{ paddingRight: "12px" }}>
                        <div style={{ fontSize: "16px", fontWeight: 700 }}>{c.name}</div>
                        <div className="body-xs" style={{ marginTop: "3px" }}>{c.cue}</div>
                      </div>
                      <div className="row gap-8" style={{ flexShrink: 0 }}>
                        <span className="badge tabular">{c.duration}</span>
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
                  </button>
                );
              })}
            </div>
          </div>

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
            <span className="eyebrow">15-Second Coach Debrief</span>
            <span className="badge badge-green tabular">{totalSetsDone} sets logged</span>
          </div>

          <div className="screen-scroll stack-md" style={{ paddingBottom: "110px" }}>
            <div>
              <h1 className="h1">How did that session feel?</h1>
              <p className="body-sm" style={{ margin: "6px 0 0" }}>
                Your quick debrief tunes next session's targets and powers your Weekly Coach Review.
              </p>
            </div>

            <div className="segmented" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
              {[
                { id: "energized", label: "Energized" },
                { id: "solid",     label: "Solid Work" },
                { id: "tough",     label: "Tough" },
                { id: "drained",   label: "Drained" }
              ].map(function (f) {
                return (
                  <button
                    key={f.id}
                    type="button"
                    data-testid={"debrief-feel-" + f.id}
                    className={"seg-btn" + (feel === f.id ? " active-accent" : "")}
                    onClick={function () { setFeel(f.id); }}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="card stack-sm">
              <div className="eyebrow">Any new joint ache? (Optional)</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <button
                  type="button"
                  onClick={function () { setAcheJoint(""); }}
                  style={{
                    minHeight: "38px", padding: "6px 13px", borderRadius: "99px", fontSize: "13px", fontWeight: 700,
                    background: acheJoint === "" ? "var(--green-soft)" : "var(--surface-2)",
                    border: "1px solid " + (acheJoint === "" ? "var(--green-border)" : "var(--border)"),
                    color: acheJoint === "" ? "var(--green)" : "var(--text-2)"
                  }}
                >
                  All clear
                </button>
                {PT.JOINTS.map(function (j) {
                  var on = acheJoint === j.id;
                  return (
                    <button
                      key={j.id}
                      type="button"
                      onClick={function () { setAcheJoint(on ? "" : j.id); }}
                      style={{
                        minHeight: "38px", padding: "6px 13px", borderRadius: "99px", fontSize: "13px", fontWeight: 700,
                        background: on ? "var(--amber-soft)" : "var(--surface-2)",
                        border: "1px solid " + (on ? "var(--amber-border)" : "var(--border)"),
                        color: on ? "var(--amber)" : "var(--text-2)"
                      }}
                    >
                      {j.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="stack-sm">
              <div className="eyebrow">Quick Note (Optional)</div>
              <textarea
                className="textarea"
                placeholder="Sleep, energy, form wins, or anything to remember next time..."
                value={note}
                onChange={function (e) { setNote(e.target.value); }}
              />
            </div>
          </div>

          <div className="rest-bar">
            <button type="button" className="btn-primary" data-testid="save-workout-btn" onClick={finishAndSave}>
              <Icons.Check size={18} /> Save Workout
            </button>
          </div>
        </div>
      );
    }

    // ── PHASE 5: UPLIFTING COMPLETION CELEBRATION ───────────────────────────
    return (
      <div className="workout-shell">
        <div className="screen-scroll stack-lg" style={{ justifyContent: "center" }}>
          <div className="hero-workout-card">
            <div className="hero-banner hero-banner-D" style={{ textAlign: "center", padding: "28px 20px" }}>
              <div style={{
                width: "64px", height: "64px", borderRadius: "99px", margin: "0 auto 12px",
                background: "rgba(255,255,255,0.22)", color: "#FFFFFF",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Icons.Trophy size={32} />
              </div>
              <h1 className="h1" style={{ color: "#FFFFFF" }} data-testid="workout-complete-heading">Session Complete!</h1>
              <p style={{ margin: "6px 0 0", fontSize: "15px", color: "rgba(255,255,255,0.92)" }}>
                {plan.dayDef.title} · Great work showing up today.
              </p>
            </div>
            <div className="hero-body stack-md">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div style={{ padding: "12px", borderRadius: "14px", background: "var(--surface-2)", textAlign: "center" }}>
                  <div className="tabular" style={{ fontSize: "24px", fontWeight: 800, color: "var(--accent)" }}>{totalSetsDone}</div>
                  <div className="body-xs">Sets Logged</div>
                </div>
                <div style={{ padding: "12px", borderRadius: "14px", background: "var(--surface-2)", textAlign: "center" }}>
                  <div className="tabular" style={{ fontSize: "24px", fontWeight: 800, color: "var(--green)" }}>{(summary && summary.durMin) || 30}m</div>
                  <div className="body-xs">Active Time</div>
                </div>
              </div>

              {summary && summary.wins && summary.wins.length > 0 && (
                <div className="coach-note coach-note-green stack-sm" style={{ gap: "4px" }}>
                  <div className="eyebrow" style={{ color: "var(--green)" }}>Progression Wins</div>
                  {summary.wins.map(function (w, i) {
                    return <div key={i} style={{ fontSize: "14px", fontWeight: 600 }}>{w}</div>;
                  })}
                </div>
              )}

              <div className="body-sm" style={{ textAlign: "center" }}>
                Hydrate, grab a solid protein meal, and your next session is already lined up on Today.
              </div>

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
