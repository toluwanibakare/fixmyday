const DAY = 86400000;

function localKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function computeProfile(events) {
  const done = events.filter(e => e.type === 'done');
  const snooze = events.filter(e => e.type === 'snooze');
  const hours = Array(24).fill(0);
  done.forEach(e => {
    const h = Number(e.hour);
    if (h >= 0 && h < 24) hours[h]++;
  });
  const morning = hours.slice(5, 12).reduce((a, b) => a + b, 0);
  const afternoon = hours.slice(12, 17).reduce((a, b) => a + b, 0);
  const evening = hours.slice(17, 23).reduce((a, b) => a + b, 0);
  const bestWindow = done.length
    ? morning >= afternoon && morning >= evening ? 'morning' : afternoon >= evening ? 'afternoon' : 'evening'
    : null;
  return {
    doneCount: done.length,
    snoozeCount: snooze.length,
    bestHour: done.length ? hours.indexOf(Math.max(...hours)) : null,
    bestWindow,
    windows: { morning, afternoon, evening },
    snoozeRate: done.length + snooze.length ? +(snooze.length / (done.length + snooze.length)).toFixed(2) : 0,
  };
}

export function buildProfileSummary(profile) {
  const parts = [];
  if (profile.bestWindow === 'morning') parts.push('sharpest in the morning');
  if (profile.bestWindow === 'afternoon') parts.push('sharpest in the afternoon');
  if (profile.bestWindow === 'evening') parts.push('sharpest in the evening');
  if (profile.snoozeRate >= 0.3 && profile.snoozeCount >= 2) parts.push('needs small first steps');
  return parts.length ? parts.join(', ') : '';
}

export function computeStreak(events) {
  const days = new Set(events.filter(e => e.type === 'done').map(e => localKey(new Date(e.at))));
  if (!days.size) return { current: 0, best: 0 };
  let current = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!days.has(localKey(cursor))) cursor.setTime(cursor.getTime() - DAY);
  while (days.has(localKey(cursor))) {
    current++;
    cursor.setTime(cursor.getTime() - DAY);
  }
  const sorted = [...days].sort();
  let run = 0;
  let best = 0;
  let prev = null;
  sorted.forEach(day => {
    run = prev && Date.parse(day) - Date.parse(prev) === DAY ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  });
  return { current, best };
}

export function computeWeekly(history, events, now = new Date()) {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const start = new Date(end.getTime() - 6 * DAY);
  start.setHours(0, 0, 0, 0);
  const inWindow = value => {
    const t = new Date(value).getTime();
    return t >= start.getTime() && t <= end.getTime();
  };
  const dumps = history.filter(h => inWindow(h.createdAt));
  const done = events.filter(e => e.type === 'done' && inWindow(e.at));
  const snoozes = events.filter(e => e.type === 'snooze' && inWindow(e.at));
  const totalTasks = dumps.reduce((sum, d) => sum + (d.timeline || []).length, 0);
  const doneByDay = Array(7).fill(0);
  const labels = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(start.getTime() + i * DAY);
    labels.push(day.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2));
    const key = localKey(day);
    done.forEach(e => { if (localKey(new Date(e.at)) === key) doneByDay[i]++; });
  }
  const peak = Math.max(...doneByDay);
  const win = peak ? `${peak} thing${peak === 1 ? '' : 's'} finished on ${labels[doneByDay.indexOf(peak)]}` : 'Nothing checked off this week yet';
  const carry = [];
  dumps.forEach(d => (d.timeline || []).forEach(t => {
    if (!t.done && t.title) carry.push(t.title);
  }));
  return {
    dumps: dumps.length,
    done: done.length,
    snoozes: snoozes.length,
    rate: totalTasks ? Math.round((done.length / totalTasks) * 100) : 0,
    win,
    peak: Math.max(1, ...doneByDay),
    bars: labels.map((label, i) => ({ label, count: doneByDay[i] })),
    carry: [...new Set(carry)].slice(0, 5),
  };
}

export function buildInsights(profile, streak, weekly = { done: 0, rate: 0 }) {
  const list = [];
  const { morning = 0, afternoon = 0, evening = 0 } = profile.windows || {};
  if (profile.bestWindow === 'morning') list.push(`${morning} of your ${profile.doneCount} finished before noon. The next plan puts the hard task at the top of that window.`);
  if (profile.bestWindow === 'afternoon') list.push(`${afternoon} of your ${profile.doneCount} finished between noon and 5pm. Focus work moves after lunch.`);
  if (profile.bestWindow === 'evening') list.push(`${evening} of your ${profile.doneCount} finished after 5pm. Deep work moves to the evening block.`);
  if (profile.snoozeCount >= 2) list.push(`${profile.snoozeCount} tasks you pushed to Later. Ones you repeat get split into a five minute first step.`);
  if (weekly.done) list.push(`${weekly.done} finished this week, ${weekly.rate}% of what was planned.`);
  if (streak.current >= 2) list.push(`${streak.current} days running with at least one task done. Best so far: ${streak.best}.`);
  if (!list.length) list.push('No rhythm to read yet. Check off one task and the numbers start here.');
  return list;
}
