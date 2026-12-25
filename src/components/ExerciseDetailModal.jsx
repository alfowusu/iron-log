// Personal Trainer — Deep-Dive Exercise Detail Modal (Summary, History, How To + Pinned Notes)
(function (root) {
  var PT = root.PT = root.PT || {};

  function AnimatedMovementDemo(props) {
    var type = props.type || "squat";
    var paused = !!props.paused;
    var animClass = "anim-demo-svg" + (paused ? " is-paused" : "");
    var body = "var(--text)";
    var accent = "#FF5A1F";
    var cobalt = "#2563EB";
    var emerald = "#059669";

    var scenes = {
      squat: (
        <g className="anim-move-squat">
          <ellipse cx="90" cy="112" rx="46" ry="7" fill="var(--surface-3)" opacity="0.7" />
          <g className="anim-body-part">
            <circle cx="90" cy="24" r="10" fill={body} />
            <path d="M90 36 L90 66" stroke={body} strokeWidth="9" strokeLinecap="round" />
            <path d="M90 66 L66 84 L74 108" stroke={accent} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M90 66 L114 84 L106 108" stroke={accent} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M90 42 L70 52 L84 56" stroke={cobalt} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M90 42 L110 52 L96 56" stroke={cobalt} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="81" y="48" width="18" height="12" rx="4" fill={accent} className="anim-glow-pulse" />
          </g>
        </g>
      ),
      hinge: (
        <g className="anim-move-hinge">
          <ellipse cx="90" cy="112" rx="46" ry="7" fill="var(--surface-3)" opacity="0.7" />
          <g className="anim-body-part">
            <circle cx="122" cy="36" r="10" fill={body} />
            <path d="M114 44 L76 62" stroke={body} strokeWidth="9" strokeLinecap="round" />
            <path d="M76 62 L80 108" stroke={accent} strokeWidth="8.5" strokeLinecap="round" />
            <path d="M76 62 L96 108" stroke={accent} strokeWidth="8.5" strokeLinecap="round" />
            <path d="M106 49 L102 88" stroke={cobalt} strokeWidth="6.5" strokeLinecap="round" />
            <rect x="92" y="86" width="20" height="9" rx="3.5" fill={accent} className="anim-glow-pulse" />
          </g>
        </g>
      ),
      push: (
        <g className="anim-move-press">
          <ellipse cx="90" cy="112" rx="54" ry="7" fill="var(--surface-3)" opacity="0.7" />
          <rect x="38" y="86" width="104" height="10" rx="5" fill="var(--surface-3)" />
          <circle cx="132" cy="74" r="9" fill={body} />
          <path d="M52 78 L122 78" stroke={body} strokeWidth="9" strokeLinecap="round" />
          <g className="anim-press-arms">
            <path d="M106 76 L106 38" stroke={accent} strokeWidth="7.5" strokeLinecap="round" />
            <path d="M84 76 L84 38" stroke={accent} strokeWidth="7.5" strokeLinecap="round" />
            <rect x="72" y="30" width="46" height="9" rx="4" fill={cobalt} className="anim-glow-pulse" />
          </g>
        </g>
      ),
      press: (
        <g className="anim-move-press">
          <ellipse cx="90" cy="112" rx="40" ry="7" fill="var(--surface-3)" opacity="0.7" />
          <circle cx="90" cy="40" r="9.5" fill={body} />
          <path d="M90 52 L90 80 L76 108 M90 80 L104 108" stroke={body} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
          <g className="anim-press-arms">
            <path d="M76 56 L66 26 M104 56 L114 26" stroke={accent} strokeWidth="7" strokeLinecap="round" />
            <rect x="56" y="18" width="20" height="8" rx="3.5" fill={cobalt} className="anim-glow-pulse" />
            <rect x="104" y="18" width="20" height="8" rx="3.5" fill={cobalt} className="anim-glow-pulse" />
          </g>
        </g>
      ),
      row: (
        <g className="anim-move-row">
          <ellipse cx="90" cy="112" rx="48" ry="7" fill="var(--surface-3)" opacity="0.7" />
          <circle cx="122" cy="42" r="9.5" fill={body} />
          <path d="M114 50 L74 68 L70 108 M74 68 L94 108" stroke={body} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
          <g className="anim-row-arm">
            <path d="M104 54 L94 82 L114 70" stroke={accent} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="106" y="68" width="18" height="9" rx="3.5" fill={cobalt} className="anim-glow-pulse" />
          </g>
        </g>
      ),
      pull: (
        <g className="anim-move-row">
          <rect x="36" y="16" width="108" height="7" rx="3.5" fill={cobalt} />
          <g className="anim-body-part">
            <circle cx="90" cy="52" r="9.5" fill={body} />
            <path d="M90 64 L90 96" stroke={body} strokeWidth="8.5" strokeLinecap="round" />
            <path d="M90 66 L64 42 L68 22 M90 66 L116 42 L112 22" stroke={accent} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ),
      lunge: (
        <g className="anim-move-squat">
          <ellipse cx="90" cy="112" rx="52" ry="7" fill="var(--surface-3)" opacity="0.7" />
          <g className="anim-body-part">
            <circle cx="90" cy="24" r="9.5" fill={body} />
            <path d="M90 36 L90 68" stroke={body} strokeWidth="8.5" strokeLinecap="round" />
            <path d="M90 68 L116 80 L116 108" stroke={accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M90 68 L62 84 L54 106" stroke={cobalt} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ),
      core: (
        <g className="anim-move-core">
          <ellipse cx="90" cy="108" rx="60" ry="7" fill="var(--surface-3)" opacity="0.7" />
          <g className="anim-body-part">
            <circle cx="132" cy="72" r="9" fill={body} />
            <path d="M122 76 L44 92" stroke={body} strokeWidth="9.5" strokeLinecap="round" />
            <path d="M114 78 L114 104 L132 104" stroke={emerald} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="86" cy="84" rx="18" ry="6" fill={accent} opacity="0.75" className="anim-glow-pulse" />
          </g>
        </g>
      ),
      cardio: (
        <g>
          <path d="M20 68 L50 68 L66 32 L86 96 L106 46 L120 68 L160 68" stroke={emerald} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="anim-cardio-line" />
          <circle cx="86" cy="96" r="6" fill={accent} className="anim-glow-pulse" />
        </g>
      )
    };

    return (
      <div className="howto-anim-stage">
        <svg className={animClass} width="180" height="126" viewBox="0 0 180 126" fill="none" aria-hidden="true">
          {scenes[type] || scenes.squat}
        </svg>
        <button
          type="button"
          className="pill"
          data-testid="howto-anim-toggle"
          style={{ minHeight: "32px", padding: "4px 12px", fontSize: "12px", position: "absolute", top: "10px", right: "10px", background: "var(--surface)" }}
          onClick={props.onTogglePause}
        >
          {paused ? "Play" : "Pause"}
        </button>
      </div>
    );
  }

  function ScrubbableProgressChart(props) {
    var points = props.points || [];
    var metric = props.metric;
    var unit = props.unit;
    var activeIdxState = React.useState(null);
    var activeIdx = activeIdxState[0], setActiveIdx = activeIdxState[1];
    var svgRef = React.useRef(null);

    if (!points.length) {
      return (
        <div className="card" style={{ padding: "20px", textAlign: "center", background: "var(--surface-2)", boxShadow: "none" }}>
          <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text)" }}>No sessions logged yet</div>
          <div className="body-xs" style={{ marginTop: "4px" }}>
            Complete your first session on this move to unlock your scrubbable progress curve and PR tracking.
          </div>
        </div>
      );
    }

    var values = points.map(function (p) { return Number(p[metric]) || 0; });
    var minV = Math.min.apply(null, values);
    var maxV = Math.max.apply(null, values);
    var padV = maxV === minV ? Math.max(5, Math.round(maxV * 0.15) || 5) : (maxV - minV) * 0.18;
    var yMin = Math.max(0, minV - padV);
    var yMax = maxV + padV;

    var W = 320, H = 152, padL = 38, padR = 14, padT = 16, padB = 26;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var coords = points.map(function (p, i) {
      var x = points.length === 1 ? (padL + plotW / 2) : (padL + (i / (points.length - 1)) * plotW);
      var v = Number(p[metric]) || 0;
      var y = padT + (1 - (v - yMin) / Math.max(1, yMax - yMin)) * plotH;
      return { x: x, y: y, v: v, date: p.date };
    });

    var linePath = coords.map(function (c, i) { return (i === 0 ? "M" : "L") + c.x.toFixed(1) + " " + c.y.toFixed(1); }).join(" ");
    var areaPath = linePath + " L" + coords[coords.length - 1].x.toFixed(1) + " " + (padT + plotH) + " L" + coords[0].x.toFixed(1) + " " + (padT + plotH) + " Z";

    var selIdx = activeIdx !== null ? Math.min(coords.length - 1, Math.max(0, activeIdx)) : coords.length - 1;
    var sel = coords[selIdx];

    function handlePointer(e) {
      if (!svgRef.current) return;
      var rect = svgRef.current.getBoundingClientRect();
      var clientX = (e.touches && e.touches[0]) ? e.touches[0].clientX : e.clientX;
      var relX = ((clientX - rect.left) / Math.max(1, rect.width)) * W;
      var bestI = 0, bestD = Infinity;
      coords.forEach(function (c, i) {
        var d = Math.abs(c.x - relX);
        if (d < bestD) { bestD = d; bestI = i; }
      });
      setActiveIdx(bestI);
    }

    return (
      <div className="stack-sm" style={{ gap: "6px" }}>
        <div className="row-between">
          <div className="tabular" style={{ fontSize: "20px", fontWeight: 800, color: "var(--text)" }} data-testid="chart-active-value">
            {sel.v} <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-2)" }}>{unit}</span>
          </div>
          <span className="badge badge-cobalt tabular">{sel.date}</span>
        </div>

        <svg
          ref={svgRef}
          viewBox={"0 0 " + W + " " + H}
          style={{ width: "100%", height: "auto", touchAction: "none", cursor: "crosshair" }}
          data-testid="exercise-progress-chart"
          onClick={handlePointer}
          onPointerMove={function (e) { if (e.buttons === 1) handlePointer(e); }}
          onTouchMove={handlePointer}
        >
          <defs>
            <linearGradient id="exChartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF5A1F" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FF5A1F" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map(function (frac, gi) {
            var gy = padT + frac * plotH;
            var gv = Math.round(yMax - frac * (yMax - yMin));
            return (
              <g key={gi}>
                <line x1={padL} y1={gy} x2={W - padR} y2={gy} stroke="var(--border)" strokeDasharray="3 3" strokeWidth="1" />
                <text x={padL - 6} y={gy + 3} textAnchor="end" fontSize="10" fill="var(--text-3)" fontWeight="600">{gv}</text>
              </g>
            );
          })}

          {coords.length > 1 && <path d={areaPath} fill="url(#exChartGrad)" />}
          {coords.length > 1 && <path d={linePath} fill="none" stroke="#FF5A1F" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />}

          {/* Active vertical scrub line */}
          <line x1={sel.x} y1={padT} x2={sel.x} y2={padT + plotH} stroke="#FF5A1F" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.6" />

          {coords.map(function (c, i) {
            var isSel = i === selIdx;
            return (
              <circle
                key={i}
                cx={c.x}
                cy={c.y}
                r={isSel ? 5.5 : 3.5}
                fill={isSel ? "#FF5A1F" : "var(--surface)"}
                stroke="#FF5A1F"
                strokeWidth={isSel ? 2.5 : 2}
              />
            );
          })}

          {/* X axis first and last date */}
          <text x={padL} y={H - 6} textAnchor="start" fontSize="10" fill="var(--text-3)" fontWeight="600">{points[0].date.slice(5)}</text>
          {points.length > 1 && (
            <text x={W - padR} y={H - 6} textAnchor="end" fontSize="10" fill="var(--text-3)" fontWeight="600">{points[points.length - 1].date.slice(5)}</text>
          )}
        </svg>
        <div className="body-xs" style={{ textAlign: "center", color: "var(--text-3)" }}>
          Tap or drag along the chart to inspect any session
        </div>
      </div>
    );
  }

  function ExerciseDetailModal(props) {
    var Icons = PT.Icons;
    var state = props.state;
    var exerciseId = props.exerciseId;
    var detail = PT.getExerciseDetailData(state, exerciseId);
    var ex = detail.exercise;
    if (!ex) return null;

    var tabState = React.useState(props.initialTab || "summary");
    var tab = tabState[0], setTab = tabState[1];

    var metricState = React.useState(detail.isBodyweight ? "maxReps" : "heaviestWeight");
    var metric = metricState[0], setMetric = metricState[1];

    var pausedState = React.useState(false);
    var paused = pausedState[0], setPaused = pausedState[1];

    var existingNote = (state.exerciseNotes && state.exerciseNotes[exerciseId]) || "";
    var noteState = React.useState(existingNote);
    var noteText = noteState[0], setNoteText = noteState[1];
    var savedMsgState = React.useState(false);
    var savedMsg = savedMsgState[0], setSavedMsg = savedMsgState[1];

    React.useEffect(function () {
      setNoteText((state.exerciseNotes && state.exerciseNotes[exerciseId]) || "");
      setMetric(detail.isBodyweight ? "maxReps" : "heaviestWeight");
      setTab(props.initialTab || "summary");
    }, [exerciseId]);

    var MUSCLE_GROUPS = PT.MUSCLE_GROUPS || {};
    var patternMeta = (PT.PATTERNS && PT.PATTERNS[ex.pattern]) || { label: ex.pattern };

    var metricOptions = detail.isBodyweight
      ? [
          { id: "maxReps",   label: "Max Reps",   unit: ex.timed ? "sec" : "reps" },
          { id: "totalReps", label: "Total Reps", unit: ex.timed ? "sec" : "reps" }
        ]
      : [
          { id: "heaviestWeight", label: "Heaviest Weight", unit: "lb" },
          { id: "est1RM",         label: "Est. 1RM",        unit: "lb" },
          { id: "bestSetVolume",  label: "Best Set Volume", unit: "lb" }
        ];
    var activeMetricMeta = metricOptions.find(function (m) { return m.id === metric; }) || metricOptions[0];

    var steps = [
      "Set up with balanced posture, brace your core gently, and check your " + (ex.equipment || "bodyweight").toLowerCase() + " positioning."
    ].concat(ex.cues || []).concat([
      "Control the lowering phase (2–3 seconds), exhale through the effort, and stay 1–3 reps shy of form breakdown."
    ]);

    function handleSaveNote() {
      if (props.onSaveNote) props.onSaveNote(exerciseId, noteText);
      setSavedMsg(true);
      setTimeout(function () { setSavedMsg(false); }, 1800);
    }

    return (
      <div className="sheet-backdrop" data-testid="exercise-detail-modal" onClick={props.onClose}>
        <div className="sheet-panel stack-md" style={{ maxHeight: "92vh" }} onClick={function (e) { e.stopPropagation(); }}>
          {/* Modal Header */}
          <div className="row-between" style={{ alignItems: "flex-start" }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="row gap-6" style={{ flexWrap: "wrap", marginBottom: "5px" }}>
                <span className="badge badge-accent">{patternMeta.label}</span>
                <span className="badge badge-cobalt">{ex.equipment}</span>
                {ex.custom && <span className="badge badge-green">Custom</span>}
              </div>
              <h2 className="h2" style={{ fontSize: "21px" }} data-testid="detail-exercise-name">{ex.name}</h2>
            </div>
            <button type="button" className="btn-ghost" data-testid="close-detail-modal" onClick={props.onClose} aria-label="Close">
              <Icons.Close size={20} />
            </button>
          </div>

          {/* 3 Clean Top Tabs: Summary / History / How To */}
          <div className="segmented" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
            {[
              { id: "summary", label: "Summary" },
              { id: "history", label: "History" },
              { id: "howto",   label: "How To" }
            ].map(function (t) {
              return (
                <button
                  key={t.id}
                  type="button"
                  data-testid={"detail-tab-" + t.id}
                  className={"seg-btn" + (tab === t.id ? " active-accent" : "")}
                  style={{ fontSize: "13px" }}
                  onClick={function () { setTab(t.id); }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* ── SUMMARY TAB ── */}
          {tab === "summary" && (
            <div className="stack-md">
              {/* Sculpted Front + Back Anatomy */}
              <div className="card stack-sm" style={{ padding: "14px" }}>
                <div className="row-between">
                  <span className="eyebrow">Target Anatomy</span>
                  <span className="body-xs">Front &amp; Back</span>
                </div>
                <PT.AnatomyMap
                  mode="exercise"
                  compact={true}
                  primaryMuscles={ex.primaryMuscles || []}
                  secondaryMuscles={ex.secondaryMuscles || []}
                />

              </div>

              {/* Interactive Progress Chart */}
              <div className="card stack-sm" style={{ padding: "14px" }}>
                <div className="eyebrow" style={{ color: "var(--cobalt)" }}>Progress Trend</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {metricOptions.map(function (m) {
                    return (
                      <button
                        key={m.id}
                        type="button"
                        data-testid={"metric-toggle-" + m.id}
                        className={"pill" + (metric === m.id ? " active" : "")}
                        style={{ minHeight: "32px", padding: "4px 11px", fontSize: "12px" }}
                        onClick={function () { setMetric(m.id); }}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
                <ScrubbableProgressChart
                  points={detail.points}
                  metric={metric}
                  unit={activeMetricMeta.unit}
                />
              </div>

              {/* Personal Records Trophy Card */}
              <div className="card stack-sm" style={{ padding: "14px", borderColor: "var(--accent-border)", background: "var(--accent-soft)" }} data-testid="detail-pr-card">
                <div className="row gap-8">
                  <Icons.Trophy size={18} />
                  <span className="h3" style={{ fontSize: "15px" }}>Personal Records</span>
                </div>
                {detail.totalSessions === 0 ? (
                  <div className="body-xs">No PRs yet — your first logged session sets your starting benchmark.</div>
                ) : detail.isBodyweight ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                    <div className="metric-box">
                      <div className="body-xs">Max Reps</div>
                      <div className="metric-num tabular" style={{ fontSize: "20px", color: "var(--accent)" }}>{detail.prs.maxReps.value}</div>
                      <div className="body-xs">{detail.prs.maxReps.date || ""}</div>
                    </div>
                    <div className="metric-box">
                      <div className="body-xs">Best Session Reps</div>
                      <div className="metric-num tabular" style={{ fontSize: "20px", color: "var(--cobalt)" }}>{detail.prs.totalRepsBest.value}</div>
                      <div className="body-xs">{detail.prs.totalRepsBest.date || ""}</div>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
                    <div className="metric-box" style={{ padding: "10px 6px" }}>
                      <div className="body-xs">Heaviest</div>
                      <div className="metric-num tabular" style={{ fontSize: "18px", color: "var(--accent)" }}>{detail.prs.heaviestWeight.value} lb</div>
                    </div>
                    <div className="metric-box" style={{ padding: "10px 6px" }}>
                      <div className="body-xs">Est. 1RM</div>
                      <div className="metric-num tabular" style={{ fontSize: "18px", color: "var(--cobalt)" }}>{detail.prs.bestE1RM.value} lb</div>
                    </div>
                    <div className="metric-box" style={{ padding: "10px 6px" }}>
                      <div className="body-xs">Best Set Vol</div>
                      <div className="metric-num tabular" style={{ fontSize: "18px", color: "var(--green)" }}>{detail.prs.bestSetVolume.value}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── HISTORY TAB ── */}
          {tab === "history" && (
            <div className="stack-sm" data-testid="detail-history-feed">
              {detail.history.length === 0 ? (
                <div className="card" style={{ padding: "22px", textAlign: "center" }}>
                  <div className="h3">No history yet</div>
                  <div className="body-xs" style={{ marginTop: "4px" }}>
                    Once you log sets on {ex.name}, every session and set will appear right here.
                  </div>
                </div>
              ) : (
                detail.history.map(function (h, hi) {
                  return (
                    <div key={(h.workoutId || hi) + "_" + hi} className="card stack-sm" style={{ padding: "14px", gap: "8px" }}>
                      <div className="row-between">
                        <div>
                          <div style={{ fontSize: "15px", fontWeight: 700 }}>{h.title}</div>
                          <div className="body-xs tabular">{h.date} · {h.location === "home" ? "Home" : "Gym"}</div>
                        </div>
                        <span className="badge badge-cobalt tabular">{h.sets.length} sets</span>
                      </div>
                      <div className="stack-sm" style={{ gap: "5px" }}>
                        {h.sets.map(function (s, si) {
                          var eff = s.effort === "easy" ? "Easy" : s.effort === "hard" ? "Hard" : s.effort === "missed" ? "Missed" : "Solid";
                          var effColor = s.effort === "easy" ? "var(--green)" : s.effort === "hard" ? "var(--amber)" : s.effort === "missed" ? "var(--red)" : "var(--cobalt)";
                          return (
                            <div key={si} className="row-between tabular" style={{ padding: "7px 10px", borderRadius: "10px", background: "var(--surface-2)", fontSize: "13px" }}>
                              <span style={{ fontWeight: 700, color: "var(--text-2)" }}>Set {si + 1}</span>
                              <span style={{ fontWeight: 700, color: "var(--text)" }}>
                                {detail.isBodyweight ? ("BW × " + s.reps + (ex.timed ? "s" : "")) : ((s.weight || 0) + " lb × " + s.reps)}
                              </span>
                              <span style={{ fontWeight: 700, color: effColor }}>{eff}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ── HOW TO TAB ── */}
          {tab === "howto" && (
            <div className="stack-md" data-testid="detail-howto-tab">
              <AnimatedMovementDemo
                type={ex.diagram || "squat"}
                paused={paused}
                onTogglePause={function () { setPaused(function (v) { return !v; }); }}
              />

              <div className="card stack-sm" style={{ padding: "14px", gap: "10px" }}>
                <div className="eyebrow" style={{ color: "var(--cobalt)" }}>Step-by-Step Form Guide</div>
                {steps.map(function (st, idx) {
                  return (
                    <div key={idx} className="row" style={{ alignItems: "flex-start", gap: "10px" }}>
                      <span className="step-num-badge tabular">{idx + 1}</span>
                      <div style={{ fontSize: "14px", lineHeight: 1.45, color: "var(--text)" }}>{st}</div>
                    </div>
                  );
                })}
              </div>

              {/* Pinned Exercise Notes */}
              <div className="card stack-sm" style={{ padding: "14px", borderColor: "var(--cobalt-border)", background: "var(--cobalt-soft)" }}>
                <div className="row-between">
                  <div className="eyebrow" style={{ color: "var(--cobalt)" }}>Pinned Exercise Note</div>
                  {savedMsg && <span className="badge badge-green">Saved</span>}
                </div>
                <div className="body-xs">
                  Pin seat height, grip width, or form reminders—they show up automatically inside Active Workout every time this move appears.
                </div>
                <textarea
                  className="input"
                  rows="3"
                  data-testid="pinned-note-input"
                  style={{ background: "var(--surface)", minHeight: "76px", resize: "vertical", fontSize: "14px", padding: "10px 12px" }}
                  placeholder='e.g. "Bench notch 3, elbows tucked 45°"'
                  value={noteText}
                  onChange={function (e) { setNoteText(e.target.value); }}
                />
                <button
                  type="button"
                  className="btn-primary"
                  data-testid="save-pinned-note-btn"
                  style={{ minHeight: "44px", fontSize: "14px", boxShadow: "none" }}
                  onClick={handleSaveNote}
                >
                  Save Pinned Note
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  PT.ExerciseDetailModal = ExerciseDetailModal;
})(typeof window !== "undefined" ? window : globalThis);
