import { useEffect, useMemo, useRef, useState } from 'react';

const SAMPLE = "Okay so I have class by 10, mum's birthday gift still not bought, that client is owing me and I need to chase the invoice, gym maybe, I promised Gospel feedback on his design, exam next week I have not started reading, buy data, church rehearsal 6pm, reply Walid about the feedback doc, my room is a mess, and I really want to finish the landing page today if my head allows.";

function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
function deviceId() {
  let id = localStorage.getItem('fmd-device');
  if (!id) { id = uid(); localStorage.setItem('fmd-device', id); }
  return id;
}
function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }

function TrashCan({ state, fill }) {
  // state: idle | open | processing | done
  return (
    <div className={`can-wrap ${state}`} aria-hidden="true">
      <svg viewBox="0 0 260 300" className="can-svg">
        <defs>
          <linearGradient id="canBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1d7a6f" /><stop offset=".45" stopColor="#2aa198" /><stop offset="1" stopColor="#14665c" />
          </linearGradient>
          <linearGradient id="canLid" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f2c14e" /><stop offset="1" stopColor="#e09a2b" />
          </linearGradient>
        </defs>
        <ellipse cx="130" cy="282" rx="82" ry="12" fill="rgba(0,0,0,.28)" />
        <g className="can-lid">
          <rect x="52" y="58" width="156" height="26" rx="13" fill="url(#canLid)" stroke="#0e2a2b" strokeWidth="5" />
          <rect x="104" y="38" width="52" height="22" rx="11" fill="none" stroke="#0e2a2b" strokeWidth="7" />
        </g>
        <path d="M62 92 L74 262 Q76 280 96 280 L164 280 Q184 280 186 262 L198 92 Z" fill="url(#canBody)" stroke="#0e2a2b" strokeWidth="5" />
        <path d="M92 112 L98 252 M130 112 L130 252 M168 112 L162 252" stroke="rgba(255,255,255,.28)" strokeWidth="9" strokeLinecap="round" />
        <circle cx="104" cy="168" r="11" fill="#fff8e7" /><circle cx="156" cy="168" r="11" fill="#fff8e7" />
        <circle className="pupil" cx="104" cy="170" r="5" fill="#0e2a2b" /><circle className="pupil" cx="156" cy="170" r="5" fill="#0e2a2b" />
        <path className="can-mouth" d={state === 'open' ? 'M104 208 Q130 232 156 208 Q130 220 104 208' : 'M106 210 Q130 226 154 210'} fill={state === 'open' ? '#0e2a2b' : 'none'} stroke="#0e2a2b" strokeWidth="6" strokeLinecap="round" />
        <circle cx="82" cy="196" r="10" fill="rgba(255,138,128,.65)" /><circle cx="178" cy="196" r="10" fill="rgba(255,138,128,.65)" />
      </svg>
      <div className="can-fill" style={{ height: `${Math.min(46, fill)}%` }} />
    </div>
  );
}

