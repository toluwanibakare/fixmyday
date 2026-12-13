import { getDatabase } from '@netlify/database';

// Dumps and plans persist in Netlify Database (managed Postgres, provisioned
// automatically because @netlify/database is installed; schema ships as a
// migration under netlify/database/migrations/).
export default async (req) => {
  try {
    const db = getDatabase();
    if (req.method === 'POST') {
      const { deviceId, plan } = await req.json();
      if (!deviceId || !plan) return Response.json({ error: 'missing fields' }, { status: 400 });
      const [row] = await db.sql`
        INSERT INTO dumps (device_id, mode, dump_text, plan)
        VALUES (${String(deviceId).slice(0, 80)}, ${plan.mode || 'morning'}, ${String(plan.dump || '').slice(0, 6000)}, ${JSON.stringify(plan)}::jsonb)
        RETURNING id, created_at`;
      return Response.json({ ok: true, id: row.id, created_at: row.created_at }, { status: 201 });
    }
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const deviceId = url.searchParams.get('deviceId') || '';
      const rows = await db.sql`
        SELECT id, mode, dump_text, plan, created_at FROM dumps
        WHERE device_id = ${deviceId} ORDER BY created_at DESC LIMIT 30`;
      return Response.json({ dumps: rows });
    }
    return new Response('Method not allowed', { status: 405 });
  } catch (err) {
    // Database may not be provisioned until first production deploy.
    // The client keeps a local copy, so history still works.
    return Response.json({ ok: false, error: 'database unavailable', detail: String(err?.message || err).slice(0, 200) }, { status: 503 });
  }
};

export const config = { path: '/api/dumps' };
