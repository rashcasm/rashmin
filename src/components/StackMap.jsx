import { stackMap } from "../data";

const C = 10; // one square, in SVG units
const FONT = 7;
const fills = { now: "var(--ink)", shipped: "#cdc8ba", exploring: "url(#map-hatch)" };

const { grid, regions, start, live } = stackMap;
const W = grid[0].length * C;
const H = grid.length * C;

const cells = grid.flatMap((row, y) =>
  [...row].flatMap((key, x) => (regions[key] ? [{ key, x, y }] : [])),
);

// each label sits on the middle of its region
const labels = Object.entries(regions).map(([key, r]) => {
  const own = cells.filter((c) => c.key === key);
  const cx = (own.reduce((s, c) => s + c.x, 0) / own.length + 0.5) * C;
  const cy = (own.reduce((s, c) => s + c.y, 0) / own.length + 0.5) * C;
  const text = r.label.toUpperCase();
  const w = text.length * FONT * 0.6 + 8; // monospace, so width is predictable
  return { key, text, cx, cy, w };
});

const summary = Object.values(regions)
  .map((r) => `${r.label}: ${{ now: "most of my time now", shipped: "shipped", exploring: "exploring" }[r.kind]}`)
  .join("; ");

export default function StackMap() {
  return (
    <figure className="stack-map">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Map of my work. ${summary}.`}>
        <defs>
          <pattern id="map-dots" width={C} height={C} patternUnits="userSpaceOnUse">
            <circle cx={C / 2} cy={C / 2} r="0.6" fill="var(--rule-dark)" />
          </pattern>
          <pattern id="map-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="3" stroke="var(--ink)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#map-dots)" />
        {cells.map(({ key, x, y }) => (
          <rect
            key={`${x}-${y}`}
            x={x * C}
            y={y * C}
            width={C}
            height={C}
            fill={fills[regions[key].kind]}
            stroke={regions[key].kind === "now" ? "var(--muted)" : "none"}
            strokeWidth="0.4"
          />
        ))}
        <circle cx={(start[0] + 0.5) * C} cy={(start[1] + 0.5) * C} r="3" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.4" />
        <circle cx={(live[0] + 0.5) * C} cy={(live[1] + 0.5) * C} r="3.2" fill="var(--red)" />
        {labels.map(({ key, text, cx, cy, w }) => (
          <g key={key}>
            <rect x={cx - w / 2} y={cy - 6} width={w} height="12" fill="var(--paper)" stroke="var(--ink)" strokeWidth="0.8" />
            <text x={cx} y={cy + 0.5} textAnchor="middle" dominantBaseline="middle" fontSize={FONT} fontFamily="var(--mono)" fill="var(--ink)">
              {text}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        <ul className="map-key" aria-hidden="true">
          <li><i className="k-now" /> most of my time now</li>
          <li><i className="k-shipped" /> shipped work</li>
          <li><i className="k-exploring" /> exploring</li>
          <li><i className="k-live" /> live right now</li>
          <li><i className="k-start" /> where I started</li>
        </ul>
      </figcaption>
    </figure>
  );
}
