// Canvas charts drawn with plain 2D canvas — no libraries.
// drawDonut: a ring chart of spending by category.
// drawBars: horizontal bars of budget vs. actual spending per category.

function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 320;
  const height = canvas.clientHeight || 260;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

export function drawDonut(canvas, slices) {
  const { ctx, width, height } = fitCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 14;
  const inner = outer * 0.62;
  if (total <= 0) {
    ctx.fillStyle = "#6b7a72";
    ctx.font = "15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("No spending recorded yet.", cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#22302a";
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("$" + Math.round(total).toLocaleString("en-US"), cx, cy - 2);
  ctx.fillStyle = "#6b7a72";
  ctx.font = "13px sans-serif";
  ctx.fillText("spent in November", cx, cy + 18);
}

export function drawBars(canvas, rows) {
  // rows: [{ label, budget, spent, color }]
  const rowHeight = 34;
  const labelWidth = 110;
  const valueWidth = 64;
  const height = rows.length * rowHeight + 16;
  canvas.style.height = height + "px";
  const { ctx, width } = fitCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const maxValue = Math.max(1, ...rows.map((r) => Math.max(r.budget, r.spent)));
  const trackWidth = width - labelWidth - valueWidth - 8;
  rows.forEach((row, i) => {
    const y = 10 + i * rowHeight;
    ctx.fillStyle = "#22302a";
    ctx.font = "13px sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(row.label, labelWidth - 8, y + 11);
    // budget track (light) and spent bar (solid)
    ctx.fillStyle = "#eee7d8";
    ctx.fillRect(labelWidth, y, trackWidth, 12);
    const spentW = Math.max(2, (row.spent / maxValue) * trackWidth);
    ctx.fillStyle = row.spent > row.budget ? "#c65b4e" : row.color;
    ctx.fillRect(labelWidth, y, spentW, 12);
    // budget marker line
    const markX = labelWidth + (row.budget / maxValue) * trackWidth;
    ctx.fillStyle = "#22302a";
    ctx.fillRect(markX - 1, y - 3, 2, 18);
    ctx.fillStyle = "#6b7a72";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("$" + Math.round(row.spent).toLocaleString("en-US"), labelWidth + trackWidth + 8, y + 11);
  });
  ctx.fillStyle = "#6b7a72";
  ctx.font = "12px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Bars show what you spent; the black tick marks the budget for that category.", 4, height - 2);
}
