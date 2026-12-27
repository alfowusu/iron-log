// Personal Trainer — Deep-Dive Exercise Detail Modal (Summary, History, How To + Pinned Notes)
(function (root) {
  var PT = root.PT = root.PT || {};

  // Looping motion demo. Falls back to the Start/Peak photos if the video cannot play.
  function MotionDemo(props) {
    var id = props.id;
    var name = props.name || "Exercise";
    var compact = !!props.compact;
    var videoSrc = PT.motionVideoSrc ? PT.motionVideoSrc(id) : null;
    var poster = PT.motionPosterSrc ? PT.motionPosterSrc(id) : (PT.demoImageSrc ? PT.demoImageSrc(id, 0) : null);
    var videoRef = React.useRef(null);
    var pausedState = React.useState(false);
    var paused = pausedState[0], setPaused = pausedState[1];
    var failedState = React.useState(false);
    var failed = failedState[0], setFailed = failedState[1];

    React.useEffect(function () {
      setPaused(false);
      setFailed(false);
    }, [id]);

    React.useEffect(function () {
      var v = videoRef.current;
      if (!v || failed) return;
      if (paused) v.pause();
      else {
        var play = v.play();
        if (play && play.catch) play.catch(function () {});
      }
    }, [paused, failed, id, videoSrc]);

    function toggle() { setPaused(function (v) { return !v; }); }

    if (!videoSrc || failed) {
      if (PT.ExerciseDemoPlayerLegacy) {
        return <PT.ExerciseDemoPlayerLegacy ex={{ id: id, name: name }} paused={paused} onTogglePause={toggle} />;
      }
      return (
        <div className="howto-demo" data-testid={props.testId || "howto-demo"}>
          {poster ? <img src={poster} alt={name} className="motion-poster-fallback" /> : <div className="howto-demo-fallback"><div style={{ fontWeight: 700 }}>{name}</div></div>}
        </div>
      );
    }

    return (
      <div className={"howto-demo motion-demo" + (compact ? " is-compact" : "")} data-testid={props.testId || "howto-demo"} data-paused={paused ? "1" : "0"}>
        <button
          type="button"
          className="howto-demo-photo motion-demo-hit"
          data-testid={(props.testId || "howto-demo") + "-tap"}
          aria-label={(paused ? "Play" : "Pause") + " motion demo for " + name}
          onClick={toggle}
        >
          <video
            ref={videoRef}
            className="motion-demo-video"
            data-testid={props.videoTestId || "motion-demo-video"}
            src={videoSrc}
            poster={poster || undefined}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            onError={function () { setFailed(true); }}
          />
        </button>
        <button
          type="button"
          className="pill howto-demo-toggle"
          data-testid={props.toggleTestId || "howto-anim-toggle"}
          onClick={toggle}
        >
          {paused ? "Play" : "Pause"}
        </button>
      </div>
    );
  }

  function MoveDemoModal(props) {
    var Icons = PT.Icons;
    var move = props.move;
    if (!move) return null;
    var steps = PT.getPrepSteps ? PT.getPrepSteps(move.id, move.cue) : (move.cue ? [move.cue] : []);
    return (
      <div className="sheet-backdrop" data-testid="move-demo-modal" onClick={props.onClose}>
        <div className="sheet-panel stack-md" style={{ maxHeight: "92vh" }} onClick={function (e) { e.stopPropagation(); }}>
          <div className="row-between" style={{ alignItems: "flex-start" }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="row gap-6" style={{ marginBottom: "5px" }}>
                <span className="badge badge-cobalt">{props.kind || "How to"}</span>
                {move.duration && <span className="badge tabular">{move.duration}</span>}
              </div>
              <h2 className="h2" style={{ fontSize: "21px" }} data-testid="move-demo-name">{move.name}</h2>
            </div>
            <button type="button" className="btn-ghost" data-testid="close-move-demo" onClick={props.onClose} aria-label="Close">
              <Icons.Close size={20} />
            </button>
          </div>
          <MotionDemo id={move.id} name={move.name} testId="move-demo-player" videoTestId="move-demo-video" toggleTestId="move-demo-toggle" />
          <div className="card stack-sm" style={{ padding: "14px", gap: "10px" }}>
            <div className="eyebrow" style={{ color: "var(--cobalt)" }}>How to do it</div>
            {steps.map(function (st, idx) {
              return (
                <div key={idx} className="row" style={{ alignItems: "flex-start", gap: "10px" }}>
                  <span className="step-num-badge tabular">{idx + 1}</span>
                  <div style={{ fontSize: "14px", lineHeight: 1.45, color: "var(--text)" }}>{st}</div>
                </div>
              );
            })}
          </div>
        </div>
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

    var steps = PT.getHowToSteps ? PT.getHowToSteps(ex) : (ex.cues || []);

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
              <MotionDemo
                id={ex.id}
                name={ex.name}
              />

              <div className="howto-muscle-chips" data-testid="howto-muscle-chips">
                {(ex.primaryMuscles || []).map(function (m) {
                  return <span key={"p" + m} className="howto-muscle-chip is-primary">{MUSCLE_GROUPS[m] ? MUSCLE_GROUPS[m].label : m}</span>;
                })}
                {(ex.secondaryMuscles || []).map(function (m) {
                  return <span key={"s" + m} className="howto-muscle-chip is-secondary">{MUSCLE_GROUPS[m] ? MUSCLE_GROUPS[m].label : m}</span>;
                })}
                {((ex.primaryMuscles || []).length > 0) && (
                  <span className="howto-muscle-legend"><i className="dot-primary"></i>Primary <i className="dot-secondary"></i>Secondary</span>
                )}
              </div>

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

  PT.MotionDemo = MotionDemo;
  PT.MoveDemoModal = MoveDemoModal;
  PT.ExerciseDetailModal = ExerciseDetailModal;
})(typeof window !== "undefined" ? window : globalThis);