export default function App() {
  const [splash, setSplash] = useState(true);
  const [tab, setTab] = useState('dump');
  const [mode, setMode] = useState('morning');
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [canState, setCanState] = useState('idle');
  const [balls, setBalls] = useState([]);
  const [plan, setPlan] = useState(() => load('fmd-plan', null));
  const [history, setHistory] = useState(() => load('fmd-history', []));
  const [events, setEvents] = useState(() => load('fmd-events', []));
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const recRef = useRef(null);
  const wordsRef = useRef(0);

  useEffect(() => { const t = setTimeout(() => setSplash(false), 1700); return () => clearTimeout(t); }, []);
  useEffect(() => save('fmd-plan', plan), [plan]);
  useEffect(() => save('fmd-history', history), [history]);
  useEffect(() => save('fmd-events', events), [events]);

  const tasks = plan?.timeline || [];
  const doneCount = tasks.filter(t => t.done).length;
  const progress = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  function spawnBall(word) {
    const id = uid();
    const ball = { id, word: (word || '').slice(0, 14), x: 18 + Math.random() * 64, r: -30 + Math.random() * 60, d: Math.random() * 0.15 };
    setBalls(b => [...b.slice(-14), ball]);
    setTimeout(() => setBalls(b => b.filter(x => x.id !== id)), 1150);
  }

  function onTextChange(v) {
    setText(v);
    const words = v.trim().split(/\s+/).filter(Boolean);
    if (words.length > wordsRef.current) spawnBall(words[words.length - 1]);
    wordsRef.current = words.length;
    setCanState(v.trim() ? 'open' : 'idle');
  }

  function toggleMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setError('Voice is not supported in this browser. Type your dump instead, it works the same.'); return; }
    if (listening) { recRef.current?.stop(); return; }
    const rec = new SR();
    rec.continuous = true; rec.interimResults = true;
    rec.onresult = (e) => {
      let final = '';
      for (const r of e.results) if (r.isFinal) final += r[0].transcript + ' ';
      if (final.trim()) {
        setText(prev => {
          const next = (prev + ' ' + final).trim();
          final.trim().split(/\s+/).slice(-3).forEach(spawnBall);
          return next;
        });
        setCanState('open');
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => { setListening(false); setError('Mic stopped. You can keep typing your dump.'); };
    recRef.current = rec;
    try { rec.start(); setListening(true); setCanState('open'); setError(''); } catch { setError('Could not start the mic. Type your dump instead.'); }
  }

  async function fixMyDay(dumpText) {
    const dump = (dumpText ?? text).trim();
    if (dump.length < 12) { setError('Dump a little more first. Messy is perfect.'); return; }
    setError(''); setNotice(''); setCanState('processing');
    recRef.current?.stop();
    const started = Date.now();
    try {
      const res = await fetch('/api/plan', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ dump, mode, localTime: new Date().toISOString(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, history: events.slice(-40) })
      });
      if (!res.ok) throw new Error('plan failed');
      const data = await res.json();
      const wait = Math.max(0, 2100 - (Date.now() - started));
      await new Promise(r => setTimeout(r, wait));
      const newPlan = { ...data.plan, id: uid(), dump, mode, createdAt: new Date().toISOString(), source: data.source };
      newPlan.timeline = (newPlan.timeline || []).map(t => ({ ...t, id: t.id || uid(), done: false }));
      setPlan(newPlan);
      setHistory(h => [newPlan, ...h].slice(0, 30));
      setCanState('done'); setTab('today');
      saveToCloud(newPlan);
      scheduleReminders(newPlan);
    } catch {
      setCanState('open');
      setError('The can choked for a second. Your dump is safe here, try again.');
    }
  }

  async function saveToCloud(p) {
    try {
      const r = await fetch('/api/dumps', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ deviceId: deviceId(), plan: p }) });
      if (r.ok) setNotice('Saved to your history.');
    } catch {}
  }

  function scheduleReminders(p) {
    if (!('Notification' in window)) return;
    (p.timeline || []).forEach(t => {
      const m = String(t.time || '').match(/(\d{1,2}):(\d{2})/);
      if (!m) return;
      const when = new Date(); when.setHours(+m[1], +m[2], 0, 0);
      const delay = when.getTime() - Date.now() - 5 * 60000;
      if (delay > 0 && delay < 12 * 3600000) {
        setTimeout(() => { if (Notification.permission === 'granted') new Notification('FixMyDay', { body: `Coming up: ${t.title}` }); }, delay);
      }
    });
  }

  async function enableReminders() {
    if (!('Notification' in window)) { setNotice('Notifications are not supported here.'); return; }
    const p = await Notification.requestPermission();
    setNotice(p === 'granted' ? 'Reminders on. I will nudge you before each block.' : 'Reminders stay off. You can turn them on anytime.');
    if (p === 'granted' && plan) scheduleReminders(plan);
  }

  function toggleTask(id) {
    setPlan(p => {
      if (!p) return p;
      const timeline = p.timeline.map(t => t.id === id ? { ...t, done: !t.done, doneAt: !t.done ? new Date().toISOString() : null } : t);
      const task = timeline.find(t => t.id === id);
      setEvents(e => [...e, { type: task.done ? 'done' : 'undone', title: task.title, at: new Date().toISOString(), hour: new Date().getHours() }].slice(-200));
      const next = { ...p, timeline };
      setHistory(h => h.map(x => x.id === p.id ? next : x));
      return next;
    });
  }

  function snoozeTask(id) {
    setPlan(p => {
      if (!p) return p;
      const timeline = p.timeline.map(t => t.id === id ? { ...t, snoozed: (t.snoozed || 0) + 1 } : t);
      const task = timeline.find(t => t.id === id);
      setEvents(e => [...e, { type: 'snooze', title: task.title, at: new Date().toISOString(), hour: new Date().getHours() }].slice(-200));
      return { ...p, timeline };
    });
    setNotice('Snoozed. No guilt, the can remembers for next time.');
  }

  const insights = useMemo(() => {
    const done = events.filter(e => e.type === 'done');
    const snoozed = events.filter(e => e.type === 'snooze');
    const morning = done.filter(e => e.hour < 12).length;
    const evening = done.filter(e => e.hour >= 17).length;
    const list = [];
    if (done.length) list.push(`You have checked off ${done.length} thing${done.length === 1 ? '' : 's'} so far. Momentum is building.`);
    if (morning > evening && morning >= 2) list.push('You finish things best in the morning. Future plans will front load the hard stuff.');
    if (evening > morning && evening >= 2) list.push('Evenings are your power hours. Future plans will save deep work for later.');
    if (snoozed.length >= 2) list.push(`You snooze things ${snoozed.length} times so far. The can will start breaking those tasks into smaller first steps.`);
    if (!list.length) list.push('Dump, check things off, and snooze honestly. The can studies your work mode and your plans get smarter.');
    return list;
  }, [events]);

  if (splash) return (
    <main className="splash">
      <div className="splash-inner">
        <TrashCan state="idle" fill={0} />
        <h1>Fix My Day</h1>
        <p>Dump your head. Get your day.</p>
      </div>
    </main>
  );

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand"><span className="brand-can">🗑</span> FixMyDay</div>
        <button className="ghost-btn" onClick={enableReminders}>Reminders</button>
      </header>

      {tab === 'dump' && (
        <section className="screen dump-screen">
          <div className="mode-row" role="tablist" aria-label="Dump mode">
            <button className={mode === 'morning' ? 'chip on' : 'chip'} onClick={() => setMode('morning')}>Fix my day</button>
            <button className={mode === 'evening' ? 'chip on' : 'chip'} onClick={() => setMode('evening')}>Dump how today went</button>
          </div>

          <div className="stage">
            {balls.map(b => <span key={b.id} className="paper-ball" style={{ left: `${b.x}%`, '--r': `${b.r}deg`, animationDelay: `${b.d}s` }}>{b.word}</span>)}
            <button className="can-button" onClick={toggleMic} aria-label={listening ? 'Stop recording' : 'Tap the trash can to talk'}>
              <TrashCan state={canState} fill={Math.min(46, text.length / 9)} />
            </button>
            <p className="stage-hint">{canState === 'processing' ? 'Shaking your chaos into a plan...' : listening ? 'Listening. Keep dumping, tap the can to stop.' : 'Tap the can and talk. Or type below.'}</p>
          </div>

          <label className="dump-label" htmlFor="dump">{mode === 'evening' ? 'How did today really go?' : 'Everything on your mind. Messy is perfect.'}</label>
          <textarea id="dump" value={text} onChange={e => onTextChange(e.target.value)} rows={5}
            placeholder="Class by 10, mum's gift, client owing me, gym, that message I keep avoiding..." />
          {error && <p className="error">{error}</p>}
          {notice && <p className="notice">{notice}</p>}
          <button className="big-btn" disabled={canState === 'processing'} onClick={() => fixMyDay()}>
            {canState === 'processing' ? 'Fixing...' : mode === 'evening' ? 'Close the day' : 'Fix my day'}
          </button>
          <button className="link-btn" onClick={() => { setText(SAMPLE); onTextChange(SAMPLE); fixMyDay(SAMPLE); }}>Try a sample dump</button>
          <p className="fineprint">Works in any language you dump in. Voice uses your browser speech recognition. Typing always works.</p>
        </section>
      )}

      {tab === 'today' && (
        <section className="screen">
          {!plan ? (
            <div className="empty">
              <TrashCan state="idle" fill={0} />
              <h2>No slip yet today</h2>
              <p>Dump your head and your plan prints out here.</p>
              <button className="big-btn" onClick={() => setTab('dump')}>Start a dump</button>
            </div>
          ) : (
            <article className="slip">
              <div className="slip-head">
                <span>FIXMYDAY</span><span>{new Date(plan.createdAt).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              </div>
              <h2>{plan.headline || 'Your day, sorted'}</h2>
              <p className="kind-line">{plan.encouragement}</p>
              <div className="progress-row"><div className="progress"><span style={{ width: `${progress}%` }} /></div><strong>{progress}%</strong></div>
              {progress === 100 && <div className="stamp">DAY FIXED</div>}

              <h3>Top 3 that matter</h3>
              <ol className="top3">{(plan.top3 || []).map((t, i) => <li key={i}><span>{i + 1}</span>{t}</li>)}</ol>

              <h3>Your timeline</h3>
              <ul className="tasks">
                {tasks.map(t => (
                  <li key={t.id} className={t.done ? 'task done' : 'task'}>
                    <label>
                      <input type="checkbox" checked={!!t.done} onChange={() => toggleTask(t.id)} />
                      <span className="box">{t.done ? '✓' : ''}</span>
                      <span className="task-main"><strong>{t.title}</strong>{t.note && <small>{t.note}</small>}</span>
                    </label>
                    <span className="task-time">{t.time}{t.duration ? ` · ${t.duration}` : ''}</span>
                    {!t.done && <button className="snooze" onClick={() => snoozeTask(t.id)}>Later</button>}
                  </li>
                ))}
              </ul>

              {!!plan.together?.length && <>
                <h3>Do together</h3>
                <ul className="plain-list">{plan.together.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </>}

              {!!plan.people?.length && <>
                <h3>People to talk to</h3>
                {plan.people.map((p, i) => (
                  <div className="person" key={i}>
                    <strong>{p.name}</strong><p>{p.message}</p>
                    <button className="copy-btn" onClick={() => { navigator.clipboard?.writeText(p.message); setNotice(`Message for ${p.name} copied.`); }}>Copy message</button>
                  </div>
                ))}
              </>}

              {!!plan.drop?.length && <>
                <h3>Drop for today</h3>
                <ul className="plain-list drop">{plan.drop.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </>}

              {notice && <p className="notice dark">{notice}</p>}
              <div className="slip-foot">Dumped, sorted, done. New dump anytime from the can.</div>
              <button className="big-btn" onClick={() => { setText(''); wordsRef.current = 0; setCanState('idle'); setTab('dump'); }}>New dump</button>
            </article>
          )}
        </section>
      )}

      {tab === 'history' && (
        <section className="screen">
          <h2 className="screen-title">Your dumps</h2>
          {!history.length && <p className="muted">No dumps yet. Your first slip will live here.</p>}
          {history.map(h => (
            <button key={h.id} className="history-card" onClick={() => { setPlan(h); setTab('today'); }}>
              <strong>{h.headline || 'A sorted day'}</strong>
              <span>{new Date(h.createdAt).toLocaleString()} · {(h.timeline || []).filter(t => t.done).length}/{(h.timeline || []).length} done</span>
              <small>{h.dump?.slice(0, 120)}...</small>
            </button>
          ))}
        </section>
      )}

      {tab === 'insights' && (
        <section className="screen">
          <h2 className="screen-title">Your work mode</h2>
          <p className="muted">The can studies how you actually work: what you finish, what you snooze, and when you are sharp. Plans adapt from there.</p>
          {insights.map((s, i) => <div className="insight" key={i}>{s}</div>)}
          <div className="stat-grid">
            <div><strong>{history.length}</strong><span>dumps</span></div>
            <div><strong>{events.filter(e => e.type === 'done').length}</strong><span>checked off</span></div>
            <div><strong>{events.filter(e => e.type === 'snooze').length}</strong><span>snoozes</span></div>
          </div>
          <button className="big-btn" onClick={() => { setMode('evening'); setTab('dump'); }}>Dump how today went</button>
        </section>
      )}

      <nav className="bottom-nav" aria-label="Main">
        {[['dump', '🗑', 'Dump'], ['today', '🧾', 'Today'], ['history', '🗂', 'History'], ['insights', '✦', 'Insights']].map(([id, icon, label]) => (
          <button key={id} className={tab === id ? 'nav-btn on' : 'nav-btn'} onClick={() => setTab(id)}>
            <span>{icon}</span>{label}
          </button>
        ))}
      </nav>
    </main>
  );
}
