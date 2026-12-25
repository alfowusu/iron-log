// Personal Trainer — Sculpted Organic Human Anatomy SVG (Hevy-Inspired) + 6-Axis Muscle Distribution Radar Chart
(function (root) {
  var PT = root.PT = root.PT || {};

  // 5-step intensity palette for Heatmap mode
  var HEAT_FILL = {
    0: "var(--anat-muscle-idle)",
    1: "#93C5FD",
    2: "#3B82F6",
    3: "#FB923C",
    4: "#FF5A1F"
  };

  function AnatomyMap(props) {
    var mode = props.mode || "exercise"; // "exercise" | "heatmap"
    var primary = props.primaryMuscles || [];
    var secondary = props.secondaryMuscles || [];
    var heatmap = props.heatmap || null;
    var selectedMuscle = props.selectedMuscle || null;
    var onSelectMuscle = props.onSelectMuscle || null;
    var compact = !!props.compact;
    var showPills = props.showPills !== false;
    var uid = props.uid || mode;
    var MUSCLE_GROUPS = PT.MUSCLE_GROUPS || {};

    function getFill(muscleId) {
      if (mode === "heatmap" && heatmap && heatmap[muscleId]) {
        return HEAT_FILL[heatmap[muscleId].level || 0] || HEAT_FILL[0];
      }
      if (primary.indexOf(muscleId) >= 0) return "#FF5A1F";
      if (secondary.indexOf(muscleId) >= 0) return "#3B82F6";
      return "var(--anat-muscle-idle)";
    }

    function isHighlighted(muscleId) {
      if (mode === "heatmap" && heatmap && heatmap[muscleId]) {
        return (heatmap[muscleId].level || 0) > 0;
      }
      return primary.indexOf(muscleId) >= 0 || secondary.indexOf(muscleId) >= 0;
    }

    function mProps(muscleId) {
      var isSelected = selectedMuscle === muscleId;
      var interactive = typeof onSelectMuscle === "function";
      var hi = isHighlighted(muscleId);
      return {
        fill: getFill(muscleId),
        fillOpacity: selectedMuscle && selectedMuscle !== muscleId && mode === "heatmap" ? 0.62 : (hi ? 0.94 : 0.88),
        stroke: isSelected ? "var(--text)" : "var(--anat-stroke)",
        strokeWidth: isSelected ? 2.1 : 1.05,
        strokeLinejoin: "round",
        strokeLinecap: "round",
        style: interactive ? { cursor: "pointer", transition: "fill 0.25s ease, fill-opacity 0.2s ease" } : { transition: "fill 0.25s ease" },
        "data-muscle": muscleId,
        onClick: interactive ? function () { onSelectMuscle(isSelected ? null : muscleId); } : undefined
      };
    }

    var svgHeight = compact ? 208 : 264;
    var bodyGradId = "anatBodyGrad_" + uid;
    var shadeGradId = "anatShade_" + uid;

    // Sculpted athletic outer silhouette (symmetrical around x=100, y: 8..382)
    var SILHOUETTE_PATH =
      "M100 10 C110 10 116 18 115 30 C114 39 110 45 108 48 L109 58 C117 62 128 65 138 71 " +
      "C148 77 154 88 156 104 C159 124 164 146 169 167 C173 181 177 190 175 201 " +
      "C173 210 166 213 161 208 C157 204 156 195 155 186 C150 168 145 148 139 129 " +
      "C136 120 134 113 132 110 C131 128 128 148 126 165 C128 178 132 192 132 210 " +
      "C132 232 128 258 123 279 C125 296 126 318 122 338 C119 351 118 361 122 370 " +
      "C125 376 122 382 114 382 C106 382 103 376 105 366 C106 354 105 340 104 322 " +
      "C102 301 102 284 103 272 C102 248 102 220 100 206 " +
      "C98 220 98 248 97 272 C98 284 98 301 96 322 C95 340 94 354 95 366 " +
      "C97 376 94 382 86 382 C78 382 75 376 78 370 C82 361 81 351 78 338 " +
      "C74 318 75 296 77 279 C72 258 68 232 68 210 C68 192 72 178 74 165 " +
      "C72 148 69 128 68 110 C66 113 64 120 61 129 C55 148 50 168 45 186 " +
      "C44 195 43 204 39 208 C34 213 27 210 25 201 C23 190 27 181 31 167 " +
      "C36 146 41 124 44 104 C46 88 52 77 62 71 C72 65 83 62 91 58 L92 48 " +
      "C90 45 86 39 85 30 C84 18 90 10 100 10 Z";

    return (
      <div className="anatomy-wrap" data-testid={mode === "heatmap" ? "anatomy-heatmap" : "anatomy-exercise"}>
        <div className="anatomy-figures">
          {/* ── FRONT SCULPTED ANATOMY ── */}
          <div className="anatomy-col">
            <svg viewBox="0 0 200 390" height={svgHeight} className="anatomy-svg" role="img" aria-label="Front human anatomy">
              <defs>
                <linearGradient id={bodyGradId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--anat-grad-hi)" />
                  <stop offset="55%" stopColor="var(--anat-base)" />
                  <stop offset="100%" stopColor="var(--anat-grad-lo)" />
                </linearGradient>
                <radialGradient id={shadeGradId} cx="45%" cy="30%" r="65%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0F172A" stopOpacity="0.08" />
                </radialGradient>
              </defs>

              {/* Sculpted Continuous Base Figure */}
              <path d={SILHOUETTE_PATH} fill={"url(#" + bodyGradId + ")"} stroke="var(--anat-outline)" strokeWidth="1.4" strokeLinejoin="round" />

              {/* Subtle facial/clavicle/knee anatomical contour lines */}
              <path d="M88 62 Q100 66 112 62" fill="none" stroke="var(--anat-outline)" strokeWidth="1" opacity="0.65" />
              <ellipse cx="83" cy="276" rx="7" ry="5.5" fill="none" stroke="var(--anat-outline)" strokeWidth="1" opacity="0.55" />
              <ellipse cx="117" cy="276" rx="7" ry="5.5" fill="none" stroke="var(--anat-outline)" strokeWidth="1" opacity="0.55" />

              {/* TRAPS (Front upper slope) */}
              <path d="M91 57 C83 60 74 64 67 69 C74 71 83 70 92 65 Z" {...mProps("traps")} />
              <path d="M109 57 C117 60 126 64 133 69 C126 71 117 70 108 65 Z" {...mProps("traps")} />

              {/* SIDE DELTS (Curved outer shoulder caps) */}
              <path d="M62 72 C51 77 45 88 45 103 C49 102 52 99 54 94 C55 84 60 77 65 73 Z" {...mProps("side_delts")} />
              <path d="M138 72 C149 77 155 88 155 103 C151 102 148 99 146 94 C145 84 140 77 135 73 Z" {...mProps("side_delts")} />

              {/* FRONT DELTS (Anterior rounded deltoid head) */}
              <path d="M66 72 C58 78 54 89 55 102 C61 103 67 98 70 89 C72 81 71 75 66 72 Z" {...mProps("front_delts")} />
              <path d="M134 72 C142 78 146 89 145 102 C139 103 133 98 130 89 C128 81 129 75 134 72 Z" {...mProps("front_delts")} />

              {/* CHEST (Sculpted Pectoralis Major) */}
              <path d="M72 73 C81 71 91 72 98 75 L98 106 C88 110 74 107 69 98 C67 89 69 79 72 73 Z" {...mProps("chest")} />
              <path d="M128 73 C119 71 109 72 102 75 L102 106 C112 110 126 107 131 98 C133 89 131 79 128 73 Z" {...mProps("chest")} />

              {/* BICEPS (Curved anterior upper arm) */}
              <path d="M46 105 C51 105 57 104 61 107 C60 122 56 135 51 144 C45 143 41 139 41 133 C42 122 44 113 46 105 Z" {...mProps("biceps")} />
              <path d="M154 105 C149 105 143 104 139 107 C140 122 144 135 149 144 C155 143 159 139 159 133 C158 122 156 113 154 105 Z" {...mProps("biceps")} />

              {/* FOREARMS (Tapered lower arm) */}
              <path d="M41 145 C46 145 51 147 52 152 C49 166 44 179 40 190 C36 190 32 187 31 182 C33 169 37 156 41 145 Z" {...mProps("forearms")} />
              <path d="M159 145 C154 145 149 147 148 152 C151 166 156 179 160 190 C164 190 168 187 169 182 C167 169 163 156 159 145 Z" {...mProps("forearms")} />

              {/* OBLIQUES (Curved lateral waist) */}
              <path d="M71 109 C76 111 81 113 83 116 C83 136 83 156 84 172 C79 170 75 166 74 160 C72 143 70 126 71 109 Z" {...mProps("obliques")} />
              <path d="M129 109 C124 111 119 113 117 116 C117 136 117 156 116 172 C121 170 125 166 126 160 C128 143 130 126 129 109 Z" {...mProps("obliques")} />

              {/* ABS (Organic sculpted rectus abdominis segments) */}
              <path d="M86 112 C90 110 95 110 98 112 L98 128 C94 129 89 129 86 127 Z" {...mProps("abs")} />
              <path d="M114 112 C110 110 105 110 102 112 L102 128 C106 129 111 129 114 127 Z" {...mProps("abs")} />
              <path d="M86 131 C90 130 95 130 98 131 L98 148 C94 149 89 149 86 147 Z" {...mProps("abs")} />
              <path d="M114 131 C110 130 105 130 102 131 L102 148 C106 149 111 149 114 147 Z" {...mProps("abs")} />
              <path d="M86 151 C90 150 95 150 98 151 L98 179 C91 176 87 167 86 151 Z" {...mProps("abs")} />
              <path d="M114 151 C110 150 105 150 102 151 L102 179 C109 176 113 167 114 151 Z" {...mProps("abs")} />

              {/* QUADS (Sculpted teardrop anterior thighs) */}
              <path d="M74 176 C81 182 88 190 95 198 C97 224 95 250 92 268 C85 270 78 269 75 264 C69 239 69 205 74 176 Z" {...mProps("quads")} />
              <path d="M126 176 C119 182 112 190 105 198 C103 224 105 250 108 268 C115 270 122 269 125 264 C131 239 131 205 126 176 Z" {...mProps("quads")} />

              {/* CALVES (Sculpted lower legs) */}
              <path d="M78 286 C83 284 90 285 94 289 C96 312 95 335 93 354 C89 356 84 355 81 350 C76 330 75 307 78 286 Z" {...mProps("calves")} />
              <path d="M122 286 C117 284 110 285 106 289 C104 312 105 335 107 354 C111 356 116 355 119 350 C124 330 125 307 122 286 Z" {...mProps("calves")} />

              {/* Subtle 3D specular shading overlay */}
              <path d={SILHOUETTE_PATH} fill={"url(#" + shadeGradId + ")"} pointerEvents="none" />
            </svg>
            <div className="anatomy-caption">FRONT</div>
          </div>

          {/* ── BACK SCULPTED ANATOMY ── */}
          <div className="anatomy-col">
            <svg viewBox="0 0 200 390" height={svgHeight} className="anatomy-svg" role="img" aria-label="Back human anatomy">
              <defs>
                <linearGradient id={bodyGradId + "_b"} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--anat-grad-hi)" />
                  <stop offset="55%" stopColor="var(--anat-base)" />
                  <stop offset="100%" stopColor="var(--anat-grad-lo)" />
                </linearGradient>
              </defs>

              {/* Sculpted Continuous Base Figure */}
              <path d={SILHOUETTE_PATH} fill={"url(#" + bodyGradId + "_b)"} stroke="var(--anat-outline)" strokeWidth="1.4" strokeLinejoin="round" />

              {/* TRAPS (Upper & mid diamond trapezius) */}
              <path d="M91 55 C95 53 105 53 109 55 C118 62 127 67 132 74 C121 86 110 98 100 112 C90 98 79 86 68 74 C73 67 82 62 91 55 Z" {...mProps("traps")} />

              {/* SIDE DELTS (Outer rim) */}
              <path d="M62 72 C51 77 45 88 45 103 C49 102 52 99 54 94 C55 84 60 77 65 73 Z" {...mProps("side_delts")} />
              <path d="M138 72 C149 77 155 88 155 103 C151 102 148 99 146 94 C145 84 140 77 135 73 Z" {...mProps("side_delts")} />

              {/* REAR DELTS */}
              <path d="M67 74 C58 79 54 90 55 103 C62 103 69 98 72 89 C73 83 72 78 67 74 Z" {...mProps("rear_delts")} />
              <path d="M133 74 C142 79 146 90 145 103 C138 103 131 98 128 89 C127 83 128 78 133 74 Z" {...mProps("rear_delts")} />

              {/* UPPER BACK (Infraspinatus / Rhomboids) */}
              <path d="M74 82 C83 94 92 105 98 115 L98 131 C86 128 76 122 71 114 C69 102 70 91 74 82 Z" {...mProps("upper_back")} />
              <path d="M126 82 C117 94 108 105 102 115 L102 131 C114 128 124 122 129 114 C131 102 130 91 126 82 Z" {...mProps("upper_back")} />

              {/* LATS (V-taper wings) */}
              <path d="M70 112 C76 121 83 129 88 134 C88 148 86 162 83 171 C77 167 73 160 72 150 C69 136 68 123 70 112 Z" {...mProps("lats")} />
              <path d="M130 112 C124 121 117 129 112 134 C112 148 114 162 117 171 C123 167 127 160 128 150 C131 136 132 123 130 112 Z" {...mProps("lats")} />

              {/* LOWER BACK (Lumbar Erectors) */}
              <path d="M89 133 C95 131 105 131 111 133 C113 148 112 163 108 174 C103 176 97 176 92 174 C88 163 87 148 89 133 Z" {...mProps("lower_back")} />

              {/* TRICEPS (Sculpted horseshoe posterior arm) */}
              <path d="M46 105 C51 104 57 104 61 107 C61 123 56 136 51 145 C45 144 41 140 41 134 C42 123 44 113 46 105 Z" {...mProps("triceps")} />
              <path d="M154 105 C149 104 143 104 139 107 C139 123 144 136 149 145 C155 144 159 140 159 134 C158 123 156 113 154 105 Z" {...mProps("triceps")} />

              {/* FOREARMS */}
              <path d="M41 146 C46 146 51 148 52 153 C49 167 44 179 40 190 C36 190 32 187 31 182 C33 169 37 157 41 146 Z" {...mProps("forearms")} />
              <path d="M159 146 C154 146 149 148 148 153 C151 167 156 179 160 190 C164 190 168 187 169 182 C167 169 163 157 159 146 Z" {...mProps("forearms")} />

              {/* GLUTES (Sculpted rounded gluteus maximus) */}
              <path d="M75 174 C82 175 91 177 98 180 L98 216 C86 221 73 216 70 203 C69 191 71 181 75 174 Z" {...mProps("glutes")} />
              <path d="M125 174 C118 175 109 177 102 180 L102 216 C114 221 127 216 130 203 C131 191 129 181 125 174 Z" {...mProps("glutes")} />

              {/* HAMSTRINGS (Posterior thigh contours) */}
              <path d="M72 214 C80 220 90 221 97 218 C96 238 94 256 91 270 C84 271 78 269 75 264 C71 248 70 231 72 214 Z" {...mProps("hamstrings")} />
              <path d="M128 214 C120 220 110 221 103 218 C104 238 106 256 109 270 C116 271 122 269 125 264 C129 248 130 231 128 214 Z" {...mProps("hamstrings")} />

              {/* CALVES (Sculpted gastrocnemius & Achilles taper) */}
              <path d="M78 286 C83 283 91 285 95 290 C97 312 95 335 93 354 C89 356 84 355 81 350 C75 331 74 307 78 286 Z" {...mProps("calves")} />
              <path d="M122 286 C117 283 109 285 105 290 C103 312 105 335 107 354 C111 356 116 355 119 350 C125 331 126 307 122 286 Z" {...mProps("calves")} />

              <path d={SILHOUETTE_PATH} fill={"url(#" + shadeGradId + ")"} pointerEvents="none" />
            </svg>
            <div className="anatomy-caption">BACK</div>
          </div>
        </div>

        {/* Exercise Mode Muscle Pills */}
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

        {/* Heatmap Mode Intensity Legend */}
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
