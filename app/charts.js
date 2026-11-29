// HomeLedger charts: small SVG charts drawn from the household's own numbers.
// No library, no network — plain SVG built from the data in data.js.

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const [sx, sy] = polar(cx, cy, r, startAngle);
  const [ex, ey] = polar(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

// A donut of spending by category. `parts` is [{label, value, color}].
// Returns an SVG string; the centre shows the total spent.
export function donut(parts, total, size = 220) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const thickness = 30;
  const clean = parts.filter((p) => p.value > 0);
  if (clean.length === 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8e2d4" stroke-width="${thickness}"/><text x="${cx}" y="${cy}" text-anchor="middle" class="donut-centre">$0.00</text></svg>`;
  }
  let angle = 0;
  const arcs = clean.map((p) => {
    const sweep = (p.value / total) * 360;
    const gap = clean.length > 1 ? 1.5 : 0;
    const d = arcPath(cx, cy, r, angle + gap / 2, angle + sweep - gap / 2);
    angle += sweep;
    return `<path d="${d}" fill="none" stroke="${p.color}" stroke-width="${thickness}"><title>${p.label}: $${p.value.toFixed(2)}</title></path>`;
  });
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, total $${total.toFixed(2)}">${arcs.join('')}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-centre">$${total.toLocaleString('en-US', { maximumFractionDigits: 0 })}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-sub">spent in November</text></svg>`;
}

// Two horizontal bars comparing this month with last month.
export function compareBars(thisMonth, lastMonth, maxValue) {
  const rows = [
    { label: 'November', value: thisMonth, color: '#1d5c43' },
    { label: 'October', value: lastMonth, color: '#b8ab8d' },
  ];
  const bars = rows
    .map(
      (row) => `<div class="compare-row"><span class="compare-label">${row.label}</span><div class="compare-track"><div class="compare-fill" style="width:${((row.value / maxValue) * 100).toFixed(1)}%;background:${row.color}"></div></div><span class="compare-value">$${row.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span></div>`,
    )
    .join('');
  return `<div class="compare-bars">${bars}</div>`;
}

// A simple vertical bar chart of the ten spending categories, tallest first.
export function categoryBars(parts) {
  const sorted = [...parts].filter((p) => p.value > 0).sort((a, b) => b.value - a.value);
  const max = sorted.length > 0 ? sorted[0].value : 1;
  const bars = sorted
    .map(
      (p) => `<div class="catbar-row"><span class="catbar-label">${p.label}</span><div class="catbar-track"><div class="catbar-fill" style="width:${((p.value / max) * 100).toFixed(1)}%;background:${p.color}"></div></div><span class="catbar-value">$${p.value.toFixed(2)}</span></div>`,
    )
    .join('');
  return `<div class="catbars">${bars}</div>`;
}
