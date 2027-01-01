// Project Reborn · motor del servidor. Corre el código real del juego: lee la partida con el permiso del jugador, calcula y guarda con la llave de servicio
import { MOTOR } from 'https://raw.githubusercontent.com/cocteliusarg-ops/project-reborn/ea861ed4bcc517c8a6ee2a363936d58b2de7d52a/sim/srv-255.js';
const env = (k: string) => Deno.env.get(k) ?? '', U = env('SUPABASE_URL');
const llave = () => { const a = env('SUPABASE_SERVICE_ROLE_KEY'); if (a) return a; try { return Object.values(JSON.parse(env('SUPABASE_SECRET_KEYS')))[0] as string } catch { return '' } };
const C = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST' };
const di = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...C, 'Content-Type': 'application/json' } });
const cab = () => { const k = llave(); return { apikey: k, ...(k.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + k }) } as Record<string, string> };
async function rpc(f: string, b: unknown, h: Record<string, string>) {
  const r = await fetch(U + '/rest/v1/rpc/' + f, { method: 'POST', headers: { 'Content-Type': 'application/json', ...h }, body: JSON.stringify(b) }), t = await r.text();
  let j: any = null; try { j = t ? JSON.parse(t) : null } catch { /* */ }
  if (!r.ok) throw Object.assign(Error(j?.message || 'servidor'), { s: r.status }); return j;
}
async function abre(d: string) {
  const i = d.indexOf(':'), h = d.slice(0, i), b = atob(d.slice(i + 1)); if (h === 'PRB1') return decodeURIComponent(escape(b));
  const u = Uint8Array.from(b, (c) => c.charCodeAt(0)); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: C });
  try {
    const au = req.headers.get('Authorization') || '', ak = req.headers.get('apikey') || env('SUPABASE_ANON_KEY'), t = await req.text();
    if (t.length > 60000) return di({ message: 'fa_grande' }, 400);
    const q = JSON.parse(t);
    // chequeo de salud: escribe para una cuenta que no existe; si la llave funciona, la base contesta fa_cuenta
    if (q?.vivo) { let bd = ''; try { await rpc('faena_graba', { p_u: '00000000-0000-0000-0000-000000000000', p_clave: crypto.randomUUID(), p_rev: 0, p: { fa: {}, w: {}, col: [], res: {} } }, cab()) } catch (e) { bd = (e as Error).message } return di({ ver: MOTOR.ver, bd: bd === 'fa_cuenta' ? 'ok' : bd.slice(0, 80) }) }
    // calculadora desde el bot de Discord: solo entra quien tiene la llave de servicio
    if (q?.calc) {
      const k = llave(), m = req.headers.get('x-motor') || ''; let z = k.length ^ m.length; for (let i = 0; i < k.length; i++) z |= k.charCodeAt(i) ^ (m.charCodeAt(i) || 0); if (!k || z) return di({ message: 'permiso' }, 403);
      const d = await rpc('dc_lee', { p_dc: String(q.dc) }, cab()); return di({ ...MOTOR.calc({ o: JSON.parse(await abre(d.d)), w: d.w, e: d.e, fa: d.fa, gem: Number(d.gem), piezas: d.piezas, tt: d.tt, mov: d.mov, mv: d.mv, fue: d.fue, flg: d.flg, ac: d.ac, fat: d.fat, adm: d.adm, tx: d.tx, cal: d.cal }, q.calc, Date.now()), cal: d.cal });
    }
    if (!/^[0-9a-f-]{36}$/.test(q?.clave || '')) return di({ message: 'clave' }, 400);
    for (let v = 0; ; v++) {
      const d = await rpc('faena_lee', { p_clave: q.clave }, { Authorization: au, apikey: ak }); if (d.hecho) return di(d.hecho);
      const r = MOTOR.sync({ o: JSON.parse(await abre(d.d)), w: d.w, e: d.e, fa: d.fa, gem: Number(d.gem), piezas: d.piezas, tt: d.tt, mov: d.mov, mv: d.mv, fue: d.fue, flg: d.flg, ac: d.ac, fat: d.fat, adm: d.adm, tx: d.tx, ob: Number(d.ob) || 0 }, { s: q.s, ops: q.ops }, Date.now());
      const res = { w: r.w, gem: r.gem, fa: r.fa, col: r.col, so: r.so, ex: r.ex, res: r.res, hora: Date.now(), ver: MOTOR.ver };
      try { return di(await rpc('faena_graba', { p_u: d.u, p_clave: q.clave, p_rev: d.rev, p: { fa: r.fa, w: r.w, gem: r.gem, col: r.col, so: r.so, ex: r.ex, pm: r.pm, ob: r.ob, res } }, cab())) }
      catch (e) { if (v > 2 || !/fa_rev/.test((e as Error).message)) throw e }
    }
  } catch (e) { const x = e as any; if (!x.s) console.error(x); return di({ message: String(x?.message || x).slice(0, 200) }, x.s || 500) }
});
