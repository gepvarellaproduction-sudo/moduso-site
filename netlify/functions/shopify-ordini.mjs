// Shopify → Moduso. A ogni ordine pagato: sblocca i corsi comprati e attiva o rinnova i piani degli strumenti.
import crypto from 'node:crypto';
// Variante Shopify → corsi sbloccati.
const CORSI = { '61432644829529': ['mercurio'], '61432644862297': ['venere'], '61432645157209': ['marte'], '61432645222745': ['giove'],
  '61432645255513': ['mercurio', 'venere', 'marte', 'giove'] };
// Codice prodotto (SKU) → strumento e limite mensile. TERRA-PRO è "senza limiti": 1000 è il tetto di uso corretto.
const PIANI = { 'NETTUNO-10': ['nettuno', 10], 'NETTUNO-30': ['nettuno', 30], 'TERRA-60': ['terra', 60], 'TERRA-PRO': ['terra', 1000] };
export default async (req) => {
  if (req.method !== 'POST') return new Response('', { status: 405 });
  const raw = await req.text();
  const segreto = process.env.SHOPIFY_WEBHOOK_SECRET || '', chiave = process.env.SUPABASE_SERVICE_KEY || '', sb = process.env.SUPABASE_URL || '';
  const firma = req.headers.get('x-shopify-hmac-sha256') || '';
  const attesa = crypto.createHmac('sha256', segreto).update(raw, 'utf8').digest('base64');
  const a = Buffer.from(firma), b = Buffer.from(attesa);
  if (!segreto || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return new Response('', { status: 401 });
  if (!chiave || !sb) return new Response('configurazione', { status: 500 });
  let o; try { o = JSON.parse(raw); } catch { return new Response('', { status: 400 }); }
  const email = String(o.email || o.contact_email || (o.customer || {}).email || '').trim().toLowerCase();
  const righe = o.line_items || [];
  const corsi = [...new Set(righe.flatMap(l => CORSI[String(l.variant_id || '')] || []))];
  const piani = righe.map(l => PIANI[String(l.sku || '').toUpperCase()]).filter(Boolean);
  if (!email || (!corsi.length && !piani.length)) return new Response('ok', { status: 200 });
  const H = { apikey: chiave, Authorization: `Bearer ${chiave}`, 'Content-Type': 'application/json' };
  let bene = true;
  if (corsi.length) {
    const g = await fetch(`${sb}/rest/v1/course_access?select=course_slug&email=eq.${encodeURIComponent(email)}`, { headers: H });
    if (!g.ok) bene = false;
    else {
      const ha = (await g.json()).map(r => r.course_slug), nuovi = corsi.filter(s => !ha.includes(s));
      if (nuovi.length) {
        const r = await fetch(`${sb}/rest/v1/course_access`, { method: 'POST', headers: H,
          body: JSON.stringify(nuovi.map(course_slug => ({ email, course_slug, shopify_order: String(o.name || o.id || '') }))) });
        if (!r.ok) bene = false;
      }
    }
  }
  if (piani.length) {
    const fino = new Date(Date.now() + 35 * 864e5).toISOString();
    const r = await fetch(`${sb}/rest/v1/tool_plans?on_conflict=email,tool`, { method: 'POST', headers: { ...H, Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify(piani.map(([tool, monthly_limit]) => ({ email, tool, monthly_limit, active_until: fino }))) });
    if (!r.ok) bene = false;
  }
  return new Response(bene ? 'ok' : 'errore', { status: bene ? 200 : 500 }); // con 500 Shopify riprova da solo
};
