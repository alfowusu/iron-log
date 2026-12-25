// Personal Trainer — Crisp SVG Icons, Activity Rings & Modern Athletic Movement Illustrations
(function (root) {
  var PT = root.PT = root.PT || {};

  function svgProps(size, cls) {
    return {
      width: size || 20,
      height: size || 20,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: cls || undefined,
      "aria-hidden": "true"
    };
  }

  var Icons = {
    Today: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <circle cx="12" cy="12" r="9" />
          <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none" />
        </svg>
      );
    },
    Plan: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    },
    Progress: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <polyline points="3 17 9 11 13 15 21 7" />
          <polyline points="15 7 21 7 21 13" />
        </svg>
      );
    },
    Coach: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    },
    Dumbbell: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11" />
        </svg>
      );
    },
    Home: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        </svg>
      );
    },
    Play: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none" />
        </svg>
      );
    },
    Check: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    },
    Swap: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <polyline points="17 2 21 6 17 10" />
          <path d="M3 11V9a4 4 0 0 1 4-4h14" />
          <polyline points="7 22 3 18 7 14" />
          <path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </svg>
      );
    },
    Alert: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      );
    },
    Clock: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14" />
        </svg>
      );
    },
    Flame: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M12 2c.5 3.5-2 5.5-2 8.5a4 4 0 0 0 8 0c0-3-2-5-2-7.5 2.5 1.5 5 4.5 5 8.5a9 9 0 0 1-18 0c0-4.5 3.5-7.5 9-9.5z" />
        </svg>
      );
    },
    Heart: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      );
    },
    Trophy: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      );
    },
    Sun: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      );
    },
    Moon: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      );
    },
    ChevronRight: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <polyline points="9 18 15 12 9 6" />
        </svg>
      );
    },
    ChevronLeft: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <polyline points="15 18 9 12 15 6" />
        </svg>
      );
    },
    List: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <circle cx="4" cy="6" r="1" fill="currentColor" />
          <circle cx="4" cy="12" r="1" fill="currentColor" />
          <circle cx="4" cy="18" r="1" fill="currentColor" />
        </svg>
      );
    },
    Close: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      );
    },
    Download: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      );
    },
    Upload: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      );
    },
    Sparkle: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z" />
        </svg>
      );
    }
  };

  // Vibrant SVG Circular Progress Ring (Apple Fitness / Gentler Streak inspired)
  function MomentumRing(props) {
    var done = props.done || 0;
    var target = Math.max(1, props.target || 3);
    var size = props.size || 72;
    var strokeW = props.strokeWidth || 8;
    var r = (size - strokeW) / 2;
    var circ = 2 * Math.PI * r;
    var pct = Math.min(1, done / target);
    var offset = circ * (1 - (pct === 0 ? 0.04 : pct));
    var gradId = "ringGrad_" + (props.id || "main");

    return (
      <div style={{ position: "relative", width: size + "px", height: size + "px", flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={"0 0 " + size + " " + size} style={{ transform: "rotate(-90deg)" }}>
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF5A1F" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke="var(--surface-2)" strokeWidth={strokeW}
          />
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke={"url(#" + gradId + ")"} strokeWidth={strokeW}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.4s ease" }}
          />
        </svg>
        <div style={{
          position: "absolute", inset: 0, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", lineHeight: 1
        }}>
          <span className="tabular" style={{ fontSize: "19px", fontWeight: 800, color: "var(--text)" }}>
            {done}<span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-3)" }}>/{target}</span>
          </span>
        </div>
      </div>
    );
  }

  // Polished Modern Athletic Vector Illustration (bold rounded silhouette + vibrant active muscle/motion accents)
  function MovementVisual(props) {
    var type = props.type || "squat";
    var accent = "#FF5A1F";
    var secondary = "#2563EB";
    var emerald = "#10B981";
    var body = "var(--text)";

    var scenes = {
      squat: (
        <g>
          <ellipse cx="44" cy="64" rx="28" ry="4" fill="var(--surface-3)" opacity="0.7" />
          <circle cx="42" cy="15" r="6" fill={body} />
          <path d="M40 23 L35 40 L51 45 L48 61" stroke={body} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M35 40 L27 49 L31 61" stroke={body} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
          <path d="M39 27 L50 32" stroke={accent} strokeWidth="5.5" strokeLinecap="round" />
          <rect x="48" y="27" width="8" height="11" rx="3" fill={accent} />
          <path d="M68 20 L68 48 M63 43 L68 48 L73 43" stroke={emerald} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      hinge: (
        <g>
          <ellipse cx="44" cy="64" rx="28" ry="4" fill="var(--surface-3)" opacity="0.7" />
          <circle cx="60" cy="22" r="6" fill={body} />
          <path d="M54 27 L32 35 L38 61" stroke={body} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M48 30 L47 49" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <rect x="42" y="48" width="10" height="7" rx="3" fill={accent} />
          <path d="M24 31 L14 31 M18 27 L14 31 L18 35" stroke={secondary} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      press: (
        <g>
          <rect x="14" y="49" width="58" height="6" rx="3" fill="var(--surface-3)" />
          <circle cx="25" cy="40" r="5.5" fill={body} />
          <path d="M31 43 L56 43 L64 60" stroke={body} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M39 42 L39 20" stroke={accent} strokeWidth="5.5" strokeLinecap="round" />
          <rect x="30" y="14" width="18" height="7" rx="3.5" fill={accent} />
          <path d="M62 32 L62 15 M58 19 L62 15 L66 19" stroke={emerald} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      row: (
        <g>
          <ellipse cx="44" cy="64" rx="28" ry="4" fill="var(--surface-3)" opacity="0.7" />
          <circle cx="30" cy="19" r="5.5" fill={body} />
          <path d="M30 26 L28 45 L51 45 L54 61" stroke={body} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M30 33 L54 33" stroke={secondary} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M72 33 L59 33 M63 29 L59 33 L63 37" stroke={accent} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      pulldown: (
        <g>
          <rect x="18" y="10" width="52" height="5" rx="2.5" fill={secondary} />
          <circle cx="44" cy="26" r="5.5" fill={body} />
          <path d="M44 33 L44 51 L58 51 L58 62" stroke={body} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 35 L29 25 L29 14 M44 35 L59 25 L59 14" stroke={accent} strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 21 L16 37 M12 33 L16 37 L20 33" stroke={emerald} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      lunge: (
        <g>
          <ellipse cx="44" cy="64" rx="30" ry="4" fill="var(--surface-3)" opacity="0.7" />
          <circle cx="43" cy="15" r="5.5" fill={body} />
          <path d="M43 22 L43 40 L59 44 L59 61" stroke={body} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M43 40 L28 53 L19 61" stroke={body} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
          <path d="M43 27 L43 40" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <circle cx="43" cy="43" r="4" fill={accent} />
        </g>
      ),
      pushup: (
        <g>
          <ellipse cx="44" cy="61" rx="32" ry="4" fill="var(--surface-3)" opacity="0.7" />
          <circle cx="64" cy="30" r="5.5" fill={body} />
          <path d="M58 34 L18 55" stroke={body} strokeWidth="6.5" strokeLinecap="round" />
          <path d="M54 37 L54 58" stroke={accent} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M72 38 L72 52 M68 48 L72 52 L76 48" stroke={emerald} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      plank: (
        <g>
          <ellipse cx="44" cy="61" rx="32" ry="4" fill="var(--surface-3)" opacity="0.7" />
          <circle cx="65" cy="40" r="5.5" fill={body} />
          <path d="M59 42 L18 50" stroke={body} strokeWidth="6.5" strokeLinecap="round" />
          <path d="M55 43 L55 57 L65 57" stroke={emerald} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      carry: (
        <g>
          <ellipse cx="44" cy="64" rx="26" ry="4" fill="var(--surface-3)" opacity="0.7" />
          <circle cx="44" cy="14" r="5.5" fill={body} />
          <path d="M44 21 L44 41 L52 61 M44 41 L36 61" stroke={body} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 25 L34 44 M52 25 L54 44" stroke={accent} strokeWidth="4.8" strokeLinecap="round" />
          <rect x="29" y="43" width="9" height="6" rx="2.5" fill={accent} />
          <rect x="50" y="43" width="9" height="6" rx="2.5" fill={accent} />
        </g>
      ),
      cardio: (
        <g>
          <path d="M12 40 L26 40 L34 20 L44 54 L54 28 L61 40 L76 40" stroke={emerald} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="44" cy="54" r="4" fill={accent} />
        </g>
      )
    };

    return (
      <div style={{
        width: "92px", height: "74px", borderRadius: "16px",
        background: "linear-gradient(145deg, var(--accent-soft) 0%, var(--cobalt-soft) 100%)",
        border: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        boxShadow: "var(--shadow-sm)"
      }}>
        <svg width="88" height="70" viewBox="0 0 88 70" fill="none" aria-hidden="true">
          {scenes[type] || scenes.squat}
        </svg>
      </div>
    );
  }

  PT.Icons = Icons;
  PT.MomentumRing = MomentumRing;
  PT.MovementVisual = MovementVisual;
})(typeof window !== "undefined" ? window : globalThis);
