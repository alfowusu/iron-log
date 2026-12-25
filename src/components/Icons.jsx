// Personal Trainer — Crisp Inline SVG Icon Set & Movement Pattern Visuals
(function (root) {
  var PT = root.PT = root.PT || {};

  function svgProps(size, cls) {
    return {
      width: size || 20,
      height: size || 20,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.9,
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
    Plus: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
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
    Bolt: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    },
    Shield: function (p) {
      return (
        <svg {...svgProps(p.size)}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    }
  };

  // Minimal anatomical/posture form diagram for active exercise cards
  function MovementVisual(props) {
    var type = props.type || "squat";
    var accent = "#F97316";
    var stroke = "#E4E4E7";
    var muted = "#3F3F46";

    var paths = {
      squat: (
        <g>
          <line x1="14" y1="54" x2="66" y2="54" stroke={muted} strokeWidth="2" />
          <circle cx="38" cy="14" r="5" stroke={stroke} strokeWidth="2.2" />
          <path d="M38 19 L34 33 L46 39 L44 53" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M34 33 L27 42 L31 53" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 24 L46 28" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M56 18 L56 44 M52 40 L56 44 L60 40" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      hinge: (
        <g>
          <line x1="12" y1="54" x2="68" y2="54" stroke={muted} strokeWidth="2" />
          <circle cx="52" cy="18" r="5" stroke={stroke} strokeWidth="2.2" />
          <path d="M48 22 L30 30 L34 53" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 24 L43 41" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="43" cy="44" r="3" fill={accent} />
          <path d="M22 24 L15 24 M18 21 L15 24 L18 27" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      press: (
        <g>
          <line x1="14" y1="46" x2="64" y2="46" stroke={muted} strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="38" r="4.5" stroke={stroke} strokeWidth="2.2" />
          <path d="M29 40 L52 40 L58 53" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M35 40 L35 18" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="28" y1="18" x2="42" y2="18" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <path d="M52 28 L52 14 M49 17 L52 14 L55 17" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      row: (
        <g>
          <line x1="12" y1="54" x2="68" y2="54" stroke={muted} strokeWidth="2" />
          <circle cx="28" cy="18" r="4.5" stroke={stroke} strokeWidth="2.2" />
          <path d="M28 23 L26 40 L48 40 L50 53" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M28 29 L48 29" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M58 29 L48 29 M52 26 L48 29 L52 32" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      pulldown: (
        <g>
          <line x1="18" y1="12" x2="62" y2="12" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="40" cy="24" r="4.5" stroke={stroke} strokeWidth="2.2" />
          <path d="M40 29 L40 46 L52 46 L52 55" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 31 L27 22 L27 12 M40 31 L53 22 L53 12" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 18 L16 32 M13 29 L16 32 L19 29" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      lunge: (
        <g>
          <line x1="12" y1="54" x2="68" y2="54" stroke={muted} strokeWidth="2" />
          <circle cx="38" cy="14" r="4.5" stroke={stroke} strokeWidth="2.2" />
          <path d="M38 19 L38 35 L52 39 L52 53" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M38 35 L25 46 L18 53" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M38 24 L38 34" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ),
      pushup: (
        <g>
          <line x1="10" y1="52" x2="70" y2="52" stroke={muted} strokeWidth="2" />
          <circle cx="56" cy="28" r="4.5" stroke={stroke} strokeWidth="2.2" />
          <path d="M52 32 L18 48" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M49 34 L49 51" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M62 36 L62 46 M59 43 L62 46 L65 43" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      plank: (
        <g>
          <line x1="10" y1="52" x2="70" y2="52" stroke={muted} strokeWidth="2" />
          <circle cx="58" cy="36" r="4.5" stroke={stroke} strokeWidth="2.2" />
          <path d="M53 38 L18 44" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M50 39 L50 50 L58 50" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
      carry: (
        <g>
          <line x1="14" y1="54" x2="66" y2="54" stroke={muted} strokeWidth="2" />
          <circle cx="40" cy="13" r="4.5" stroke={stroke} strokeWidth="2.2" />
          <path d="M40 18 L40 36 L47 53 M40 36 L33 53" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M35 22 L33 38 M45 22 L47 38" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="33" cy="40" r="2.6" fill={accent} />
          <circle cx="47" cy="40" r="2.6" fill={accent} />
        </g>
      ),
      cardio: (
        <g>
          <path d="M12 36 L24 36 L30 22 L38 46 L46 28 L52 36 L68 36" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )
    };

    return (
      <div style={{
        width: "76px", height: "64px", borderRadius: "12px",
        background: "var(--surface-2)", border: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
      }}>
        <svg width="72" height="60" viewBox="0 0 80 64" fill="none" aria-hidden="true">
          {paths[type] || paths.squat}
        </svg>
      </div>
    );
  }

  PT.Icons = Icons;
  PT.MovementVisual = MovementVisual;
})(typeof window !== "undefined" ? window : globalThis);
