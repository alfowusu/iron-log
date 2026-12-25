// Personal Trainer — Progress Tab (SVG Strength Trend, Weekly Consistency, Cardio, Body Metrics & PRs)
(function (root) {
  var PT = root.PT = root.PT || {};

  function PatternChart(props) {
    var points = props.points || [];
    if (points.length < 2) {
      return (
        <div className="body-sm" style={{ padding: "18px 0", textAlign: "center", color: "var(--text-3)" }}>
          Log 2+ sessions in this pattern to see your trend curve.
        </div>
      );
    }
    var vals = points.map(function (p) { return p.value; });
    var minV = Math.min.apply(null, vals);
    var maxV = Math.max.apply(null, vals);
    var span = Math.max(5, maxV - minV);
    var padMin = Math.max(0, minV - span * 0.15);
    var padMax = maxV + span * 0.15;

    var W = 320, H = 130, PL = 36, PR = 12, PTp = 14, PB = 24;
    var plotW = W - PL - PR;
    var plotH = H - PTp - PB;

    var coords = points.map(function (p, i) {
      var x = PL + (i / (points.length - 1)) * plotW;
      var y = PTp + (1 - (p.value - padMin) / (padMax - padMin)) * plotH;
      return { x: x, y: y, label: p.date.slice(5), val: p.value };
    });

    var poly = coords.map(function (c) { return c.x.toFixed(1) + "," + c.y.toFixed(1); }).join(" ");

    return (
      <svg viewBox={"0 0 " + W + " " + H} width="100%" style={{ display: "block" }}>
        {[0, 0.5, 1].map(function (t, i) {
          var y = PTp + t * plotH;
          var labelVal = Math.round(padMax - t * (padMax - padMin));
          return (
            <g key={i}>
              <line x1={PL} y1={y} x2={W - PR} y2={y} stroke="#272730" strokeWidth="1" />
              <text x={PL - 6} y={y + 4} textAnchor="end" fill="#71717A" fontSize="11">{labelVal}</text>
            </g>
          );
        })}
        <polyline fill="none" stroke="#F97316" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" points={poly} />
        {coords.map(function (c, i) {
          return (
            <g key={i}>
              <circle cx={c.x} cy={c.y} r="4" fill="#F97316" stroke="#141418" strokeWidth="2" />
              {(i === 0 || i === coords.length - 1) && (
                <text x={c.x} y={H - 5} textAnchor={i === 0 ? "start" : "end"} fill="#71717A" fontSize="11">{c.label}</text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  function WeeklyBars(props) {
    var state = props.state;
    var target = (state.profile && state.profile.weeklyTarget) || 3;
    var today = PT.localISO();
    var curWs = PT.weekStartISO(today);
    var curStart = new Date(curWs + "T12:00:00");

    var byWeek = {};
    (state.workouts || []).forEach(function (w) {
      var ws = PT.weekStartISO(w.date);
      byWeek[ws] = (byWeek[ws] || 0) + 1;
    });

    var weeks = [];
    for (var i = 5; i >= 0; i--) {
      var d = new Date(curStart.getTime());
      d.setDate(d.getDate() - 7 * i);
      var ws = PT.localISO(d);
      weeks.push({ label: ws.slice(5), count: byWeek[ws] || 0, current: i === 0 });
    }
    var maxC = Math.max(target + 1, 4, Math.max.apply(null, weeks.map(function (w) { return w.count; })));

    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "8px", alignItems: "end", height: "110px", paddingTop: "12px" }}>
        {weeks.map(function (w, i) {
          var hPct = Math.max(8, Math.round((w.count / maxC) * 76));
          var met = w.count >= target;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
              <span className="tabular body-xs" style={{ color: met ? "var(--accent)" : "var(--text-3)", fontWeight: 600 }}>{w.count}</span>
              <div style={{
                width: "100%", height: hPct + "px", borderRadius: "6px",
                background: met ? "var(--accent)" : w.count > 0 ? "var(--surface-3)" : "var(--surface-2)",
                border: w.current ? "1px solid var(--accent-border)" : "1px solid var(--border)"
              }} />
              <span className="tabular" style={{ fontSize: "11px", color: w.current ? "var(--text)" : "var(--text-3)" }}>{w.label}</span>
            </div>
          );
        })}
      </div>
    );
  }

  function ProgressTab(props) {
    var state = props.state;
    var patKeys = ["squat", "hinge", "horizontal_push", "horizontal_pull", "vertical_pull", "lunge"];
    var selPatState = React.useState("squat");
    var selPat = selPatState[0], setSelPat = selPatState[1];

    var bwState = React.useState("");
    var bwInput = bwState[0], setBwInput = bwState[1];
    var waistState = React.useState("");
    var waistInput = waistState[0], setWaistInput = waistState[1];

    var weekInfo = PT.getSessionsThisWeek(state);
    var streak = PT.getWeeklyStreak(state);

    var patProg = (state.patternProgress && state.patternProgress[selPat]) || {};
    var chartPoints = (patProg.history || []).map(function (h) {
      return { date: h.date, value: h.weight > 0 ? h.weight : h.reps };
    });

    function saveBodyMetric() {
      var w = parseFloat(bwInput);
      var wa = parseFloat(waistInput);
      if (!w && !wa) return;
      props.onLogBodyMetric({
        date: PT.localISO(),
        weight: w || undefined,
        waist: wa || undefined
      });
      setBwInput("");
      setWaistInput("");
    }

    var recentWorkouts = (state.workouts || []).slice().reverse().slice(0, 6);
    var recentBody = (state.bodyMetrics || []).slice().reverse().slice(0, 4);

    return (
      <div className="screen-scroll stack-lg">
        <div>
          <div className="eyebrow">Strength &amp; Consistency</div>
          <h1 className="h1" style={{ marginTop: "2px" }}>Progress</h1>
        </div>

        {/* 3-Metric Summary */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
          <div className="card" style={{ padding: "14px 12px" }}>
            <div className="tabular" style={{ fontSize: "24px", fontWeight: 700, color: "var(--accent)" }}>
              {(state.workouts || []).length}
            </div>
            <div className="body-xs" style={{ marginTop: "2px" }}>Total Sessions</div>
          </div>
          <div className="card" style={{ padding: "14px 12px" }}>
            <div className="tabular" style={{ fontSize: "24px", fontWeight: 700 }}>
              {streak}
            </div>
            <div className="body-xs" style={{ marginTop: "2px" }}>Week Streak</div>
          </div>
          <div className="card" style={{ padding: "14px 12px" }}>
            <div className="tabular" style={{ fontSize: "24px", fontWeight: 700 }}>
              {weekInfo.cardioMinutes}m
            </div>
            <div className="body-xs" style={{ marginTop: "2px" }}>Cardio / Wk</div>
          </div>
        </div>

        {/* Movement Pattern Trend */}
        <div className="card stack-md">
          <div className="row-between">
            <h2 className="h3">Strength by Pattern</h2>
            <span className="badge tabular">
              {patProg.gymWeight ? (patProg.gymWeight + " lb") : patProg.homeReps ? (patProg.homeReps + " reps") : "Unlogged"}
            </span>
          </div>
          <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "2px" }}>
            {patKeys.map(function (k) {
              var on = selPat === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={function () { setSelPat(k); }}
                  style={{
                    minHeight: "36px", padding: "6px 12px", borderRadius: "99px", whiteSpace: "nowrap",
                    fontSize: "13px", fontWeight: 600,
                    background: on ? "var(--accent-soft)" : "var(--surface-2)",
                    border: "1px solid " + (on ? "var(--accent-border)" : "var(--border)"),
                    color: on ? "var(--accent)" : "var(--text-2)"
                  }}
                >
                  {PT.PATTERNS[k].short}
                </button>
              );
            })}
          </div>
          <PatternChart points={chartPoints} />
        </div>

        {/* Weekly Consistency Chart */}
        <div className="card stack-sm">
          <div className="row-between">
            <h2 className="h3">Weekly Consistency</h2>
            <span className="body-xs">Goal: {(state.profile && state.profile.weeklyTarget) || 3} / wk</span>
          </div>
          <WeeklyBars state={state} />
        </div>

        {/* Body Weight & Waist Tracker */}
        <div className="card stack-md">
          <h2 className="h3">Body Weight &amp; Waist</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "8px" }}>
            <input
              type="number"
              className="field tabular"
              placeholder="Weight (lb)"
              value={bwInput}
              onChange={function (e) { setBwInput(e.target.value); }}
            />
            <input
              type="number"
              className="field tabular"
              placeholder="Waist (in)"
              value={waistInput}
              onChange={function (e) { setWaistInput(e.target.value); }}
            />
            <button
              type="button"
              className="btn-primary"
              style={{ width: "auto", minHeight: "46px", padding: "0 16px" }}
              onClick={saveBodyMetric}
            >
              Log
            </button>
          </div>
          {recentBody.length > 0 && (
            <div className="stack-sm" style={{ gap: "6px" }}>
              {recentBody.map(function (b, i) {
                return (
                  <div key={i} className="row-between body-sm tabular" style={{ padding: "6px 0", borderTop: "1px solid var(--border)" }}>
                    <span>{b.date}</span>
                    <span>
                      {b.weight ? (b.weight + " lb") : ""}
                      {b.weight && b.waist ? " · " : ""}
                      {b.waist ? (b.waist + " in waist") : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Personal Records */}
        {(state.prs || []).length > 0 && (
          <div className="card stack-sm">
            <h2 className="h3">Personal Records</h2>
            {state.prs.slice(0, 5).map(function (pr, i) {
              return (
                <div key={i} className="row-between" style={{ padding: "8px 0", borderTop: i > 0 ? "1px solid var(--border)" : "none" }}>
                  <div>
                    <div style={{ fontSize: "15px", fontWeight: 600 }}>{pr.exerciseName}</div>
                    <div className="body-xs">{pr.date}</div>
                  </div>
                  <span className="badge badge-accent tabular">{pr.weight} lb{pr.reps ? (" × " + pr.reps) : ""}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Recent History */}
        <div className="card stack-sm">
          <h2 className="h3">Recent Sessions</h2>
          {recentWorkouts.length === 0 ? (
            <div className="body-sm">Your completed sessions will appear here.</div>
          ) : (
            recentWorkouts.map(function (w) {
              return (
                <div key={w.id} style={{ padding: "10px 0", borderTop: "1px solid var(--border)" }}>
                  <div className="row-between">
                    <span style={{ fontSize: "15px", fontWeight: 600 }}>Day {w.dayKey} · {w.location === "gym" ? "Gym" : "Home"}</span>
                    <span className="body-xs tabular">{w.date} · {w.durationMin}m</span>
                  </div>
                  <div className="body-xs" style={{ marginTop: "3px" }}>
                    {(w.exercises || []).map(function (e) { return e.name; }).join(" · ")}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  PT.ProgressTab = ProgressTab;
})(typeof window !== "undefined" ? window : globalThis);
