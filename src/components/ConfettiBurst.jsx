// Personal Trainer — Real Canvas Confetti Burst + Gentle Web Audio Rest Chime
(function (root) {
  var PT = root.PT = root.PT || {};

  var COLORS = ["#FF5A1F", "#FF9642", "#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#38BDF8"];

  function ConfettiBurst(props) {
    var active = props.active !== false;
    var canvasRef = React.useRef(null);

    React.useEffect(function () {
      if (!active) return;
      if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      var canvas = canvasRef.current;
      if (!canvas) return;
      var ctx = canvas.getContext("2d");
      if (!ctx) return;

      var w = canvas.width = window.innerWidth || 390;
      var h = canvas.height = window.innerHeight || 844;

      var particles = [];
      for (var i = 0; i < 85; i++) {
        var angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
        var speed = 5 + Math.random() * 9.5;
        particles.push({
          x: w * (0.25 + Math.random() * 0.5),
          y: h * 0.22 + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 5 + Math.random() * 6,
          color: COLORS[i % COLORS.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          shape: i % 3 === 0 ? "circle" : "rect",
          alpha: 1
        });
      }

      var rafId = null;
      var start = Date.now();
      var duration = 2600;

      function tick() {
        var elapsed = Date.now() - start;
        ctx.clearRect(0, 0, w, h);
        var fade = elapsed > 1700 ? Math.max(0, 1 - (elapsed - 1700) / 900) : 1;
        particles.forEach(function (p) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.26; // gravity
          p.vx *= 0.988;
          p.rot += p.vrot;
          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          if (p.shape === "circle") {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
          }
          ctx.restore();
        });
        if (elapsed < duration) {
          rafId = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, w, h);
        }
      }
      rafId = requestAnimationFrame(tick);
      return function () { if (rafId) cancelAnimationFrame(rafId); };
    }, [active]);

    if (!active) return null;
    return (
      <canvas
        ref={canvasRef}
        data-testid="confetti-canvas"
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          pointerEvents: "none",
          zIndex: 999
        }}
      />
    );
  }

  // Gentle two-tone Web Audio chime when rest timer finishes
  function playRestChime() {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var now = ctx.currentTime;
      [587.33, 880].forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.36);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.38);
      });
      setTimeout(function () { try { ctx.close(); } catch (e) {} }, 900);
    } catch (e) {}
  }

  PT.ConfettiBurst = ConfettiBurst;
  PT.playRestChime = playRestChime;
})(typeof window !== "undefined" ? window : globalThis);
