// Personal Trainer — Coach-First Today Screen (Zero Chip-Soup)
(function (root) {
  var PT = root.PT = root.PT || {};

  function formatTodayDate() {
    return new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  }

  function TodayTab(props) {
    var Icons = PT.Icons;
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

    var plan = PT.buildSessionPlan(state, {
      location: location,
      readiness: readiness,
      dayKey: overrideDayKey || undefined
    });

    var weekInfo = PT.getSessionsThisWeek(state);
    var target = (state.profile && state.profile.weeklyTarget) || 3;
    var streak = PT.getWeeklyStreak(state);
    var adaptiveHint = PT.getAdaptiveTargetSuggestion(state);
    var todayISO = PT.localISO();
    var doneToday = (state.workouts || []).some(function (w) { return w.date === todayISO; });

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
        {/* Clean Header */}
        <div className="row-between">
          <div>
            <div className="eyebrow">{formatTodayDate()}</div>
            <h1 className="h1" style={{ marginTop: "2px" }}>Personal Trainer</h1>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="badge badge-accent tabular">Week {plan.blockWeek} of 6</div>
            {streak > 0 && (
              <div className="body-xs tabular" style={{ marginTop: "4px" }}>{streak}-wk streak</div>
            )}
          </div>
        </div>

        {/* Compact Weekly Rhythm Strip */}
        <div className="card" style={{ padding: "14px 16px" }}>
          <div className="row-between">
            <div>
              <div style={{ fontSize: "15px", fontWeight: 600 }}>
                <span className="tabular">{weekInfo.totalCount}</span> of <span className="tabular">{target}</span> sessions this week
              </div>
              <div className="body-xs" style={{ marginTop: "2px" }}>
                {plan.weekMeta.name} · {plan.weekMeta.rirText}
              </div>
            </div>
            <div className="row" style={{ gap: "6px" }}>
              {Array.from({ length: target }).map(function (_, i) {
                var filled = i < weekInfo.totalCount;
                return (
                  <div
                    key={i}
                    style={{
                      width: "26px", height: "8px", borderRadius: "99px",
                      background: filled ? "var(--accent)" : "var(--surface-3)"
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Adaptive Weekly Target Suggestion (when earned) */}
        {adaptiveHint && (
          <div className="card" style={{ padding: "14px 16px", borderColor: "var(--accent-border)" }}>
            <div style={{ fontSize: "15px", fontWeight: 600 }}>{adaptiveHint.title}</div>
            <div className="body-sm" style={{ marginTop: "4px" }}>{adaptiveHint.message}</div>
            <div className="row gap-8" style={{ marginTop: "12px" }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: "40px", fontSize: "14px", borderColor: "var(--accent-border)", color: "var(--accent)" }}
                onClick={function () { props.onUpdateTarget(adaptiveHint.suggestedTarget); }}
              >
                Set goal to {adaptiveHint.suggestedTarget} days/wk
              </button>
            </div>
          </div>
        )}

        {/* Primary Coach Briefing Card */}
        <div className="card-accent stack-md" data-testid="today-briefing">
          <div className="row-between">
            <span className="badge badge-accent">
              {plan.isReEntry ? "Re-Entry Session" : plan.weekMeta.isDeload ? "Recovery Week" : "Up Next"}
            </span>
            <span className="body-xs row tabular" style={{ gap: "5px" }}>
              <Icons.Clock size={14} /> ~{plan.estMin} min
            </span>
          </div>

          <div>
            <h2 className="h2" data-testid="today-session-title">{plan.dayDef.title}</h2>
            <p className="body-sm" style={{ margin: "6px 0 0" }} data-testid="today-coach-note">
              {plan.briefingNote}
            </p>
          </div>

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

          {/* Quick Readiness / Time Check */}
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

          {/* Bold Primary CTA */}
          <button
            type="button"
            className="btn-primary"
            data-testid="start-workout-btn"
            onClick={function () { props.onStartWorkout(plan); }}
          >
            <Icons.Play size={17} /> {doneToday ? "Start Another Session" : "Start Workout"}
          </button>

          {/* Clean Exercise Preview List */}
          <div className="stack-sm" style={{ gap: "8px", paddingTop: "2px" }}>
            {plan.exercises.map(function (item, idx) {
              var ex = item.exercise;
              var targetStr = ex.timedMinutes
                ? (ex.repRange[0] + "–" + ex.repRange[1] + " min")
                : (item.sets + " × " + item.repRange[0] + "–" + item.repRange[1] + (ex.timed ? "s" : "") + (!ex.isBodyweight ? (" · " + item.targetWeight + " lb") : ""));
              return (
                <div
                  key={ex.id + "_" + idx}
                  className="row-between"
                  style={{
                    padding: "10px 12px", borderRadius: "12px",
                    background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)"
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "15px", fontWeight: 600, color: "var(--text)" }}>{ex.name}</div>
                    <div className="body-xs">
                      {item.patternLabel}
                      {item.painSwappedFrom ? " · Joint-friendly swap" : ""}
                    </div>
                  </div>
                  <div className="body-xs tabular" style={{ fontWeight: 600, color: "var(--text-2)", flexShrink: 0 }}>
                    {targetStr}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiet Secondary Actions */}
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
                        background: active ? "var(--accent-soft)" : "var(--surface-2)"
                      }}
                      onClick={function () { props.onOverrideDay(k); setSwitchOpen(false); }}
                    >
                      <div className="row-between">
                        <span style={{ fontSize: "16px", fontWeight: 600 }}>{d.title}</span>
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
