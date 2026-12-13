const INK = '#0e2a2b';
const TEAL = '#14665c';
const AMBER = '#f2c14e';
const PAPER = '#fff8e7';

function wrap(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

export async function shareSlipImage(plan) {
  if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = 640;
  const H = 2600;
  const pad = 44;
  const maxW = W - pad * 2;
  const canvas = document.createElement('canvas');
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.textBaseline = 'top';
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  let y = pad;
  const line = (color = 'rgba(14,42,43,.3)', gap = 14) => {
    ctx.strokeStyle = color;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(W - pad, y);
    ctx.stroke();
    ctx.setLineDash([]);
    y += gap;
  };
  const text = (str, font, color, lh, extra = 0) => {
    ctx.font = font;
    ctx.fillStyle = color;
    for (const l of wrap(ctx, str, maxW)) {
      ctx.fillText(l, pad, y);
      y += lh;
    }
    y += extra;
  };

  ctx.font = '13px "Space Mono", monospace';
  ctx.fillStyle = INK;
  ctx.fillText('FIXMYDAY', pad, y);
  const dateStr = new Date(plan.createdAt || Date.now()).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  ctx.textAlign = 'right';
  ctx.fillText(dateStr.toUpperCase(), W - pad, y);
  ctx.textAlign = 'left';
  y += 26;
  line('rgba(14,42,43,.35)', 22);

  text(plan.headline || 'Your day, sorted', '500 34px Fraunces, serif', INK, 40, 6);
  if (plan.encouragement) text(plan.encouragement, '700 24px Caveat, cursive', TEAL, 28, 8);

  const tasks = plan.timeline || [];
  const done = tasks.filter(t => t.done).length;
  const pct = tasks.length ? done / tasks.length : 0;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, y, maxW, 12);
  ctx.fillStyle = TEAL;
  ctx.fillRect(pad + 1, y + 1, (maxW - 2) * pct, 10);
  ctx.font = '700 13px "Space Mono", monospace';
  ctx.fillStyle = INK;
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(pct * 100)}%`, W - pad, y + 20);
  ctx.textAlign = 'left';
  y += 40;

  const section = label => {
    ctx.font = '700 12px "Space Mono", monospace';
    ctx.fillStyle = TEAL;
    ctx.fillText(label.toUpperCase(), pad, y);
    y += 22;
  };

  if (plan.top3?.length) {
    section('Top 3 that matter');
    plan.top3.forEach((t, i) => {
      text(`${i + 1}.  ${t}`, '700 20px "Space Grotesk", sans-serif', INK, 26, 6);
    });
    y += 6;
  }

  if (tasks.length) {
    section('Your timeline');
    tasks.forEach(t => {
      const boxY = y + 2;
      ctx.strokeStyle = t.done ? TEAL : INK;
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, boxY, 18, 18);
      if (t.done) {
        ctx.beginPath();
        ctx.moveTo(pad + 4, boxY + 9);
        ctx.lineTo(pad + 8, boxY + 13);
        ctx.lineTo(pad + 15, boxY + 4);
        ctx.strokeStyle = TEAL;
        ctx.stroke();
      }
      const timeStr = `${t.time || ''}${t.duration ? `  ${t.duration}` : ''}`;
      ctx.font = '700 12px "Space Mono", monospace';
      ctx.fillStyle = '#4b6470';
      ctx.textAlign = 'right';
      ctx.fillText(timeStr, W - pad, y + 3);
      ctx.textAlign = 'left';
      ctx.font = '700 18px "Space Grotesk", sans-serif';
      ctx.fillStyle = INK;
      for (const l of wrap(ctx, t.title || '', maxW - 150)) { ctx.fillText(l, pad + 26, y); y += 23; }
      if (t.note) {
        ctx.font = '14px "Space Grotesk", sans-serif';
        ctx.fillStyle = 'rgba(14,42,43,.6)';
        for (const l of wrap(ctx, t.note, maxW - 26)) { ctx.fillText(l, pad + 26, y); y += 18; }
      }
      y += 8;
    });
  }

  const list = (label, items) => {
    if (!items?.length) return;
    y += 6;
    section(label);
    items.forEach(i => text(`•  ${i}`, '16px "Space Grotesk", sans-serif', INK, 22, 4));
  };
  list('Do together', plan.together);
  list('Drop for today', plan.drop);

  if (plan.people?.length) {
    y += 6;
    section('People to talk to');
    plan.people.forEach(p => {
      text(p.name, '700 18px "Space Grotesk", sans-serif', INK, 22, 2);
      text(p.message, '15px "Space Grotesk", sans-serif', 'rgba(14,42,43,.72)', 20, 10);
    });
  }

  y += 10;
  line('rgba(14,42,43,.35)', 24);
  text('Dumped, sorted, done.', '12px "Space Mono", monospace', TEAL, 18, 0);

  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = Math.ceil((y + pad) * dpr);
  const octx = out.getContext('2d');
  octx.drawImage(canvas, 0, 0, out.width, out.height, 0, 0, out.width, out.height);

  const blob = await new Promise(resolve => out.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not build the slip image');
  const file = new File([blob], 'fixmyday-slip.png', { type: 'image/png' });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'My FixMyDay slip', text: plan.headline || 'My day, sorted' });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fixmyday-${new Date().toISOString().slice(0, 10)}.png`;
  a.click();
  URL.revokeObjectURL(url);
  return 'downloaded';
}
