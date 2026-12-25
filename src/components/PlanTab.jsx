// Personal Trainer — Plan Tab (Vibrant 6-Week Journey + Color-Coded Day A/B/C/D Cards)
(function (root) {
  var PT = root.PT = root.PT || {};

  var DAY_STRIPE = {
    A: "var(--accent-grad)",
    B: "var(--cobalt-grad)",
    C: "var(--indigo-grad)",
    D: "var(--green-grad)"
  };

  function PlanTab(props) {
    var Icons = PT.Icons;
    var state = props.state;
    var block = state.block || { number: 1, week: 1, sessionsInWeek: 0, nextDayKey: "A" };
    var target = Math.min(3, (state.profile && state.profile.weeklyTarget) || 3);

    var locState = React.useState(props.location || "gym");
    var previewLoc = locState[0], setPreviewLoc = locState[1];

    var currentWeekMeta = PT.MESOCYCLE_WEEKS[Math.max(0, Math.min(5, block.week - 1))];

    return (
      <div className="screen-scroll stack-lg">
        <div className="row-between">
          <div>
            <div className="eyebrow">Block {block.number} · Session-Driven</div>
            <h1 className="h1" style={{ marginTop: "2px" }}>6-Week Plan</h1>
          </div>
          <span className="badge badge-cobalt tabular">Week {block.week} / 6</span>
        </div>

        {/* Vibrant 6-Week Journey Card */}
        <div className="card-elevated stack-md">
          <div className="row-between">
            <div>
              <div className="h3">{currentWeekMeta.name}</div>
              <div className="body-xs" style={{ marginTop: "2px", color: "var(--cobalt)", fontWeight: 600 }}>{currentWeekMeta.rirText}</div>
            </div>
            <span className="badge badge-accent tabular">{block.sessionsInWeek || 0} / {target} done</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "6px" }}>
            {PT.MESOCYCLE_WEEKS.map(function (w) {
              var isPast = w.week < block.week;
              var isCur = w.week === block.week;
              return (
                <div
                  key={w.week}
                  style={{
                    padding: "10px 4px", borderRadius: "12px", textAlign: "center",
                    background: isCur ? "var(--accent-grad)" : isPast ? "var(--green-soft)" : w.isDeload ? "var(--cobalt-soft)" : "var(--surface-2)",
                    border: "1px solid " + (isCur ? "transparent" : isPast ? "var(--green-border)" : w.isDeload ? "var(--cobalt-border)" : "var(--border)"),
                    boxShadow: isCur ? "0 4px 12px rgba(255, 90, 31, 0.25)" : "none"
                  }}
                >
                  <div className="tabular" style={{
                    fontSize: "13px", fontWeight: 800,
                    color: isCur ? "#FFFFFF" : isPast ? "var(--green)" : w.isDeload ? "var(--cobalt)" : "var(--text-2)"
                  }}>
                    W{w.week}
                  </div>
                  <div style={{
                    fontSize: "11px", fontWeight: 600, marginTop: "2px",
                    color: isCur ? "rgba(255,255,255,0.9)" : "var(--text-3)"
                  }}>
                    {w.isDeload ? "Deload" : ("RIR " + w.rir)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="body-xs">
            Weeks advance only when you complete your core sessions—missing a busy week never skips Day C or rushes your effort targets.
          </div>
        </div>

        {/* Unified Gym / Home Parity Switch */}
        <div className="stack-sm">
          <div className="row-between">
            <span className="eyebrow">Weekly Sessions</span>
            <span className="badge badge-green">Shared progression</span>
          </div>
          <div className="segmented" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <button
              type="button"
              className={"seg-btn" + (previewLoc === "gym" ? " active-accent" : "")}
              onClick={function () { setPreviewLoc("gym"); }}
            >
              <Icons.Dumbbell size={16} /> Gym Plan
            </button>
            <button
              type="button"
              className={"seg-btn" + (previewLoc === "home" ? " active-accent" : "")}
              onClick={function () { setPreviewLoc("home"); }}
            >
              <Icons.Home size={16} /> Home Plan
            </button>
          </div>
        </div>

        {/* Color-Coded Day A / B / C / D Cards */}
        <div className="stack-md">
          {["A", "B", "C", "D"].map(function (k) {
            var dayPlan = PT.buildSessionPlan(state, { dayKey: k, location: previewLoc, readiness: "normal" });
            var isUpNext = block.nextDayKey === k;
            return (
              <div
                key={k}
                className="card"
                style={{ padding: 0, overflow: "hidden", boxShadow: isUpNext ? "var(--shadow-md)" : "var(--shadow-sm)" }}
              >
                <div style={{ height: "5px", background: DAY_STRIPE[k] }} />
                <div className="stack-sm" style={{ padding: "16px 18px 18px" }}>
                  <div className="row-between">
                    <div>
                      <span className="h3">{dayPlan.dayDef.title}</span>
                      <div className="body-xs" style={{ marginTop: "2px" }}>{dayPlan.dayDef.subtitle}</div>
                    </div>
                    {isUpNext ? (
                      <span className="badge badge-accent">Up Next</span>
                    ) : k === "D" ? (
                      <span className="badge badge-green">Optional</span>
                    ) : null}
                  </div>

                  <div className="stack-sm" style={{ gap: "7px", marginTop: "4px" }}>
                    {dayPlan.exercises.map(function (item, idx) {
                      var ex = item.exercise;
                      return (
                        <div key={idx} className="row-between" style={{ fontSize: "14px", color: "var(--text-2)", gap: "8px" }}>
                          <span style={{ fontWeight: 500, color: "var(--text)", flex: 1, minWidth: 0 }}>{ex.name}</span>
                          <span className="tabular body-xs" style={{ fontWeight: 700, color: "var(--text-2)", flexShrink: 0 }}>
                            {ex.timedMinutes
                              ? (ex.repRange[0] + "–" + ex.repRange[1] + " min")
                              : (item.sets + " × " + item.repRange[0] + "–" + item.repRange[1] + (!ex.isBodyweight ? (" · " + item.targetWeight + " lb") : ""))}
                          </span>
                          {props.onInspectExercise && (
                            <button
                              type="button"
                              className="ex-info-btn ex-info-btn-sm"
                              data-testid={"plan-ex-info-" + k + "-" + idx}
                              aria-label={"Details for " + ex.name}
                              onClick={function () { props.onInspectExercise(ex.id, "summary"); }}
                            >
                              i
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className={isUpNext ? "btn-primary" : "btn-secondary"}
                    style={{ minHeight: "46px", marginTop: "8px", fontSize: "14px" }}
                    onClick={function () { props.onStartDay(k, previewLoc); }}
                  >
                    <Icons.Play size={15} /> Start {dayPlan.dayDef.shortTitle} ({previewLoc === "gym" ? "Gym" : "Home"})
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Routines 2-Column Grid */}
        <div className="stack-sm" data-testid="quick-routines-section">
          <div className="row-between">
            <div>
              <div className="eyebrow">On-Demand Sessions</div>
              <h2 className="h2" style={{ marginTop: "2px", fontSize: "19px" }}>Quick Routines</h2>
            </div>
            <button
              type="button"
              className="pill active"
              data-testid="browse-library-btn"
              style={{ minHeight: "34px", padding: "5px 12px", fontSize: "12.5px" }}
              onClick={function () { if (props.onOpenLibrary) props.onOpenLibrary(); }}
            >
              Exercise Library
            </button>
          </div>
          <div className="body-xs">Launch a focused routine anytime without changing your 6-week block order.</div>
          <div className="quick-routines-grid" data-testid="quick-routines-grid">
            {(PT.QUICK_ROUTINES || []).map(function (r) {
              return (
                <button
                  key={r.id}
                  type="button"
                  className={"quick-routine-card qr-" + r.color}
                  data-testid={"quick-routine-" + r.id}
                  onClick={function () { if (props.onStartQuickRoutine) props.onStartQuickRoutine(r.id); }}
                >
                  <div className="row-between">
                    <span className="qr-time tabular">{r.estMin}m</span>
                    <Icons.Play size={14} />
                  </div>
                  <div style={{ marginTop: "10px", textAlign: "left" }}>
                    <div style={{ fontSize: "15px", fontWeight: 800, color: "var(--text)" }}>{r.title}</div>
                    <div className="body-xs" style={{ marginTop: "2px" }}>{r.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Block Management */}
        <div className="card row-between">
          <div>
            <div style={{ fontSize: "15px", fontWeight: 700 }}>Start a Fresh 6-Week Block</div>
            <div className="body-xs">Keeps all your weights, history, and PRs.</div>
          </div>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: "auto", padding: "10px 14px", minHeight: "42px", fontSize: "13px" }}
            onClick={props.onStartNewBlock}
          >
            New Block
          </button>
        </div>
      </div>
    );
  }

  PT.PlanTab = PlanTab;
})(typeof window !== "undefined" ? window : globalThis);
