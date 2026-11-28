// A large Islamic geometric rosette (two interlaced octagrams, rings, sixteen spokes and a scalloped rim) drawn in
// fine gold lines behind the intro logo. Pure markup: vite.config.js inlines it, and CSS draws it in line by line.

const r2 = (v) => Math.round(v * 100) / 100;
const pt = (r, a) => `${r2(Math.cos(a) * r)} ${r2(Math.sin(a) * r)}`;

// star polygon {8/3} through eight points on radius r, turned by `turn`
function octagram(r, turn) {
  const pts = Array.from({ length: 8 }, (_, i) => turn + (i * 3 * Math.PI * 2) / 8 - Math.PI / 2);
  return `M${pts.map((a) => pt(r, a)).join('L')}Z`;
}

export function rosetteSvg() {
  const spokes = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `M${pt(30, a)}L${pt(46, a)}`;
  }).join('');
  let scallops = '';
  const n = 32;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    scallops += `${i ? '' : `M${pt(90, a0)}`}Q${pt(98, (a0 + a1) / 2)} ${pt(90, a1)}`;
  }
  const paths = [
    [`M${pt(30, 0)}A30 30 0 1 1 ${pt(30, Math.PI)}A30 30 0 1 1 ${pt(30, 0)}`, 0.2],
    [spokes, 0.35],
    [`M${pt(46, 0)}A46 46 0 1 1 ${pt(46, Math.PI)}A46 46 0 1 1 ${pt(46, 0)}`, 0.45],
    [octagram(82, 0), 0.6],
    [octagram(82, Math.PI / 8), 0.75],
    [`M${pt(64, 0)}A64 64 0 1 1 ${pt(64, Math.PI)}A64 64 0 1 1 ${pt(64, 0)}`, 0.9],
    [`M${pt(90, 0)}A90 90 0 1 1 ${pt(90, Math.PI)}A90 90 0 1 1 ${pt(90, 0)}`, 1.05],
    [scallops, 1.2],
  ];
  return `<svg class="rosette" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
    <g fill="none" stroke="#A8823C" stroke-width=".42" stroke-linejoin="round">
      ${paths.map(([d, t]) => `<path d="${d}" pathLength="1" style="--t:${t}s"/>`).join('')}
    </g>
  </svg>`;
}
