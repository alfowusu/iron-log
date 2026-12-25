// Personal Trainer — Hevy-Style Interactive Front + Back Human Anatomy SVG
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
    var heatmap = props.heatmap || null; // result.muscles map
    var selectedMuscle = props.selectedMuscle || null;
    var onSelectMuscle = props.onSelectMuscle || null;
    var compact = !!props.compact;
    var showPills = props.showPills !== false;
    var MUSCLE_GROUPS = PT.MUSCLE_GROUPS || {};

    function getFill(muscleId) {
      if (mode === "heatmap" && heatmap && heatmap[muscleId]) {
        return HEAT_FILL[heatmap[muscleId].level || 0] || HEAT_FILL[0];
      }
      if (primary.indexOf(muscleId) >= 0) return "#FF5A1F";
      if (secondary.indexOf(muscleId) >= 0) return "#60A5FA";
      return "var(--anat-muscle-idle)";
    }

    function getOpacity(muscleId) {
      if (selectedMuscle && selectedMuscle !== muscleId && mode === "heatmap") return 0.72;
      return 1;
    }

    function mProps(muscleId) {
      var isSelected = selectedMuscle === muscleId;
      var interactive = typeof onSelectMuscle === "function";
      return {
        fill: getFill(muscleId),
        fillOpacity: getOpacity(muscleId),
        stroke: isSelected ? "var(--text)" : "var(--anat-stroke)",
        strokeWidth: isSelected ? 2 : 1.15,
        strokeLinejoin: "round",
        style: interactive ? { cursor: "pointer", transition: "fill 0.25s ease, fill-opacity 0.2s ease" } : { transition: "fill 0.25s ease" },
        "data-muscle": muscleId,
        onClick: interactive ? function () { onSelectMuscle(isSelected ? null : muscleId); } : undefined
      };
    }

    var svgHeight = compact ? 196 : 252;

    return (
      <div className="anatomy-wrap" data-testid={mode === "heatmap" ? "anatomy-heatmap" : "anatomy-exercise"}>
        <div className="anatomy-figures">
          {/* ── FRONT VIEW ── */}
          <div className="anatomy-col">
            <svg viewBox="0 0 180 340" height={svgHeight} className="anatomy-svg" role="img" aria-label="Front human anatomy">
              {/* Head, Neck, Hands, Feet Base Silhouette */}
              <g fill="var(--anat-base)" stroke="var(--anat-outline)" strokeWidth="1.2">
                {/* Head */}
                <ellipse cx="90" cy="24" rx="14.5" ry="18" />
                {/* Neck */}
                <path d="M81 40 L81 53 L99 53 L99 40 Z" />
                {/* Pelvis / Groin connector */}
                <path d="M68 158 L112 158 L104 182 L90 188 L76 182 Z" />
                {/* Knees */}
                <ellipse cx="75" cy="244" rx="9" ry="7" />
                <ellipse cx="105" cy="244" rx="9" ry="7" />
                {/* Hands */}
                <ellipse cx="26" cy="182" rx="6.5" ry="10.5" transform="rotate(8 26 182)" />
                <ellipse cx="154" cy="182" rx="6.5" ry="10.5" transform="rotate(-8 154 182)" />
                {/* Feet */}
                <path d="M66 318 Q64 330 74 332 Q83 332 82 318 Z" />
                <path d="M98 318 Q97 332 106 332 Q116 330 114 318 Z" />
              </g>

              {/* TRAPS (Front) */}
              <path d="M81 48 L62 58 L70 64 L84 56 Z" {...mProps("traps")} />
              <path d="M99 48 L118 58 L110 64 L96 56 Z" {...mProps("traps")} />

              {/* SIDE DELTS (Front outer shoulder) */}
              <path d="M58 59 Q43 65 42 84 L51 86 Q53 71 63 65 Z" {...mProps("side_delts")} />
              <path d="M122 59 Q137 65 138 84 L129 86 Q127 71 117 65 Z" {...mProps("side_delts")} />

              {/* FRONT DELTS */}
              <path d="M63 60 Q52 67 51 85 L62 86 Q66 72 71 64 Z" {...mProps("front_delts")} />
              <path d="M117 60 Q128 67 129 85 L118 86 Q114 72 109 64 Z" {...mProps("front_delts")} />

              {/* CHEST (Pectoralis Major) */}
              <path d="M64 64 L88 64 L88 94 Q75 98 63 90 Q60 76 64 64 Z" {...mProps("chest")} />
              <path d="M116 64 L92 64 L92 94 Q105 98 117 90 Q120 76 116 64 Z" {...mProps("chest")} />

              {/* BICEPS */}
              <path d="M43 86 L58 88 Q57 110 51 128 L39 125 Q39 105 43 86 Z" {...mProps("biceps")} />
              <path d="M137 86 L122 88 Q123 110 129 128 L141 125 Q141 105 137 86 Z" {...mProps("biceps")} />

              {/* FOREARMS */}
              <path d="M39 128 L50 130 L34 171 L24 169 Q28 148 39 128 Z" {...mProps("forearms")} />
              <path d="M141 128 L130 130 L146 171 L156 169 Q152 148 141 128 Z" {...mProps("forearms")} />

              {/* OBLIQUES */}
              <path d="M64 95 L74 98 L75 154 L66 154 Q62 125 64 95 Z" {...mProps("obliques")} />
              <path d="M116 95 L106 98 L105 154 L114 154 Q118 125 116 95 Z" {...mProps("obliques")} />

              {/* ABS (Sculpted 3-row rectus abdominis) */}
              <rect x="77" y="98" width="11.5" height="16" rx="3.5" {...mProps("abs")} />
              <rect x="91.5" y="98" width="11.5" height="16" rx="3.5" {...mProps("abs")} />
              <rect x="77" y="117" width="11.5" height="16" rx="3.5" {...mProps("abs")} />
              <rect x="91.5" y="117" width="11.5" height="16" rx="3.5" {...mProps("abs")} />
              <path d="M77.5 136 L88.5 136 L88.5 158 Q80 156 77.5 147 Z" {...mProps("abs")} />
              <path d="M102.5 136 L91.5 136 L91.5 158 Q100 156 102.5 147 Z" {...mProps("abs")} />

              {/* QUADS */}
              <path d="M65 162 Q58 202 64 238 L84 238 Q88 205 87 183 L74 162 Z" {...mProps("quads")} />
              <path d="M115 162 Q122 202 116 238 L96 238 Q92 205 93 183 L106 162 Z" {...mProps("quads")} />

              {/* CALVES (Front lower leg) */}
              <path d="M65 251 Q60 280 68 317 L80 317 Q85 282 83 251 Z" {...mProps("calves")} />
              <path d="M115 251 Q120 280 112 317 L100 317 Q95 282 97 251 Z" {...mProps("calves")} />
            </svg>
            <div className="anatomy-caption">FRONT</div>
          </div>

          {/* ── BACK VIEW ── */}
          <div className="anatomy-col">
            <svg viewBox="0 0 180 340" height={svgHeight} className="anatomy-svg" role="img" aria-label="Back human anatomy">
              {/* Head, Neck, Hands, Feet Base Silhouette */}
              <g fill="var(--anat-base)" stroke="var(--anat-outline)" strokeWidth="1.2">
                <ellipse cx="90" cy="24" rx="14.5" ry="18" />
                <path d="M81 40 L81 51 L99 51 L99 40 Z" />
                {/* Back of knees */}
                <ellipse cx="75" cy="244" rx="9" ry="7" />
                <ellipse cx="105" cy="244" rx="9" ry="7" />
                {/* Hands */}
                <ellipse cx="26" cy="182" rx="6.5" ry="10.5" transform="rotate(8 26 182)" />
                <ellipse cx="154" cy="182" rx="6.5" ry="10.5" transform="rotate(-8 154 182)" />
                {/* Heels / Feet */}
                <path d="M66 318 Q64 330 74 332 Q83 332 82 318 Z" />
                <path d="M98 318 Q97 332 106 332 Q116 330 114 318 Z" />
              </g>

              {/* TRAPS (Back diamond) */}
              <path d="M81 48 L99 48 L116 61 L90 92 L64 61 Z" {...mProps("traps")} />

              {/* SIDE DELTS (Outer rim) */}
              <path d="M58 59 Q43 65 42 84 L50 86 Q52 71 61 65 Z" {...mProps("side_delts")} />
              <path d="M122 59 Q137 65 138 84 L130 86 Q128 71 119 65 Z" {...mProps("side_delts")} />

              {/* REAR DELTS */}
              <path d="M62 61 Q51 67 50 86 L63 86 Q67 74 68 65 Z" {...mProps("rear_delts")} />
              <path d="M118 61 Q129 67 130 86 L117 86 Q113 74 112 65 Z" {...mProps("rear_delts")} />

              {/* UPPER BACK (Rhomboids / Mid-Back) */}
              <path d="M68 67 L89 92 L89 108 L65 102 Q64 84 68 67 Z" {...mProps("upper_back")} />
              <path d="M112 67 L91 92 L91 108 L115 102 Q116 84 112 67 Z" {...mProps("upper_back")} />

              {/* LATS (V-taper wings) */}
              <path d="M62 90 L74 106 L78 144 L67 146 Q59 120 62 90 Z" {...mProps("lats")} />
              <path d="M118 90 L106 106 L102 144 L113 146 Q121 120 118 90 Z" {...mProps("lats")} />

              {/* LOWER BACK (Erectors) */}
              <path d="M77 110 L103 110 L100 152 L80 152 Z" {...mProps("lower_back")} />

              {/* TRICEPS */}
              <path d="M43 87 L58 89 Q58 112 51 129 L39 126 Q38 106 43 87 Z" {...mProps("triceps")} />
              <path d="M137 87 L122 89 Q122 112 129 129 L141 126 Q142 106 137 87 Z" {...mProps("triceps")} />

              {/* FOREARMS */}
              <path d="M39 129 L50 131 L34 171 L24 169 Q28 148 39 129 Z" {...mProps("forearms")} />
              <path d="M141 129 L130 131 L146 171 L156 169 Q152 148 141 129 Z" {...mProps("forearms")} />

              {/* GLUTES */}
              <path d="M67 154 L89 154 L89 190 Q74 195 65 182 Q62 167 67 154 Z" {...mProps("glutes")} />
              <path d="M113 154 L91 154 L91 190 Q106 195 115 182 Q118 167 113 154 Z" {...mProps("glutes")} />

              {/* HAMSTRINGS */}
              <path d="M65 187 Q61 214 66 238 L85 238 Q88 214 88 192 Z" {...mProps("hamstrings")} />
              <path d="M115 187 Q119 214 114 238 L95 238 Q92 214 92 192 Z" {...mProps("hamstrings")} />

              {/* CALVES (Back gastrocnemius) */}
              <path d="M65 251 Q59 278 68 317 L80 317 Q86 280 83 251 Z" {...mProps("calves")} />
              <path d="M115 251 Q121 278 112 317 L100 317 Q94 280 97 251 Z" {...mProps("calves")} />
            </svg>
            <div className="anatomy-caption">BACK</div>
          </div>
        </div>

        {/* Exercise Mode Legend & Muscle Pills */}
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
                  <span className="muscle-dot" style={{ background: "#60A5FA" }} />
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

  PT.AnatomyMap = AnatomyMap;
})(typeof window !== "undefined" ? window : globalThis);
