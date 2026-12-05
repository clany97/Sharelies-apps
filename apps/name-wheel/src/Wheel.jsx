const COLOURS = ["#6fb9ea", "#c497dd", "#f5d76e", "#8fe1a8"];
const R = 200;

const point = (deg, r = R) => {
  const a = (deg * Math.PI) / 180;
  return `${(R + r * Math.cos(a)).toFixed(2)} ${(R + r * Math.sin(a)).toFixed(2)}`;
};

/** Wrap an entry onto up to three lines of roughly equal width. */
function wrap(name) {
  const count = Math.min(3, Math.ceil(name.length / 14));
  const width = Math.ceil(name.length / count);
  const lines = [];
  for (const word of name.split(" ")) {
    const last = lines.at(-1);
    if (last !== undefined && (last + " " + word).length <= width + 3) lines[lines.length - 1] += " " + word;
    else lines.push(word);
  }
  return lines;
}

/** The wheel. Slice i runs clockwise from 3 o'clock; the pointer sits at 3 o'clock. */
export function Wheel({ ref, entries, spinning, onSpin }) {
  const n = Math.max(entries.length, 1);
  const seg = 360 / n;
  // Avoid two neighbouring slices sharing a colour when the count wraps around.
  const wrapped = entries.map(wrap);
  // One text size for every slice, so nothing on the wheel stands out.
  const room = 2 * 110 * Math.sin((Math.PI * Math.min(seg, 120)) / 360);
  const size = Math.min(32, ...wrapped.map((l) => Math.min(
    140 / (0.53 * Math.max(4, ...l.map((x) => x.length))),
    room / (l.length * 1.15),
  )));
  const colour = (i) => COLOURS[(n % 4 === 1 && i === n - 1 ? 2 : i) % 4];

  return (
    <button className="wheel-wrap" onClick={onSpin} disabled={spinning} aria-label="Spin the wheel">
      <svg viewBox={`0 0 ${R * 2} ${R * 2}`} className="wheel" ref={ref}>
        {entries.length < 2 ? (
          <circle cx={R} cy={R} r={R} fill={COLOURS[1]} />
        ) : (
          entries.map((name, i) => {
            const lines = wrapped[i];
            return (
              <g key={i}>
                <path
                  d={`M${R} ${R} L${point(i * seg)} A${R} ${R} 0 0 1 ${point((i + 1) * seg)} Z`}
                  fill={colour(i)}
                />
                <text
                  transform={`rotate(${i * seg + seg / 2} ${R} ${R})`}
                  x={R * 2 - 18}
                  y={R}
                  textAnchor="end"
                  dominantBaseline="central"
                  fontSize={size}
                >
                  {lines.map((l, j) => (
                    <tspan key={j} x={R * 2 - 18} dy={j ? "1.1em" : `${-(lines.length - 1) * 0.55}em`}>{l}</tspan>
                  ))}
                </text>
              </g>
            );
          })
        )}
      </svg>
      <span className="hub" />
      <span className="pointer" />
      {!spinning && <span className="cta">{entries.length < 2 ? "Add two or more" : "Tap to spin"}</span>}
    </button>
  );
}
