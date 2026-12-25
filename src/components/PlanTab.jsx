// Personal Trainer — Plan Tab (6-Week Mesocycle Timeline + Unified Gym/Home Day Previews)
(function (root) {
  var PT = root.PT = root.PT || {};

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
          <span className="badge badge-accent tabular">Week {block.week} / 6</span>
        </div>

        {/* 6-Week Mesocycle Timeline */}
        <div className="card stack-md">
          <div className="row-between">
            <div>
              <div className="h3">{currentWeekMeta.name}</div>
              <div className="body-xs" style={{ marginTop: "2px" }}>{currentWeekMeta.rirText}</div>
            </div>
            <span className="badge tabular">{block.sessionsInWeek || 0} / {target} done</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "6px" }}>
            {PT.MESOCYCLE_WEEKS.map(function (w) {
              var isPast = w.week < block.week;
              var isCur = w.week === block.week;
              return (
                <div
                  key={w.week}
                  style={{
                    padding: "10px 4px", borderRadius: "10px", textAlign: "center",
                    background: isCur ? "var(--accent-soft)" : isPast ? "var(--green-soft)" : "var(--surface-2)",
                    border: "1px solid " + (isCur ? "var(--accent-border)" : isPast ? "rgba(34,197,94,0.35)" : "var(--border)")
                  }}
                >
                  <div className="tabular" style={{
                    fontSize: "13px", fontWeight: 700,
                    color: isCur ? "var(--accent)" : isPast ? "var(--green)" : "var(--text-3)"
                  }}>
                    W{w.week}
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--text-3)", marginTop: "2px" }}>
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
            <span className="body-xs">Shared progression</span>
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

        {/* Day A / B / C / D Cards */}
        <div className="stack-md">
          {["A", "B", "C", "D"].map(function (k) {
            var dayPlan = PT.buildSessionPlan(state, { dayKey: k, location: previewLoc, readiness: "normal" });
            var isUpNext = block.nextDayKey === k;
            return (
              <div
                key={k}
                className={isUpNext ? "card-accent stack-sm" : "card stack-sm"}
              >
                <div className="row-between">
                  <div>
                    <div className="row gap-8">
                      <span className="h3">{dayPlan.dayDef.title}</span>
                    </div>
                    <div className="body-xs" style={{ marginTop: "2px" }}>{dayPlan.dayDef.subtitle}</div>
                  </div>
                  {isUpNext ? (
                    <span className="badge badge-accent">Up Next</span>
                  ) : k === "D" ? (
                    <span className="badge">Optional</span>
                  ) : null}
                </div>

                <div className="stack-sm" style={{ gap: "6px", marginTop: "4px" }}>
                  {dayPlan.exercises.map(function (item, idx) {
                    var ex = item.exercise;
                    return (
                      <div key={idx} className="row-between" style={{ fontSize: "14px", color: "var(--text-2)" }}>
                        <span>{ex.name}</span>
                        <span className="tabular body-xs">
                          {ex.timedMinutes
                            ? (ex.repRange[0] + "–" + ex.repRange[1] + " min")
                            : (item.sets + " × " + item.repRange[0] + "–" + item.repRange[1] + (!ex.isBodyweight ? (" · " + item.targetWeight + " lb") : ""))}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className={isUpNext ? "btn-primary" : "btn-secondary"}
                  style={{ minHeight: "44px", marginTop: "6px", fontSize: "14px" }}
                  onClick={function () { props.onStartDay(k, previewLoc); }}
                >
                  <Icons.Play size={15} /> Start {dayPlan.dayDef.shortTitle} ({previewLoc === "gym" ? "Gym" : "Home"})
                </button>
              </div>
            );
          })}
        </div>

        {/* Block Management */}
        <div className="card row-between">
          <div>
            <div style={{ fontSize: "15px", fontWeight: 600 }}>Start a Fresh 6-Week Block</div>
            <div className="body-xs">Keeps all your weights, history, and PRs.</div>
          </div>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: "auto", padding: "10px 14px", minHeight: "40px", fontSize: "13px" }}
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
