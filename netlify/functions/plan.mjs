import OpenAI from 'openai';

const SYSTEM = `You are FixMyDay, a calm and honest day planner. A user dumps everything on their mind, messy and unstructured, in any language. Turn it into a realistic plan for today.
Rules:
- Reply in the same language the user mostly used.
- Be realistic about time. Do not pack the day like a fantasy. Leave breathing room.
- Top 3 are the things that make today a win.
- Timeline items need a start time like "10:00", a short duration like "45m", a clear title, and a short helpful note.
- Do together: pairs or groups that can be combined, like calling someone while walking.
- People: extract real names from the dump and draft a short ready to send message for each. Never invent people.
- Drop for today: things that can wait, said kindly.
- Use the profile: schedule deep/hard work inside the user's sharpest window and leave lighter tasks for the low-energy window. If they snooze a lot, break hard items into a smaller first step.
- Encouragement: one kind line based on the actual day, never generic motivational poster talk.
- No em dashes anywhere.
- Evening mode: reflect on how the day went, celebrate what got done, carry over what matters tomorrow, keep timeline as tomorrow's gentle start.
Return ONLY valid JSON with this shape:
{"headline":"short warm headline","encouragement":"one kind line","top3":["...","...","..."],"timeline":[{"time":"09:30","duration":"30m","title":"...","note":"..."}],"together":["..."],"people":[{"name":"...","message":"..."}],"drop":["..."]}`;

function fallbackPlan(dump, mode, profile = {}) {
  const parts = dump.split(/[,\n.;]+/).map(s => s.trim()).filter(s => s.length > 3).slice(0, 8);
  const items = parts.length ? parts : ['Clear the first small thing'];
  const windowHour = profile.bestWindow === 'morning' ? 9 : profile.bestWindow === 'afternoon' ? 13 : profile.bestWindow === 'evening' ? 16 : null;
  const start = new Date();
  start.setMinutes(0);
  start.setHours(windowHour ?? Math.min(20, start.getHours() + 1));
  const note = profile.snoozeRate >= 0.3 && profile.snoozeCount >= 2
    ? 'Start with the smallest first step. Five minutes is enough.'
    : 'One thing at a time. Start with the smallest first step.';
  const timeline = items.map((title, i) => {
    const t = new Date(start.getTime() + i * 60 * 60000);
    return { time: `${String(t.getHours()).padStart(2, '0')}:00`, duration: '45m', title: title[0].toUpperCase() + title.slice(1), note };
  });
  return {
    headline: mode === 'evening' ? 'Today, closed gently' : 'Your day, sorted',
    encouragement: 'You dumped it all out. That already made today lighter.',
    top3: items.slice(0, 3).map(s => s[0].toUpperCase() + s.slice(1)),
    timeline,
    together: items.length > 3 ? [`Combine a quick message or call with: ${items[3]}`] : [],
    people: [],
    drop: items.slice(6)
  };
}

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: 'bad json' }, { status: 400 }); }
  const dump = String(body.dump || '').slice(0, 6000);
  if (dump.trim().length < 12) return Response.json({ error: 'dump too short' }, { status: 400 });
  const mode = body.mode === 'evening' ? 'evening' : 'morning';

  try {
    // Netlify AI Gateway injects OPENAI_API_KEY and OPENAI_BASE_URL at runtime.
    // No keys are managed by this app.
    const openai = new OpenAI();
    const completion = await openai.chat.completions.create({
      model: process.env.FIXMYDAY_MODEL || 'gpt-4o-mini',
      temperature: 0.55,
      max_tokens: 1600,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: `Mode: ${mode}. Local time: ${body.localTime || ''} (${body.timezone || 'local'}).\nWork mode profile: ${JSON.stringify(body.profile || {})}\nRecent work mode signals: ${JSON.stringify(body.history || []).slice(0, 1200)}\n\nMy dump:\n${dump}` }
      ]
    });
    const plan = JSON.parse(completion.choices[0].message.content);
    if (!Array.isArray(plan.timeline) || !plan.timeline.length) throw new Error('empty plan');
    return Response.json({ plan, source: 'netlify-ai-gateway' });
  } catch (err) {
    // Honest fallback so the demo never dies if the gateway is not active yet
    // (it activates after the first production deploy). Source is reported.
    return Response.json({ plan: fallbackPlan(dump, mode, body.profile), source: 'fallback', detail: String(err?.message || err).slice(0, 200) });
  }
};

export const config = { path: '/api/plan' };
