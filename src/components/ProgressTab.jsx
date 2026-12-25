// Personal Trainer — Progress Tab (Luminous Stat Tiles, Area-Filled Gradient SVG Charts & Momentum Bars)
(function (root) {
  var PT = root.PT = root.PT || {};

  function PatternChart(props) {
    var points = props.points || [];
    if (points.length < 2) {
      return (
        <div style={{
          padding: "22px 14px", textAlign: "center", borderRadius: "14px",
          background: "var(--surface-2)", color: "var(--text-2)", fontSize: "14px"
        }}>
          Log 2+ sessions in this pattern to unlock your progression curve.
        </div>
      );
    }
    var vals = points.map(function (p) { return p.value; });
    var minV = Math.min.apply(null, vals);
    var maxV = Math.max.apply(null, vals);
    var span = Math.max(5, maxV - minV);
    var padMin = Math.max(0, minV - span * 0.18);
    var padMax = maxV + span * 0.18;

    var W = 320, H = 148, PL = 36, PR = 14, PTp = 14, PB = 24;
    var plotW = W - PL - PR;
    var plotH = H - PTp - PB;

    var coords = points.map(function (p, i) {
      var x = PL + (i / (points.length - 1)) * plotW;
      var y = PTp + (1 - (p.value - padMin) / (padMax - padMin)) * plotH;
      return { x: x, y: y, label: p.date.slice(5), val: p.value };
    });

    var linePath = coords.map(function (c, i) { return (i === 0 ? "M" : "L") + c.x.toFixed(1) + "," + c.y.toFixed(1); }).join(" ");
    var areaPath = linePath + " L" + coords[coords.length - 1].x.toFixed(1) + "," + (PTp + plotH) + " L" + coords[0].x.toFixed(1) + "," + (PTp + plotH) + " Z";

    return (
      <svg viewBox={"0 0 " + W + " " + H} width="100%" style={{ display: "block" }}>
        <defs>
          <linearGradient id="ptAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF5A1F" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FF5A1F" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map(function (t, i) {
          var y = PTp + t * plotH;
          var labelVal = Math.round(padMax - t * (padMax - padMin));
          return (
            <g key={i}>
              <line x1={PL} y1={y} x2={W - PR} y2={y} stroke="var(--border)" strokeWidth="1" />
              <text x={PL - 6} y={y + 4} textAnchor="end" fill="var(--text-3)" fontSize="11" fontWeight="600">{labelVal}</text>
            </g>
          );
        })}
        <path d={areaPath} fill="url(#ptAreaGrad)" />
        <path d={linePath} fill="none" stroke="#FF5A1F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map(function (c, i) {
          return (
            <g key={i}>
              <circle cx={c.x} cy={c.y} r="4.5" fill="#FF5A1F" stroke="var(--surface)" strokeWidth="2.2" />
              {(i === 0 || i === coords.length - 1) && (
                <text x={c.x} y={H - 5} textAnchor={i === 0 ? "start" : "end"} fill="var(--text-3)" fontSize="11" fontWeight="600">{c.label}</text>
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
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "10px", alignItems: "end", height: "120px", paddingTop: "12px" }}>
        {weeks.map(function (w, i) {
          var hPct = Math.max(10, Math.round((w.count / maxC) * 78));
          var met = w.count >= target;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
              <span className="tabular body-xs" style={{ color: met ? "var(--green)" : w.count > 0 ? "var(--accent)" : "var(--text-3)", fontWeight: 700 }}>{w.count}</span>
              <div style={{
                width: "100%", height: hPct + "px", borderRadius: "8px",
                background: met ? "var(--green-grad)" : w.count > 0 ? "var(--accent-grad)" : "var(--surface-2)",
                border: w.current && w.count === 0 ? "1.5px dashed var(--accent-border)" : "none"
              }} />
              <span className="tabular" style={{ fontSize: "11px", fontWeight: w.current ? 700 : 500, color: w.current ? "var(--text)" : "var(--text-3)" }}>{w.label}</span>
            </div>
          );
        })}
      </div>
    );
  }

  function ProgressTab(props) {
    var confirmDelState = React.useState(null);
    var confirmDeleteId = confirmDelState[0], setConfirmDeleteId = confirmDelState[1];
    var Icons = PT.Icons;
    var state = props.state;
    var patKeys = ["squat", "hinge", "horizontal_push", "horizontal_pull", "vertical_pull", "lunge"];
    var selPatState = React.useState("squat");
    var selPat = selPatState[0], setSelPat = selPatState[1];

    var hmTfState = React.useState("30d");
    var hmTf = hmTfState[0], setHmTf = hmTfState[1];
    var selMuscleState = React.useState(null);
    var selMuscle = selMuscleState[0], setSelMuscle = selMuscleState[1];
    var heatmapData = PT.computeMuscleHeatmap(state, hmTf);
    var radarData = PT.computeMuscleRadar(state, hmTf);
    var last7Days = PT.getLast7DaysActivity(state);
    var selMuscleInfo = selMuscle && heatmapData.muscles[selMuscle] ? heatmapData.muscles[selMuscle] : null;
    var workedList = Object.keys(heatmapData.muscles).map(function (k) { return heatmapData.muscles[k]; })
      .filter(function (m) { return m.effectiveSets > 0; })
      .sort(function (a, b) { return b.effectiveSets - a.effectiveSets; })
      .slice(0, 6);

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

        {/* Luminous 3-Stat Hero Tiles */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
          <div className="card" style={{ padding: "14px 12px" }}>
            <div className="icon-tile" style={{ background: "var(--accent-soft)", color: "var(--accent)", marginBottom: "8px" }}>
              <Icons.Dumbbell size={17} />
            </div>
            <div className="tabular" style={{ fontSize: "24px", fontWeight: 800 }}>
              {(state.workouts || []).length}
            </div>
            <div className="body-xs" style={{ marginTop: "1px" }}>Sessions</div>
          </div>
          <div className="card" style={{ padding: "14px 12px" }}>
            <div className="icon-tile" style={{ background: "var(--green-soft)", color: "var(--green)", marginBottom: "8px" }}>
              <Icons.Flame size={17} />
            </div>
            <div className="tabular" style={{ fontSize: "24px", fontWeight: 800 }}>
              {streak}
            </div>
            <div className="body-xs" style={{ marginTop: "1px" }}>Wk Streak</div>
          </div>
          <div className="card" style={{ padding: "14px 12px" }}>
            <div className="icon-tile" style={{ background: "var(--cobalt-soft)", color: "var(--cobalt)", marginBottom: "8px" }}>
              <Icons.Heart size={17} />
            </div>
            <div className="tabular" style={{ fontSize: "24px", fontWeight: 800 }}>
              {weekInfo.cardioMinutes}m
            </div>
            <div className="body-xs" style={{ marginTop: "1px" }}>Cardio / Wk</div>
          </div>
        </div>


        {/* Hevy-Style 7-Day Activity Strip */}
        <div className="card stack-sm" data-testid="seven-day-strip" style={{ padding: "14px 14px" }}>
          <div className="row-between">
            <span className="eyebrow" style={{ color: "var(--text-2)" }}>Last 7 Days Activity</span>
            <span className="body-xs tabular">
              {last7Days.filter(function (d) { return d.trained; }).length} strength · {last7Days.filter(function (d) { return d.cardio; }).length} cardio
            </span>
          </div>
          <div className="seven-day-grid">
            {last7Days.map(function (d) {
              return (
                <div key={d.iso} className={"day-pill" + (d.isToday ? " today" : "") + (d.trained ? " trained" : "")}>
                  <span className="day-dow">{d.dow}</span>
                  <span className="day-num tabular">{d.dayNum}</span>
                  <span className="day-dot" style={{ background: d.trained ? "#FF5A1F" : d.cardio ? "#10B981" : "transparent" }} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Unified 5-Timeframe Anatomy Heatmap, Balance & Muscle Distribution Card */}
        <div className="card-elevated stack-md" data-testid="muscle-heatmap-card">
          <div className="row-between">
            <div>
              <div className="eyebrow" style={{ color: "var(--accent)" }}>Anatomy &amp; Balance</div>
              <h2 className="h3" style={{ marginTop: "2px" }}>Muscle Heatmap</h2>
            </div>
            <span className={"badge " + (heatmapData.balanceTone === "green" ? "badge-green" : heatmapData.balanceTone === "amber" ? "badge-amber" : "badge-cobalt")} data-testid="balance-status-badge">
              {heatmapData.balanceStatus}
            </span>
          </div>

          {/* Unified 5-Timeframe Selector (syncs Heatmap, Radar Chart & Balance Insight) */}
          <div className="segmented" style={{ gridTemplateColumns: "repeat(5, 1fr)", gap: "3px" }}>
            {[
              { id: "2d",    label: "2 Days" },
              { id: "last3", label: "Last 3" },
              { id: "7d",    label: "7 Days" },
              { id: "30d",   label: "30 Days" },
              { id: "1y",    label: "1 Year" }
            ].map(function (tf) {
              return (
                <button
                  key={tf.id}
                  type="button"
                  data-testid={"heatmap-tf-" + tf.id}
                  className={"seg-btn" + (hmTf === tf.id ? " active" : "")}
                  style={{ fontSize: "11.5px", minHeight: "38px", padding: "0 2px" }}
                  onClick={function () { setHmTf(tf.id); setSelMuscle(null); }}
                >
                  {tf.label}
                </button>
              );
            })}
          </div>

          <PT.AnatomyMap
            mode="heatmap"
            heatmap={heatmapData.muscles}
            selectedMuscle={selMuscle}
            onSelectMuscle={setSelMuscle}
          />

          {/* Selected Muscle Detail Strip (tappable from SVG or pills) */}
          {selMuscleInfo ? (
            <div className="card stack-sm" data-testid="muscle-detail-strip" style={{ padding: "12px 14px", background: "var(--surface-2)", boxShadow: "none", gap: "6px" }}>
              <div className="row-between">
                <span style={{ fontSize: "15px", fontWeight: 700 }}>{selMuscleInfo.label}</span>
                <span className="badge badge-accent tabular">{selMuscleInfo.effectiveSets} effective sets</span>
              </div>
              {selMuscleInfo.exerciseList && selMuscleInfo.exerciseList.length > 0 ? (
                <div className="body-xs">
                  Worked by: {selMuscleInfo.exerciseList.slice(0, 4).map(function (e) { return e.name + " (" + e.sets + ")"; }).join(" · ")}
                </div>
              ) : (
                <div className="body-xs">No working sets logged in this timeframe yet.</div>
              )}
            </div>
          ) : (
            <div className="body-xs" style={{ textAlign: "center" }}>
              Tap any muscle on the body map to inspect sets &amp; exercises.
            </div>
          )}

          {/* Quick-Tap Top Worked & Underworked Pills */}
          {(heatmapData.topMuscles.length > 0 || heatmapData.underworkedMuscles.length > 0) && (
            <div className="stack-sm" style={{ gap: "8px" }}>
              {heatmapData.topMuscles.length > 0 && (
                <div className="row" style={{ gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                  <span className="body-xs" style={{ fontWeight: 700, color: "var(--text)" }}>Most worked:</span>
                  {heatmapData.topMuscles.map(function (m) {
                    return (
                      <button key={m.id} type="button" className="muscle-pill muscle-pill-primary" onClick={function () { setSelMuscle(m.id); }}>
                        {m.label} · {m.effectiveSets}
                      </button>
                    );
                  })}
                </div>
              )}
              {heatmapData.underworkedMuscles.length > 0 && (
                <div className="row" style={{ gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                  <span className="body-xs" style={{ fontWeight: 700, color: "var(--text-2)" }}>Needs focus:</span>
                  {heatmapData.underworkedMuscles.map(function (m) {
                    return (
                      <button key={m.id} type="button" className="muscle-pill muscle-pill-idle" onClick={function () { setSelMuscle(m.id); }}>
                        {m.label} · {m.effectiveSets}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Smart Muscle Balance Coach Insight (Even vs Skewed) */}
          <div className="coach-note" data-testid="muscle-balance-insight">
            <strong>{heatmapData.balanceStatus}</strong> ({heatmapData.sessionCount} {heatmapData.sessionCount === 1 ? "session" : "sessions"}): {heatmapData.balanceInsight}
          </div>

          <div className="divider" />

          {/* 6-Axis Muscle Distribution Radar Chart (Synced to Same Timeframe) */}
          <div className="stack-sm" style={{ gap: "8px" }}>
            <div className="row-between">
              <h3 className="h3" style={{ fontSize: "16px" }}>Muscle Distribution</h3>
              <span className="body-xs">Current vs. prior window</span>
            </div>
            <PT.MuscleRadarChart radar={radarData} />
          </div>

          {/* Set Count per Muscle Group Breakdown */}
          {workedList.length > 0 && (
            <div className="stack-sm" data-testid="muscle-set-counts" style={{ gap: "7px", paddingTop: "4px" }}>
              <div className="eyebrow" style={{ color: "var(--text-2)" }}>Effective Sets by Muscle Group</div>
              {workedList.map(function (m) {
                var pct = heatmapData.maxSets > 0 ? Math.min(100, Math.round((m.effectiveSets / heatmapData.maxSets) * 100)) : 0;
                return (
                  <div key={m.id} className="stack-sm" style={{ gap: "3px" }}>
                    <div className="row-between body-xs">
                      <span style={{ fontWeight: 700, color: "var(--text)" }}>{m.label}</span>
                      <span className="tabular" style={{ fontWeight: 700, color: "var(--accent)" }}>{m.effectiveSets} sets</span>
                    </div>
                    <div className="prog-track" style={{ height: "6px" }}>
                      <div className="prog-fill" style={{ width: pct + "%" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Movement Pattern Area-Filled Trend */}
        <div className="card-elevated stack-md">
          <div className="row-between">
            <h2 className="h3">Strength by Pattern</h2>
            <span className="badge badge-accent tabular">
              {patProg.gymWeight ? (patProg.gymWeight + " lb") : patProg.homeReps ? (patProg.homeReps + " reps") : "Ready"}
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
                    minHeight: "36px", padding: "6px 13px", borderRadius: "99px", whiteSpace: "nowrap",
                    fontSize: "13px", fontWeight: 700,
                    background: on ? "var(--accent)" : "var(--surface-2)",
                    border: "1px solid " + (on ? "transparent" : "var(--border)"),
                    color: on ? "#FFFFFF" : "var(--text-2)"
                  }}
                >
                  {PT.PATTERNS[k].short}
                </button>
              );
            })}
          </div>
          <PatternChart points={chartPoints} />
        </div>

        {/* Weekly Consistency Bar Chart */}
        <div className="card stack-sm">
          <div className="row-between">
            <h2 className="h3">Weekly Momentum</h2>
            <span className="badge badge-green">Goal: {(state.profile && state.profile.weeklyTarget) || 3} / wk</span>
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
              style={{ width: "auto", minHeight: "46px", padding: "0 18px", boxShadow: "none" }}
              onClick={saveBodyMetric}
            >
              Log
            </button>
          </div>
          {recentBody.length > 0 && (
            <div className="stack-sm" style={{ gap: "6px" }}>
              {recentBody.map(function (b, i) {
                return (
                  <div key={i} className="row-between body-sm tabular" style={{ padding: "8px 0", borderTop: "1px solid var(--border)" }}>
                    <span>{b.date}</span>
                    <span style={{ fontWeight: 700, color: "var(--text)" }}>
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
            <div className="row gap-8">
              <div className="icon-tile" style={{ background: "var(--amber-soft)", color: "var(--amber)", width: "30px", height: "30px" }}>
                <Icons.Trophy size={15} />
              </div>
              <h2 className="h3">Personal Records</h2>
            </div>
            {state.prs.slice(0, 5).map(function (pr, i) {
              return (
                <div key={i} className="row-between" style={{ padding: "9px 0", borderTop: i > 0 ? "1px solid var(--border)" : "none" }}>
                  <div>
                    <div style={{ fontSize: "15px", fontWeight: 700 }}>{pr.exerciseName}</div>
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
              var confirming = confirmDeleteId === w.id;
              return (
                <div key={w.id} data-testid={"recent-session-" + w.id} style={{ padding: "10px 0", borderTop: "1px solid var(--border)" }}>
                  <div className="row-between">
                    <span style={{ fontSize: "15px", fontWeight: 700 }}>Day {w.dayKey} · {w.location === "gym" ? "Gym" : "Home"}</span>
                    <div className="row gap-8">
                      <span className="body-xs tabular">{w.date} · {w.durationMin}m</span>
                      {props.onDeleteWorkout && (
                        <button
                          type="button"
                          className="icon-delete-btn"
                          data-testid={"delete-session-" + w.id}
                          aria-label={"Delete Day " + w.dayKey + " session on " + w.date}
                          onClick={function () { setConfirmDeleteId(confirming ? null : w.id); }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="body-xs" style={{ marginTop: "3px" }}>
                    {(w.exercises || []).map(function (e) { return e.name; }).join(" · ")}
                  </div>
                  {confirming && (
                    <div className="stack-sm" data-testid="delete-session-confirm" style={{ marginTop: "8px", padding: "10px 12px", borderRadius: "12px", background: "var(--red-soft)" }}>
                      <div className="body-xs" style={{ color: "var(--text)" }}>Delete this session? Weekly progress, block position, PRs and the muscle map will be recalculated without it.</div>
                      <div className="row gap-8">
                        <button type="button" className="btn-danger" data-testid="confirm-delete-session-btn" style={{ flex: 1, minHeight: "38px", fontSize: "13px" }} onClick={function () { setConfirmDeleteId(null); props.onDeleteWorkout(w.id); }}>
                          Delete Session
                        </button>
                        <button type="button" className="btn-secondary" style={{ flex: 1, minHeight: "38px", fontSize: "13px" }} onClick={function () { setConfirmDeleteId(null); }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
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
