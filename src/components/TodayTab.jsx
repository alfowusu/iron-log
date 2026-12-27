// Personal Trainer — Vibrant Coach-First Today Screen
// Weekly Momentum Ring + Color-Coded Hero Workout Card + Gym/Home + Readiness + Above-the-Fold CTA
(function (root) {
  var PT = root.PT = root.PT || {};

  function formatTodayDate() {
    return new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  }

  var PATTERN_DOT = {
    squat: "#FF5A1F",
    hinge: "#2563EB",
    horizontal_push: "#F97316",
    vertical_push: "#6366F1",
    horizontal_pull: "#0EA5E9",
    vertical_pull: "#2563EB",
    lunge: "#8B5CF6",
    core: "#10B981",
    conditioning: "#059669"
  };

  function TodayTab(props) {
    var Icons = PT.Icons;
    var MomentumRing = PT.MomentumRing;
    var state = props.state;
    var location = props.location;
    var readiness = props.readiness;
    var overrideDayKey = props.overrideDayKey;

    var switchOpenState = React.useState(false);
    var switchOpen = switchOpenState[0], setSwitchOpen = switchOpenState[1];

    var cardioOpenState = React.useState(false);
    var cardioOpen = cardioOpenState[0], setCardioOpen = cardioOpenState[1];

    var cTypeState = React.useState("walk");
    var cType = cTypeState[0], setCType = cTypeState[1];
    var cMinState = React.useState("25");
    var cMin = cMinState[0], setCMin = cMinState[1];
    var cEffortState = React.useState("moderate");
    var cEffort = cEffortState[0], setCEffort = cEffortState[1];

    var previewIdxState = React.useState(null);
    var previewIdx = previewIdxState[0], setPreviewIdx = previewIdxState[1];
    var tellOpenState = React.useState(false);
    var tellOpen = tellOpenState[0], setTellOpen = tellOpenState[1];
    var coachAdjust = props.coachAdjust || { note: "", noJumping: false, skipAbs: false, noFloor: false, gentle: false, focus: "planned" };
    var hasCustomAdjust = !!(coachAdjust.note || coachAdjust.noJumping || coachAdjust.skipAbs || coachAdjust.noFloor || coachAdjust.gentle || (coachAdjust.focus && coachAdjust.focus !== "planned"));
    var resumeMenuState = React.useState(false);
    var resumeMenuOpen = resumeMenuState[0], setResumeMenuOpen = resumeMenuState[1];
    var undoTodayState = React.useState(false);
    var undoTodayConfirm = undoTodayState[0], setUndoTodayConfirm = undoTodayState[1];
    var savedWorkout = props.savedWorkout || null;
    var savedSetsCount = savedWorkout && savedWorkout.items
      ? savedWorkout.items.reduce(function (s, it) { return s + ((it.loggedSets && it.loggedSets.length) || 0); }, 0)
      : 0;

    var plan = PT.buildSessionPlan(state, {
      location: location,
      readiness: readiness,
      dayKey: overrideDayKey || undefined,
      coachAdjust: hasCustomAdjust ? coachAdjust : undefined
    });

    var weekInfo = PT.getSessionsThisWeek(state);
    var target = (state.profile && state.profile.weeklyTarget) || 3;
    var streak = PT.getWeeklyStreak(state);
    var adaptiveHint = PT.getAdaptiveTargetSuggestion(state);
    var intel = PT.getCoachingIntelligence ? PT.getCoachingIntelligence(state) : { stepDowns: [], reintroductions: [], needsExposure: [] };
    var todayISO = PT.localISO();
    var doneToday = (state.workouts || []).some(function (w) { return w.date === todayISO; });
    var todaysWorkouts = (state.workouts || []).filter(function (w) { return w.date === todayISO; });
    var lastTodayWorkout = todaysWorkouts.length ? todaysWorkouts[todaysWorkouts.length - 1] : null;

    var momentumLine = weekInfo.totalCount >= target
      ? "Weekly target hit—anything extra is pure bonus momentum."
      : weekInfo.totalCount === 0
        ? "Fresh week. One focused session sets the tone."
        : ((target - weekInfo.totalCount) + " more session" + (target - weekInfo.totalCount > 1 ? "s" : "") + " to close your weekly ring.");

    function submitCardio() {
      var mins = parseInt(cMin, 10);
      if (!mins || mins <= 0) return;
      props.onLogCardio({
        id: "c_" + Date.now(),
        date: todayISO,
        type: cType,
        minutes: mins,
        effort: cEffort,
        note: ""
      });
      setCardioOpen(false);
    }

    return (
      <div className="screen-scroll stack-lg">
        {/* Crisp Athletic Header */}
        <div className="row-between">
          <div>
            <div className="eyebrow">{formatTodayDate()}</div>
            <h1 className="h1" style={{ marginTop: "2px" }}>Personal Trainer</h1>
          </div>
          <div className="row gap-8">
            {streak > 0 && (
              <span className="badge badge-green tabular">
                <Icons.Flame size={13} /> {streak}w
              </span>
            )}
            <span className="badge badge-cobalt tabular">Week {plan.blockWeek} of 6</span>
          </div>
        </div>
        {PT.CloudStatusPill && (
          <div style={{ marginTop: "-8px" }}><PT.CloudStatusPill /></div>
        )}


        {/* Resume In-Progress Workout Banner (Never Lose Progress) */}
        {savedWorkout && savedWorkout.plan && (
          <div className="card-elevated stack-sm" data-testid="resume-workout-banner" style={{ borderColor: "var(--accent)", background: "var(--accent-soft)" }}>
            <div className="row-between">
              <div>
                <div className="eyebrow" style={{ color: "var(--accent)" }}>Workout In Progress</div>
                <div style={{ fontSize: "16px", fontWeight: 800, marginTop: "2px" }}>
                  {savedWorkout.plan.dayDef ? savedWorkout.plan.dayDef.shortTitle : "Active Session"} · {savedSetsCount} {savedSetsCount === 1 ? "set" : "sets"} logged
                </div>
              </div>
              <span className="badge badge-accent">Saved</span>
            </div>
            <div className="row gap-8">
              <button
                type="button"
                className="btn-primary"
                data-testid="resume-workout-btn"
                style={{ flex: 2, minHeight: "44px", fontSize: "14px" }}
                onClick={function () { props.onResumeWorkout(savedWorkout); }}
              >
                <Icons.Play size={15} /> Resume Workout
              </button>
              <button
                type="button"
                className="btn-secondary"
                data-testid="resume-options-btn"
                style={{ flex: 1, minHeight: "44px", fontSize: "13px" }}
                onClick={function () { setResumeMenuOpen(function (v) { return !v; }); }}
              >
                Options
              </button>
              {/* Kept for quick one-tap discard compatibility */}
              <button
                type="button"
                data-testid="discard-workout-btn"
                style={{ display: "none" }}
                onClick={props.onDiscardSavedWorkout}
                aria-hidden="true"
                tabIndex={-1}
              >
                Discard
              </button>
            </div>
            {resumeMenuOpen && (
              <div className="stack-sm" data-testid="resume-options-panel" style={{ paddingTop: "4px" }}>
                <button type="button" className="exit-option" data-testid="resume-save-exit-btn" onClick={function () { setResumeMenuOpen(false); }}>
                  <span className="exit-option-icon" style={{ background: "var(--cobalt-soft)", color: "var(--cobalt)" }}><Icons.Check size={18} /></span>
                  <span>
                    <span className="exit-option-title">Save &amp; Exit (Resume later)</span>
                    <span className="exit-option-sub">Leave it saved right here and come back whenever you're ready.</span>
                  </span>
                </button>
                <button type="button" className="exit-option" data-testid="resume-restart-btn" onClick={function () { setResumeMenuOpen(false); props.onRestartSavedWorkout(savedWorkout); }}>
                  <span className="exit-option-icon" style={{ background: "var(--amber-soft)", color: "var(--amber)" }}><Icons.Swap size={18} /></span>
                  <span>
                    <span className="exit-option-title">Restart Workout</span>
                    <span className="exit-option-sub">Start this session over from set 1 with the clock at 0:00.</span>
                  </span>
                </button>
                <button type="button" className="exit-option" data-testid="resume-discard-btn" onClick={function () { setResumeMenuOpen(false); props.onDiscardSavedWorkout(); }}>
                  <span className="exit-option-icon" style={{ background: "var(--red-soft)", color: "var(--red)" }}><Icons.Close size={18} /></span>
                  <span>
                    <span className="exit-option-title" style={{ color: "var(--red)" }}>Discard Session</span>
                    <span className="exit-option-sub">Started by mistake? Remove it completely. Nothing gets logged.</span>
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Logged Today · Undo (reset this day if a session was logged by mistake) */}
        {lastTodayWorkout && props.onDeleteWorkout && (
          <div className="card" data-testid="logged-today-card" style={{ padding: "12px 14px", borderColor: "var(--green-border)", background: "var(--green-soft)" }}>
            <div className="row-between">
              <div className="row gap-8" style={{ minWidth: 0 }}>
                <span style={{ color: "var(--green)", display: "inline-flex" }}><Icons.Check size={16} /></span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "14px", fontWeight: 700 }}>
                    Logged today · Day {lastTodayWorkout.dayKey}{todaysWorkouts.length > 1 ? (" (" + todaysWorkouts.length + " sessions)") : ""}
                  </div>
                  <div className="body-xs">Logged by mistake or just testing? Undo resets today.</div>
                </div>
              </div>
              {!undoTodayConfirm && (
                <button type="button" className="btn-ghost" data-testid="undo-today-btn" style={{ color: "var(--red)", fontWeight: 700, fontSize: "13px" }} onClick={function () { setUndoTodayConfirm(true); }}>
                  Undo
                </button>
              )}
            </div>
            {undoTodayConfirm && (
              <div className="stack-sm" data-testid="undo-today-confirm" style={{ marginTop: "10px" }}>
                <div className="body-xs" style={{ color: "var(--text)" }}>Delete today's logged Day {lastTodayWorkout.dayKey} session? Your weekly ring, block progress, PRs and muscle map will roll back as if it never happened.</div>
                <div className="row gap-8">
                  <button type="button" className="btn-danger" data-testid="undo-today-confirm-btn" style={{ flex: 1, minHeight: "40px" }} onClick={function () { setUndoTodayConfirm(false); props.onDeleteWorkout(lastTodayWorkout.id); }}>
                    Yes, Delete It
                  </button>
                  <button type="button" className="btn-secondary" style={{ flex: 1, minHeight: "40px" }} onClick={function () { setUndoTodayConfirm(false); }}>
                    Keep It
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Weekly Momentum Ring Card */}
        <div className="card" style={{ padding: "16px 18px" }}>
          <div className="row" style={{ gap: "16px" }}>
            <MomentumRing done={weekInfo.totalCount} target={target} size={68} strokeWidth={7} id="today" />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="row-between" style={{ gap: "6px" }}>
                <span style={{ fontSize: "16px", fontWeight: 700, color: "var(--text)" }}>
                  Weekly Momentum
                </span>
                <span className="badge badge-accent">{plan.weekMeta.name.split(" ")[0]}</span>
              </div>
              <div className="body-sm" style={{ marginTop: "3px" }}>{momentumLine}</div>
              <div className="body-xs" style={{ marginTop: "4px", color: "var(--cobalt)", fontWeight: 600 }}>
                {plan.weekMeta.rirText}
              </div>
            </div>
          </div>
        </div>

        {/* Adaptive Weekly Target Suggestion (when earned) */}
        {adaptiveHint && (
          <div className="card" style={{ padding: "16px", borderColor: "var(--cobalt-border)", background: "var(--cobalt-soft)" }}>
            <div className="row gap-8">
              <Icons.Sparkle size={18} />
              <span style={{ fontSize: "15px", fontWeight: 700 }}>{adaptiveHint.title}</span>
            </div>
            <div className="body-sm" style={{ marginTop: "4px" }}>{adaptiveHint.message}</div>
            <button
              type="button"
              className="btn-secondary"
              style={{ minHeight: "42px", marginTop: "12px", fontSize: "14px", borderColor: "var(--cobalt-border)", color: "var(--cobalt)" }}
              onClick={function () { props.onUpdateTarget(adaptiveHint.suggestedTarget); }}
            >
              Adjust goal to {adaptiveHint.suggestedTarget} days / week
            </button>
          </div>
        )}

        {/* Multi-Session Smart Coaching Intelligence (Step-Downs, Re-Introductions, Exposure) */}
        {(intel.stepDowns.length > 0 || intel.reintroductions.length > 0 || intel.needsExposure.length > 0) && (
          <div className="card stack-sm" data-testid="today-coach-intelligence" style={{ padding: "14px 16px", borderColor: "var(--cobalt-border)", background: "var(--cobalt-soft)" }}>
            <div className="row gap-8">
              <Icons.Sparkle size={17} />
              <span className="eyebrow" style={{ color: "var(--cobalt)" }}>Smart Coach Adaptation</span>
            </div>
            {intel.stepDowns.map(function (sd) {
              return (
                <div key={"sd_" + sd.origExId} className="card stack-sm" data-testid={"today-stepdown-" + sd.origExId} style={{ padding: "11px 12px", boxShadow: "none", gap: "6px" }}>
                  <div className="row-between">
                    <span className="badge badge-accent">Confidence Step-Down · {sd.sessionsLeft} left</span>
                    <button
                      type="button"
                      className="btn-ghost"
                      data-testid={"keep-original-" + sd.origExId}
                      style={{ fontSize: "12px", padding: "2px 6px", color: "var(--text-2)" }}
                      onClick={function () { if (props.onKeepOriginalExercise) props.onKeepOriginalExercise(sd.origExId); }}
                    >
                      Keep original
                    </button>
                  </div>
                  <div style={{ fontSize: "13.5px", color: "var(--text)", lineHeight: 1.4 }}>{sd.reason}</div>
                </div>
              );
            })}
            {intel.reintroductions.map(function (re) {
              return (
                <div key={"re_" + re.origExId} className="card stack-sm" data-testid={"today-reintro-" + re.origExId} style={{ padding: "11px 12px", boxShadow: "none", borderColor: "var(--green-border)", gap: "6px" }}>
                  <div className="row-between">
                    <span className="badge badge-green">Re-Introducing · {re.origName}</span>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ fontSize: "12px", padding: "2px 6px", color: "var(--text-2)" }}
                      onClick={function () { if (props.onDismissReintro) props.onDismissReintro(re.origExId); }}
                    >
                      Dismiss
                    </button>
                  </div>
                  <div style={{ fontSize: "13.5px", color: "var(--text)", lineHeight: 1.4 }}>{re.reason}</div>
                </div>
              );
            })}
            {intel.needsExposure.slice(0, 1).map(function (ne) {
              return (
                <div key={"ne_" + ne.exId} className="row-between" style={{ gap: "8px", paddingTop: "2px" }}>
                  <div className="body-xs" style={{ color: "var(--text)" }}>
                    <strong>Needs Exposure:</strong> {ne.name} — {ne.reason}
                  </div>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ fontSize: "12px", padding: "2px 6px", flexShrink: 0 }}
                    onClick={function () { if (props.onDismissExposure) props.onDismissExposure(ne.exId); }}
                  >
                    Dismiss
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Premium Color-Coded Hero Workout Card */}
        <div className="hero-workout-card" data-testid="today-briefing">
          <div className={"hero-banner hero-banner-" + plan.dayKey}>
            <div className="row-between" style={{ position: "relative", zIndex: 1 }}>
              <span className="hero-pill">
                {plan.isReEntry ? "Re-Entry Session" : plan.weekMeta.isDeload ? "Recovery Week" : "Up Next"}
              </span>
              <span className="hero-pill tabular">
                <Icons.Clock size={13} /> ~{plan.estMin} min
              </span>
            </div>
            <h2 className="h2" style={{ color: "#FFFFFF", marginTop: "12px", fontSize: "23px", position: "relative", zIndex: 1 }} data-testid="today-session-title">
              {plan.dayDef.title}
            </h2>
            <p style={{ margin: "6px 0 0", fontSize: "14px", color: "rgba(255,255,255,0.92)", lineHeight: 1.45, position: "relative", zIndex: 1 }} data-testid="today-coach-note">
              {plan.briefingNote}
            </p>
          </div>

          <div className="hero-body stack-md">
            {/* One-Tap Gym / Home Switch */}
            <div className="segmented" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <button
                type="button"
                data-testid="loc-gym"
                className={"seg-btn" + (location === "gym" ? " active-accent" : "")}
                onClick={function () { props.onChangeLocation("gym"); }}
              >
                <Icons.Dumbbell size={17} /> Gym
              </button>
              <button
                type="button"
                data-testid="loc-home"
                className={"seg-btn" + (location === "home" ? " active-accent" : "")}
                onClick={function () { props.onChangeLocation("home"); }}
              >
                <Icons.Home size={17} /> Home
              </button>
            </div>

            {/* Quick Readiness / Time Selector */}
            <div className="stack-sm" style={{ gap: "6px" }}>
              <div className="eyebrow">How are you feeling today?</div>
              <div className="segmented" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                {[
                  { id: "normal",     label: "Normal" },
                  { id: "low_energy", label: "Low Energy" },
                  { id: "express",    label: "Express 25m" }
                ].map(function (r) {
                  return (
                    <button
                      key={r.id}
                      type="button"
                      data-testid={"readiness-" + r.id}
                      className={"seg-btn" + (readiness === r.id ? " active" : "")}
                      style={{ fontSize: "13px" }}
                      onClick={function () { props.onChangeReadiness(r.id); }}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>


            {/* "Tell Coach / Adjust Today" Sleek Pre-Session Adaptation */}
            <div className="stack-sm" style={{ gap: "8px" }}>
              <div className="row-between">
                <button
                  type="button"
                  data-testid="tell-coach-toggle"
                  className={"pill" + (tellOpen || hasCustomAdjust ? " active" : "")}
                  style={{ minHeight: "36px", padding: "5px 13px", fontSize: "13px", gap: "6px" }}
                  onClick={function () { setTellOpen(function (v) { return !v; }); }}
                >
                  <Icons.Sparkle size={14} />
                  {hasCustomAdjust ? "Adjusted Today · Edit" : "Adjust Today / Tell Coach"}
                </button>
                {hasCustomAdjust && (
                  <button
                    type="button"
                    data-testid="tell-coach-reset"
                    className="btn-ghost"
                    style={{ fontSize: "12.5px", padding: "4px 8px", color: "var(--accent)", fontWeight: 700 }}
                    onClick={function () {
                      props.onChangeCoachAdjust({ note: "", noJumping: false, skipAbs: false, noFloor: false, gentle: false, focus: "planned" });
                      setTellOpen(false);
                    }}
                  >
                    Reset to Planned
                  </button>
                )}
              </div>

              {plan.coachAdjustmentSummary && (
                <div className="coach-note coach-note-green" data-testid="coach-adjust-summary" style={{ fontSize: "13.5px", fontWeight: 600 }}>
                  {plan.coachAdjustmentSummary}
                </div>
              )}

              {tellOpen && (
                <div className="card stack-sm" data-testid="tell-coach-panel" style={{ padding: "14px", background: "var(--surface-2)", boxShadow: "none", gap: "10px" }}>
                  <div>
                    <div className="eyebrow" style={{ color: "var(--cobalt)", marginBottom: "6px" }}>Tell Coach How Today Looks</div>
                    <input
                      type="text"
                      className="input"
                      data-testid="tell-coach-input"
                      style={{ background: "var(--surface)", fontSize: "14px" }}
                      placeholder='e.g. "No jumping today, ate something heavy" or "Skip abs, focus on upper"'
                      value={coachAdjust.note || ""}
                      onChange={function (e) {
                        props.onChangeCoachAdjust(Object.assign({}, coachAdjust, { note: e.target.value }));
                      }}
                    />
                  </div>

                  <div>
                    <div className="body-xs" style={{ fontWeight: 700, marginBottom: "6px" }}>Quick Constraints</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {[
                        { key: "noJumping", label: "No jumping / impact" },
                        { key: "skipAbs",   label: "Skip abs / core" },
                        { key: "noFloor",   label: "No floor work" },
                        { key: "gentle",    label: "Gentle / light day" }
                      ].map(function (c) {
                        var on = !!coachAdjust[c.key];
                        return (
                          <button
                            key={c.key}
                            type="button"
                            data-testid={"chip-" + c.key}
                            className={"pill" + (on ? " active" : "")}
                            style={{ minHeight: "34px", padding: "4px 11px", fontSize: "12.5px" }}
                            onClick={function () {
                              var patch = {};
                              patch[c.key] = !on;
                              props.onChangeCoachAdjust(Object.assign({}, coachAdjust, patch));
                            }}
                          >
                            {c.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="body-xs" style={{ fontWeight: 700, marginBottom: "6px" }}>Focus Override (Optional)</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {[
                        { id: "planned", label: "Planned" },
                        { id: "upper",   label: "Upper Body" },
                        { id: "lower",   label: "Lower Body" },
                        { id: "core",    label: "Core" },
                        { id: "arms",    label: "Arms & Shoulders" }
                      ].map(function (f) {
                        var on = (coachAdjust.focus || "planned") === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            data-testid={"focus-" + f.id}
                            className={"pill" + (on ? " active" : "")}
                            style={{ minHeight: "32px", padding: "4px 10px", fontSize: "12px" }}
                            onClick={function () {
                              props.onChangeCoachAdjust(Object.assign({}, coachAdjust, { focus: f.id }));
                            }}
                          >
                            {f.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bold Above-the-Fold Primary CTA */}
            <button
              type="button"
              className="btn-primary"
              data-testid="start-workout-btn"
              onClick={function () { props.onStartWorkout(plan); }}
            >
              <Icons.Play size={17} /> {doneToday ? "Start Another Session" : "Start Workout"}
            </button>

            {/* Clean, Airy Exercise Lineup */}
            <div className="stack-sm" style={{ gap: "8px", paddingTop: "4px" }}>
              <div className="row-between">
                <div className="eyebrow">Today's Lineup</div>
                <span className="body-xs">Tap any move for muscles</span>
              </div>
              {plan.exercises.map(function (item, idx) {
                var ex = item.exercise;
                var dotColor = PATTERN_DOT[item.pattern] || "#FF5A1F";
                var expanded = previewIdx === idx;
                var targetStr = ex.timedMinutes
                  ? (ex.repRange[0] + "–" + ex.repRange[1] + " min")
                  : (item.sets + " × " + item.repRange[0] + "–" + item.repRange[1] + (ex.timed ? "s" : "") + (!ex.isBodyweight ? (" · " + item.targetWeight + " lb") : ""));
                return (
                  <div
                    key={ex.id + "_" + idx}
                    style={{
                      borderRadius: "14px",
                      background: "var(--surface-2)",
                      border: "1px solid " + (expanded ? "var(--accent)" : "var(--border)"),
                      overflow: "hidden"
                    }}
                  >
                    <button
                      type="button"
                      data-testid={"lineup-item-" + idx}
                      className="row-between"
                      style={{ width: "100%", padding: "11px 13px", textAlign: "left" }}
                      onClick={function () { setPreviewIdx(expanded ? null : idx); }}
                    >
                      <div className="row" style={{ gap: "10px", minWidth: 0 }}>
                        <div style={{ width: "8px", height: "8px", borderRadius: "99px", background: dotColor, flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "15px", fontWeight: 600, color: "var(--text)" }}>{ex.name}</div>
                          <div className="body-xs">
                            {item.patternLabel}
                            {item.stepDownInfo ? (" · Step-Down (" + item.stepDownInfo.sessionsLeft + " left)") : item.reintroInfo ? " · Re-Introducing" : item.painSwappedFrom ? " · Joint-friendly swap" : item.coachSwappedReason ? (" · " + item.coachSwappedReason) : ""}
                          </div>
                        </div>
                      </div>
                      <div className="row gap-8" style={{ flexShrink: 0 }}>
                        <div className="body-xs tabular" style={{ fontWeight: 700, color: "var(--text)" }}>
                          {targetStr}
                        </div>
                        {props.onInspectExercise && (
                          <span
                            role="button"
                            tabIndex={0}
                            className="ex-info-btn ex-info-btn-sm"
                            data-testid={"today-ex-info-" + idx}
                            aria-label={"Exercise details for " + ex.name}
                            onClick={function (e) { e.stopPropagation(); props.onInspectExercise(ex.id, "summary"); }}
                          >
                            i
                          </span>
                        )}
                      </div>
                    </button>
                    {expanded && (
                      <div className="stack-sm" style={{ padding: "10px 13px 14px", borderTop: "1px solid var(--border)", background: "var(--surface)" }}>
                        <PT.AnatomyMap
                          mode="exercise"
                          compact={true}
                          primaryMuscles={ex.primaryMuscles || []}
                          secondaryMuscles={ex.secondaryMuscles || []}
                        />
                        <div className="body-xs" style={{ color: "var(--text-2)" }}>{ex.cues[0]}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clean Secondary Actions */}
        <div className="row gap-12">
          <button
            type="button"
            className="btn-secondary"
            data-testid="switch-day-btn"
            onClick={function () { setSwitchOpen(true); }}
          >
            <Icons.Swap size={16} /> Switch Day
          </button>
          <button
            type="button"
            className="btn-secondary"
            data-testid="log-cardio-btn"
            onClick={function () { setCardioOpen(true); }}
          >
            <Icons.Heart size={16} /> Log Cardio
          </button>
        </div>

        {/* Switch Day Sheet */}
        {switchOpen && (
          <div className="sheet-backdrop" onClick={function () { setSwitchOpen(false); }}>
            <div className="sheet-panel stack-md" onClick={function (e) { e.stopPropagation(); }}>
              <div className="sheet-handle" />
              <div className="row-between">
                <h2 className="h2">Choose Session</h2>
                <button type="button" className="btn-ghost" onClick={function () { setSwitchOpen(false); }}>
                  <Icons.Close size={20} />
                </button>
              </div>
              <div className="stack-sm">
                {["A", "B", "C", "D"].map(function (k) {
                  var d = PT.PROGRAM_DAYS[k];
                  var active = plan.dayKey === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      className="card"
                      style={{
                        textAlign: "left", padding: "14px 16px",
                        borderColor: active ? "var(--accent-border)" : "var(--border)",
                        background: active ? "var(--accent-soft)" : "var(--surface)"
                      }}
                      onClick={function () { props.onOverrideDay(k); setSwitchOpen(false); }}
                    >
                      <div className="row-between">
                        <span style={{ fontSize: "16px", fontWeight: 700 }}>{d.title}</span>
                        {active && <span className="badge badge-accent">Selected</span>}
                      </div>
                      <div className="body-xs" style={{ marginTop: "3px" }}>{d.subtitle}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Quick Cardio Sheet */}
        {cardioOpen && (
          <div className="sheet-backdrop" onClick={function () { setCardioOpen(false); }}>
            <div className="sheet-panel stack-md" onClick={function (e) { e.stopPropagation(); }}>
              <div className="sheet-handle" />
              <div className="row-between">
                <h2 className="h2">Log Cardio</h2>
                <button type="button" className="btn-ghost" onClick={function () { setCardioOpen(false); }}>
                  <Icons.Close size={20} />
                </button>
              </div>
              <div className="stack-sm">
                <div className="eyebrow">Activity</div>
                <div className="segmented" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
                  {["walk", "run", "bike", "row"].map(function (t) {
                    return (
                      <button
                        key={t}
                        type="button"
                        className={"seg-btn" + (cType === t ? " active-accent" : "")}
                        style={{ textTransform: "capitalize" }}
                        onClick={function () { setCType(t); }}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="stack-sm">
                <div className="eyebrow">Minutes</div>
                <input
                  type="number"
                  className="field tabular"
                  value={cMin}
                  onChange={function (e) { setCMin(e.target.value); }}
                  placeholder="25"
                />
              </div>
              <div className="stack-sm">
                <div className="eyebrow">Effort</div>
                <div className="segmented" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                  {["easy", "moderate", "hard"].map(function (ef) {
                    return (
                      <button
                        key={ef}
                        type="button"
                        className={"seg-btn" + (cEffort === ef ? " active-accent" : "")}
                        style={{ textTransform: "capitalize" }}
                        onClick={function () { setCEffort(ef); }}
                      >
                        {ef}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button type="button" className="btn-primary" onClick={submitCardio}>Save Cardio</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  PT.TodayTab = TodayTab;
})(typeof window !== "undefined" ? window : globalThis);
