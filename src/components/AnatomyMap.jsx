// Personal Trainer — Photorealistic 3D-shaded anatomy (Front & Back) + aligned muscle highlight overlays + 6-Axis Muscle Distribution Radar Chart
(function (root) {
  var PT = root.PT = root.PT || {};

  // 5-step intensity palette for Heatmap mode
  var HEAT_FILL = {
    0: "transparent",
    1: "#60A5FA",
    2: "#2563EB",
    3: "#FB923C",
    4: "#FF5A1F"
  };

  // Base figures: studio-lit gray anatomical sculpture, background removed.
  // Muscle polygons are authored on the LEFT half in source-image pixels and mirrored.
  var FIGURES = {
    front: { src: "./media/anatomy/front.webp?v=pt-v22", w: 364, h: 910, cx: 182.0 },
    back:  { src: "./media/anatomy/back.webp?v=pt-v22",  w: 367, h: 894, cx: 182.5 }
  };

  var FRONT_MUSCLES = {
    traps: [[168, 126], [150, 136], [124, 146], [98, 156], [80, 166], [96, 172], [122, 166], [148, 156], [168, 146]],
    side_delts: [[74, 160], [58, 166], [46, 180], [42, 198], [46, 216], [56, 220], [60, 204], [64, 186], [76, 172]],
    front_delts: [[80, 166], [66, 176], [60, 194], [62, 214], [74, 224], [90, 220], [98, 206], [96, 184], [90, 172]],
    chest: [[96, 176], [122, 170], [156, 172], [178, 178], [178, 236], [160, 248], [132, 250], [108, 242], [92, 224], [88, 200]],
    biceps: [[50, 222], [70, 216], [86, 226], [88, 252], [80, 282], [66, 300], [50, 296], [40, 272], [40, 244]],
    forearms: [[36, 306], [58, 304], [66, 326], [58, 360], [46, 396], [34, 414], [20, 410], [16, 384], [22, 346]],
    obliques: [[108, 262], [128, 256], [144, 262], [142, 310], [138, 356], [128, 392], [114, 388], [104, 346], [102, 300]],
    abs: [[146, 254], [180, 252], [180, 392], [164, 394], [150, 372], [144, 330], [144, 286]],
    quads: [[84, 452], [112, 444], [146, 446], [170, 458], [172, 510], [164, 566], [150, 608], [132, 628], [110, 626], [92, 600], [80, 552], [76, 500]],
    calves: [[78, 652], [98, 644], [120, 652], [130, 684], [128, 724], [118, 768], [106, 806], [94, 812], [84, 780], [76, 730], [72, 690]]
  };

  var BACK_MUSCLES = {
    traps: [[168, 116], [150, 132], [124, 146], [100, 158], [112, 176], [136, 196], [158, 222], [176, 250], [182, 258], [182, 150], [176, 124]],
    side_delts: [[70, 158], [54, 166], [44, 182], [42, 202], [48, 220], [58, 222], [60, 204], [64, 184], [74, 170]],
    rear_delts: [[78, 164], [64, 176], [58, 196], [62, 216], [76, 226], [94, 222], [104, 206], [100, 184], [90, 170]],
    upper_back: [[106, 186], [124, 178], [148, 184], [168, 200], [178, 222], [176, 248], [156, 250], [134, 238], [114, 218], [104, 200]],
    lats: [[100, 232], [112, 226], [128, 238], [142, 262], [148, 292], [144, 322], [134, 346], [120, 350], [108, 332], [100, 300], [96, 266]],
    lower_back: [[150, 286], [182, 282], [182, 372], [164, 376], [150, 360], [146, 322]],
    triceps: [[46, 224], [66, 216], [84, 226], [86, 254], [78, 284], [64, 302], [48, 298], [36, 274], [36, 246]],
    forearms: [[34, 306], [56, 304], [64, 326], [56, 362], [44, 398], [32, 416], [18, 412], [14, 384], [20, 346]],
    glutes: [[104, 372], [130, 366], [160, 370], [180, 382], [180, 466], [160, 482], [132, 484], [110, 470], [98, 444], [96, 404]],
    hamstrings: [[86, 486], [112, 492], [146, 492], [172, 484], [174, 530], [166, 574], [152, 610], [132, 626], [112, 622], [96, 596], [84, 552], [80, 512]],
    calves: [[76, 650], [98, 642], [122, 652], [134, 686], [132, 726], [120, 770], [108, 806], [94, 810], [84, 776], [74, 726], [72, 688]]
  };

  function mirrorPoly(poly, cx) {
    return poly.map(function (p) { return [2 * cx - p[0], p[1]]; });
  }

  // Closed Catmull-Rom spline -> cubic beziers, for organic muscle contours.
  function smoothClosed(pts) {
    var n = pts.length;
    if (n < 3) return "";
    function f(v) { return (Math.round(v * 10) / 10).toString(); }
    var d = "M" + f(pts[0][0]) + " " + f(pts[0][1]);
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += " C" + f(c1x) + " " + f(c1y) + " " + f(c2x) + " " + f(c2y) + " " + f(p2[0]) + " " + f(p2[1]);
    }
    return d + " Z";
  }

  function musclePath(poly, cx) {
    // Left and right sides stay separate subpaths so each side has its own hit box.
    return [smoothClosed(poly), smoothClosed(mirrorPoly(poly, cx))];
  }

  var PATH_CACHE = {};
  function pathsFor(side) {
    if (PATH_CACHE[side]) return PATH_CACHE[side];
    var src = side === "front" ? FRONT_MUSCLES : BACK_MUSCLES;
    var cx = FIGURES[side].cx;
    var out = {};
    Object.keys(src).forEach(function (k) { out[k] = musclePath(src[k], cx); });
    PATH_CACHE[side] = out;
    return out;
  }

  function AnatomyMap(props) {
    var mode = props.mode || "exercise"; // "exercise" | "heatmap"
    var primary = props.primaryMuscles || [];
    var secondary = props.secondaryMuscles || [];
    var heatmap = props.heatmap || null;
    var selectedMuscle = props.selectedMuscle || null;
    var onSelectMuscle = props.onSelectMuscle || null;
    var compact = !!props.compact;
    var showPills = props.showPills !== false;
    var MUSCLE_GROUPS = PT.MUSCLE_GROUPS || {};
    var reactId = (typeof React !== "undefined" && React.useId) ? React.useId() : (props.uid || mode);
    var uid = String(reactId).replace(/[^a-zA-Z0-9_-]/g, "");

    function heatLevel(muscleId) {
      if (mode === "heatmap" && heatmap && heatmap[muscleId]) return heatmap[muscleId].level || 0;
      return 0;
    }

    function roleOf(muscleId) {
      if (mode === "heatmap") {
        var lv = heatLevel(muscleId);
        return lv > 0 ? "heat" + lv : "idle";
      }
      if (primary.indexOf(muscleId) >= 0) return "primary";
      if (secondary.indexOf(muscleId) >= 0) return "secondary";
      return "idle";
    }

    function renderMuscle(side, muscleId) {
      var ds = pathsFor(side)[muscleId];
      if (!ds) return null;
      var role = roleOf(muscleId);
      var isSelected = selectedMuscle === muscleId;
      var interactive = typeof onSelectMuscle === "function";
      var dimmed = mode === "heatmap" && selectedMuscle && selectedMuscle !== muscleId;
      var cls = "anat-muscle anat-" + role + (isSelected ? " is-selected" : "") + (dimmed ? " is-dimmed" : "") + (interactive ? " is-interactive" : "");
      var fill = "#94A3B8";
      if (role === "primary") fill = "#FF5A1F";
      else if (role === "secondary") fill = "#3B82F6";
      else if (role.indexOf("heat") === 0) fill = HEAT_FILL[parseInt(role.slice(4), 10)] || "#94A3B8";
      var label = MUSCLE_GROUPS[muscleId] ? MUSCLE_GROUPS[muscleId].label : muscleId;
      return ds.map(function (d, i) {
        return (
          <path
            key={side + "_" + muscleId + "_" + i}
            d={d}
            className={cls}
            fill={fill}
            data-muscle={muscleId}
            role={interactive && i === 0 ? "button" : undefined}
            aria-label={interactive && i === 0 ? label : undefined}
            aria-hidden={interactive && i === 1 ? "true" : undefined}
            tabIndex={interactive && i === 0 ? 0 : undefined}
            onClick={interactive ? function () { onSelectMuscle(isSelected ? null : muscleId); } : undefined}
            onKeyDown={interactive ? function (e) {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectMuscle(isSelected ? null : muscleId);
              }
            } : undefined}
          />
        );
      });
    }

    function renderFigure(side) {
      var fig = FIGURES[side];
      var maskId = "anatMask_" + side + "_" + uid;
      var muscles = Object.keys(side === "front" ? FRONT_MUSCLES : BACK_MUSCLES);
      var svgHeight = compact ? 214 : 272;
      return (
        <div className="anatomy-col" key={side}>
          <svg
            viewBox={"0 0 " + fig.w + " " + fig.h}
            height={svgHeight}
            className={"anatomy-svg anatomy-svg-" + side}
            role="img"
            aria-label={(side === "front" ? "Front" : "Back") + " human anatomy"}
          >
            <defs>
              <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={fig.w} height={fig.h} style={{ maskType: "alpha" }}>
                <image href={fig.src} x="0" y="0" width={fig.w} height={fig.h} preserveAspectRatio="none" />
              </mask>
            </defs>
            <image
              className="anatomy-base"
              href={fig.src}
              x="0"
              y="0"
              width={fig.w}
              height={fig.h}
              preserveAspectRatio="none"
              pointerEvents="none"
            />
            <g className="anatomy-highlights" mask={"url(#" + maskId + ")"}>
              {muscles.map(function (m) { return renderMuscle(side, m); })}
            </g>
          </svg>
          <div className="anatomy-caption">{side === "front" ? "FRONT" : "BACK"}</div>
        </div>
      );
    }

    return (
      <div className={"anatomy-wrap anatomy-photo" + (compact ? " is-compact" : "")} data-testid={mode === "heatmap" ? "anatomy-heatmap" : "anatomy-exercise"}>
        <div className="anatomy-figures">
          {renderFigure("front")}
          {renderFigure("back")}
        </div>

        {mode === "exercise" && showPills && (
          <div className="anatomy-pills">
            {primary.map(function (mId) {
              var g = MUSCLE_GROUPS[mId];
              return (
                <span key={"p_" + mId} className="muscle-pill muscle-pill-primary">
                  <span className="muscle-dot" style={{ background: "#FF5A1F" }} />
                  {g ? g.label : mId}
                </span>
              );
            })}
            {secondary.map(function (mId) {
              var g = MUSCLE_GROUPS[mId];
              return (
                <span key={"s_" + mId} className="muscle-pill muscle-pill-secondary">
                  <span className="muscle-dot" style={{ background: "#3B82F6" }} />
                  {g ? g.label : mId}
                </span>
              );
            })}
          </div>
        )}

        {mode === "heatmap" && (
          <div className="heatmap-legend">
            <span className="body-xs">Rested</span>
            <div className="heatmap-scale">
              <span style={{ background: "var(--anat-muscle-idle)" }} title="0 sets" />
              <span style={{ background: "#93C5FD" }} title="Light" />
              <span style={{ background: "#3B82F6" }} title="Moderate" />
              <span style={{ background: "#FB923C" }} title="Strong" />
              <span style={{ background: "#FF5A1F" }} title="Peak focus" />
            </div>
            <span className="body-xs">Peak</span>
          </div>
        )}
      </div>
    );
  }

  // ── 6-AXIS MUSCLE DISTRIBUTION RADAR CHART (CURRENT VS PREVIOUS PERIOD) ──
  function MuscleRadarChart(props) {
    var radar = props.radar;
    if (!radar || !radar.axes) return null;
    var axes = radar.axes;
    var cx = 130, cy = 112, R = 76;
    var n = axes.length;

    function pt(idx, frac) {
      var angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
      return {
        x: cx + Math.cos(angle) * R * frac,
        y: cy + Math.sin(angle) * R * frac
      };
    }

    function polyStr(vals) {
      return axes.map(function (a, i) {
        var frac = Math.max(0.08, Math.min(1, (vals[a.id] || 0) / Math.max(1, radar.maxVal)));
        var p = pt(i, frac);
        return p.x.toFixed(1) + "," + p.y.toFixed(1);
      }).join(" ");
    }

    return (
      <div className="radar-wrap" data-testid="muscle-radar-chart">
        <svg viewBox="0 0 260 226" width="100%" style={{ maxWidth: "268px", display: "block", margin: "0 auto" }} role="img" aria-label="Muscle distribution radar chart">
          {/* Concentric Hex Web */}
          {[0.33, 0.66, 1].map(function (lvl, li) {
            var ring = axes.map(function (_, i) {
              var p = pt(i, lvl);
              return p.x.toFixed(1) + "," + p.y.toFixed(1);
            }).join(" ");
            return <polygon key={li} points={ring} fill="none" stroke="var(--border-strong)" strokeWidth="1" opacity="0.65" />;
          })}

          {/* Axis Spokes & Labels */}
          {axes.map(function (a, i) {
            var outer = pt(i, 1);
            var lbl = pt(i, 1.24);
            var curV = radar.current[a.id] || 0;
            return (
              <g key={a.id}>
                <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="var(--border-strong)" strokeWidth="1" opacity="0.55" />
                <text
                  x={lbl.x}
                  y={lbl.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--text-2)"
                  fontSize="11"
                  fontWeight="700"
                >
                  {a.label} ({curV})
                </text>
              </g>
            );
          })}

          {/* Previous Equivalent Period Polygon (Soft Cobalt Dashed) */}
          {radar.hasPrevious && (
            <polygon
              points={polyStr(radar.previous)}
              fill="rgba(37, 99, 235, 0.12)"
              stroke="#3B82F6"
              strokeWidth="1.75"
              strokeDasharray="4 3"
              strokeLinejoin="round"
            />
          )}

          {/* Current Period Polygon (Vibrant Sunrise Coral) */}
          <polygon
            points={polyStr(radar.current)}
            fill="rgba(255, 90, 31, 0.24)"
            stroke="#FF5A1F"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Vertex Dots for Current Period */}
          {axes.map(function (a, i) {
            var frac = Math.max(0.08, Math.min(1, (radar.current[a.id] || 0) / Math.max(1, radar.maxVal)));
            var p = pt(i, frac);
            return <circle key={"d_" + a.id} cx={p.x} cy={p.y} r="3.2" fill="#FF5A1F" stroke="var(--surface)" strokeWidth="1.2" />;
          })}
        </svg>

        <div className="row" style={{ justifyContent: "center", gap: "16px", marginTop: "4px" }}>
          <span className="body-xs" style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontWeight: 700, color: "var(--text)" }}>
            <span className="muscle-dot" style={{ background: "#FF5A1F" }} /> Current period
          </span>
          <span className="body-xs" style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontWeight: 600 }}>
            <span className="muscle-dot" style={{ background: "#3B82F6" }} /> Previous period{radar.hasPrevious ? "" : " (none yet)"}
          </span>
        </div>
      </div>
    );
  }

  PT.AnatomyMap = AnatomyMap;
  PT.MuscleRadarChart = MuscleRadarChart;
})(typeof window !== "undefined" ? window : globalThis);
