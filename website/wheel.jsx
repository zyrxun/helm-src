/* Helm — wheel mark, inline SVG component
 * Renders the 8-spoke ship's wheel. Color and state set via props
 * so the same component covers idle (gold), running (green), and
 * any size.
 *
 * Construction (viewBox 0 0 64 64, center 32,32 — all coordinates
 * computed from fixed radii at exact angles, nothing eyeballed):
 *   - rim band        circle r 22.0, stroke 3.4  (band spans r 20.3–23.7)
 *   - inner accent    circle r 18.4, stroke 1.4  (double-line rim depth)
 *   - 8 spokes        shafts r 7.0→22.0, stroke 2.4 (ends tucked under
 *                     hub disc and rim band, so joints are always clean)
 *   - 8 handles       pegs r 22.3→27.8, stroke 3.4, round caps — each
 *                     spoke exits the rim as a handle and reads as a
 *                     rounded peg from r 23.7 out to r 29.5
 *   - hub             solid disc r 8.2, stroke 2.2 (outer edge 9.3)
 *   - bolt ring       6 bolts r 1.15 on a r 5.0 bolt circle at
 *                     30°+60°k (rendered at size ≥ 48 so small renders
 *                     stay crisp instead of aliasing into noise)
 *   - axle            center dot r 2.6
 * Spokes sit at exact 45° intervals: 0°, 45°, …, 315°.
 */

function HelmWheel({ size = 24, state = "idle", spin = "none", className = "", style = {} }) {
  // state: 'idle' (gold) | 'running' (green) | 'dark' (abyss)
  // spin:  'none' | 'slow' | 'fast'
  const palette = state === "running"
    ? { stroke: "var(--helm-green)", hubFill: "var(--helm-green-hub)" }
    : state === "dark"
      ? { stroke: "var(--helm-abyss)", hubFill: "var(--helm-chalk)" }
      : { stroke: "var(--helm-gold)", hubFill: "var(--helm-abyss)" };

  const spinClass =
    spin === "fast" ? "helm-spin-fast"
    : spin === "slow" ? "helm-spin-slow"
    : "";

  // Exact polar placement: [x, y] for radius r at angle deg, 3-decimal grid.
  const pt = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [(32 + r * Math.cos(a)).toFixed(3), (32 + r * Math.sin(a)).toFixed(3)];
  };

  // 8 spokes at perfect 45° intervals; each is a shaft (under the hub and
  // rim) plus a handle peg that emerges beyond the rim.
  const spokes = [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
    const shaft = { x1: pt(7.0, deg), x2: pt(22.0, deg) };
    const handle = { x1: pt(22.3, deg), x2: pt(27.2, deg) };
    return { deg, shaft, handle };
  });

  // 6-bolt ring on the hub face, offset 30° so no bolt sits under a spoke.
  const bolts = [30, 90, 150, 210, 270, 330].map((deg) => {
    const [cx, cy] = pt(5.0, deg);
    return { cx, cy };
  });

  const detailed = size >= 48;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`${spinClass} ${className}`.trim()}
      style={{ display: "block", ...style }}
      aria-hidden="true"
    >
      {/* Inner accent ring (double-line rim depth, under the spokes) */}
      <circle cx="32" cy="32" r="18.4" fill="none" stroke={palette.stroke} strokeWidth="1.4" />

      {/* Spoke shafts + handle pegs */}
      {spokes.map(({ deg, shaft, handle }) => (
        <g key={deg}>
          <line
            x1={shaft.x1[0]} y1={shaft.x1[1]}
            x2={shaft.x2[0]} y2={shaft.x2[1]}
            stroke={palette.stroke} strokeWidth="2.4"
          />
          <line
            x1={handle.x1[0]} y1={handle.x1[1]}
            x2={handle.x2[0]} y2={handle.x2[1]}
            stroke={palette.stroke} strokeWidth="3.4" strokeLinecap="round"
          />
        </g>
      ))}

      {/* Rim band (drawn over the spoke ends for clean joints) */}
      <circle cx="32" cy="32" r="22" fill="none" stroke={palette.stroke} strokeWidth="3.4" />

      {/* Solid hub + bolt ring + axle */}
      <circle cx="32" cy="32" r="8.2" fill={palette.hubFill} stroke={palette.stroke} strokeWidth="2.2" />
      {detailed && bolts.map(({ cx, cy }, i) => (
        <circle key={i} cx={cx} cy={cy} r="1.15" fill={palette.stroke} />
      ))}
      <circle cx="32" cy="32" r="2.6" fill={palette.stroke} />
    </svg>
  );
}

/* Custom UI glyphs — drawn to match the wheel's geometry
 *  - 1.5px stroke, round caps, no fills
 *  - currentColor so they take parent color
 */
function Glyph({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };
  switch (name) {
    case "download":
      return (
        <svg {...common} aria-hidden="true">
          <path d="M12 4v11" />
          <path d="M7 11l5 5 5-5" />
          <path d="M5 20h14" />
        </svg>
      );
    case "arrow-right":
      return (
        <svg {...common} aria-hidden="true">
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </svg>
      );
    case "menubar":
      return (
        <svg {...common} aria-hidden="true">
          <rect x="3" y="4" width="18" height="4" rx="1" />
          <path d="M7 6h.01M11 6h.01" />
          <rect x="3" y="11" width="18" height="9" rx="2" />
        </svg>
      );
    case "stack":
      return (
        <svg {...common} aria-hidden="true">
          <path d="M12 3l9 5-9 5-9-5 9-5z" />
          <path d="M3 13l9 5 9-5" />
          <path d="M3 18l9 5 9-5" />
        </svg>
      );
    case "lock":
      return (
        <svg {...common} aria-hidden="true">
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V8a4 4 0 018 0v3" />
        </svg>
      );
    case "wheel":
      return (
        <svg {...common} aria-hidden="true" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="38" />
          <circle cx="50" cy="50" r="9" />
          <line x1="50" y1="12" x2="50" y2="88" />
          <line x1="12" y1="50" x2="88" y2="50" />
          <line x1="23" y1="23" x2="77" y2="77" />
          <line x1="77" y1="23" x2="23" y2="77" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common} aria-hidden="true">
          <path d="M13 3L4 14h6l-1 7 9-11h-6l1-7z" />
        </svg>
      );
    case "sliders":
      return (
        <svg {...common} aria-hidden="true">
          <path d="M4 6h11" />
          <circle cx="18" cy="6" r="2" />
          <path d="M4 12h6" />
          <circle cx="13" cy="12" r="2" />
          <path d="M16 12h4" />
          <path d="M4 18h9" />
          <circle cx="16" cy="18" r="2" />
        </svg>
      );
    case "terminal":
      return (
        <svg {...common} aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 9l3 3-3 3" />
          <path d="M13 15h4" />
        </svg>
      );
    case "cursor":
      return (
        <svg viewBox="0 0 14 16" width={size} height={size * (16/14)} aria-hidden="true">
          <path
            d="M1 1 L1 13 L4.5 10 L6.5 14.5 L8.5 13.5 L6.5 9 L11 9 Z"
            fill="var(--helm-chalk)"
            stroke="var(--helm-abyss)"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

Object.assign(window, { HelmWheel, Glyph });
