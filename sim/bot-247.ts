// Bot de Discord de Project Reborn. Se arma solo cuando existe la clave DISCORD_TOKEN y el dueño lo invita a su servidor.
const env = (k: string) => Deno.env.get(k) ?? '';
const TOKEN = env('DISCORD_TOKEN').trim().replace(/^Bot\s+/i, '');
const API = env('DISCORD_API') || 'https://discord.com/api/v10';
const SITE = 'https://cocteliusarg-ops.github.io/project-reborn/';
const URLF = env('SUPABASE_URL') + '/functions/v1/discord';
const APK = 'https://github.com/cocteliusarg-ops/project-reborn/releases/latest/download/ProjectReborn.apk';
const RK = ['S', 'A', 'B', 'C', 'D', 'E'];
const RC: Record<string, number> = { S: 0xff5470, A: 0xffb13d, B: 0xb98cff, C: 0x4fc3ff, D: 0x6fe08a, E: 0x9aa7bd };
const MORADO = 0x8b4dff, ORO = 0xffcf6b;
const bit = (...n: number[]) => n.reduce((s, i) => s | (1n << BigInt(i)), 0n).toString();
// invitar, reacciones, ver, escribir, mensajes, enlaces, archivos, historial, canales, servidor, roles, voz, silenciar
const PERM = bit(0, 4, 5, 6, 10, 11, 13, 14, 15, 16, 20, 21, 28, 40);
const VER = 10, ESC = 11;

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
class EDc extends Error { constructor(public st: number, m: string) { super(m); } }
async function dc(m: string, r: string, b?: unknown, v = 0): Promise<any> {
  const x = await fetch(API + r, { method: m, headers: { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json', 'User-Agent': 'DiscordBot (' + SITE + ', 1)' }, body: b === undefined ? undefined : JSON.stringify(b) });
  if (x.status === 429 && v < 6) { const j = await x.json().catch(() => ({})); await espera(Math.min(20, (j.retry_after ?? 1) + .2) * 1000); return dc(m, r, b, v + 1); }
  if (!x.ok) throw new EDc(x.status, `${m} ${r.replace(/\d{12,}/g, '#')} ${x.status} ${(await x.text()).slice(0, 220)}`);
  return x.status === 204 ? null : await x.json();
}
function llave() { const a = env('SUPABASE_SERVICE_ROLE_KEY'); if (a) return a; try { return Object.values(JSON.parse(env('SUPABASE_SECRET_KEYS')))[0] as string; } catch { return ''; } }
async function db(f: string, p: unknown = {}): Promise<any> {
  const k = llave(), x = await fetch(env('SUPABASE_URL') + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: k, ...(k.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + k }), 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
  if (!x.ok) throw new Error('bd ' + f + ' ' + x.status + ' ' + (await x.text()).slice(0, 160));
  const t = await x.text(); return t ? JSON.parse(t) : null;
}
// retrato: el Guardián elegido como avatar o el Cazador de su Rango
const cara = (p: any) => { const s = String(p.s ?? ''), q = /^[mf]\.([a-z]+)(_[35])?$/.exec(s); return q ? `${SITE}img/g-${q[1]}${q[2] ?? ''}.webp` : `${SITE}img/av-${s[0] === 'f' ? 'f' : 'm'}${p.r}.webp`; };
const guarda = (p: unknown, fin = false) => db('dc_guarda', { p, p_fin: fin });
const limpio = (s: unknown) => String(s ?? '').replace(/[\\`*_~|>\[\]()#@<]/g, (c) => '\\' + c);
const num = (n: unknown) => Math.round(Number(n) || 0).toLocaleString('es-AR');
const tarjeta = (t: string, d: string, c = MORADO, x = {}) => ({ title: t, description: d, color: c, ...x });
const boton = (l: string, id: string, s = 2) => ({ type: 2, style: s, label: l, custom_id: id });
const enlace = (l: string, url: string) => ({ type: 2, style: 5, label: l, url });
const fila = (...b: unknown[]) => ({ type: 1, components: b });
const SIN = { parse: [] };
// tarjetas con imagen
const V2 = 32768, texto = (c: string) => ({ type: 10, content: c }), linea = { type: 14, divider: true, spacing: 1 };
const foto = (u: string, d = '') => ({ type: 12, items: [{ media: { url: u }, description: d || undefined }] });
const lado = (c: string, u: string) => ({ type: 9, components: [texto(c)], accessory: { type: 11, media: { url: u } } });
const caja = (c: number, ...p: any[]) => ({ flags: V2, allowed_mentions: SIN, components: [{ type: 17, accent_color: c, components: p.filter(Boolean) }] });
const ima = (D: any, k: string) => D.img?.[k] ? foto(D.img[k]) : null, emo = (D: any, k: string) => D.emo?.[k] ? `<:${k}:${D.emo[k]}> ` : '';

/* ---------- Cómo es el servidor ---------- */
// t: 0 texto, 2 voz · l: solo lectura · tema: lo que se lee arriba del canal
const PLAN = [
  { k: 'c_info', n: 'INFORMACIÓN', h: [
    { k: 'inicio', n: 'empieza-aquí', l: 1, tema: 'Vincula tu cuenta y descarga el juego.' },
    { k: 'reglas', n: 'reglas', l: 1, tema: 'Las reglas de la comunidad.' },
    { k: 'noticias', n: 'noticias', l: 1, tema: 'Novedades del juego.' },
    { k: 'avisos', n: 'avisos-del-juego', l: 1, tema: 'Colosos y guerras de clanes, al momento.' },
    { k: 'ranking', n: 'ranking', l: 1, tema: 'Los mejores Cazadores. Se actualiza solo.' }] },
  { k: 'c_com', n: 'COMUNIDAD', h: [
    { k: 'general', n: 'general', tema: 'Charla de todo un poco.' },
    { k: 'capturas', n: 'capturas', tema: 'Presume tus Guardianes, tu Legión y tus victorias.' },
    { k: 'clan', n: 'buscar-clan', tema: 'Busca clan o recluta miembros. Di tu Rango y a qué horas juegas.', s: 30 },
    { k: 'english', n: 'english', tema: 'Chat in English.' },
    { k: 'voz', n: 'Sala de voz', t: 2 }] },
  { k: 'c_ayu', n: 'AYUDA', h: [
    { k: 'dudas', n: 'dudas', tema: 'Pregunta lo que no entiendas del juego.' },
    { k: 'errores', n: 'errores', tema: 'Cuenta qué pasó, en qué pantalla y suma una captura.', s: 15 },
    { k: 'sugerencias', n: 'sugerencias', tema: 'Ideas para el juego.', s: 30 }] },
  { k: 'c_eq', n: 'EQUIPO', p: 1, h: [
    { k: 'equipo', n: 'equipo', p: 1, tema: 'Solo para el equipo.' },
    { k: 'alertas', n: 'alertas-del-panel', p: 1, tema: 'Alertas de progreso del panel de administrador.' }] },
] as any[];
const REGLAS = ['**1. Respeto ante todo.** Sin insultos, acoso ni discriminación.', '**2. Nada de spam** ni publicidad de otros servidores.', '**3. Contenido apto para todos.** Nada sexual ni violento.', '**4. Sin trampas.** No compartas ni vendas trucos, cuentas ni programas modificados.', '**5. Cuida tus datos.** El equipo nunca te pedirá tu contraseña ni tu correo.', '**6. Si ves un problema,** avisa a un moderador en vez de responder.'].join('\n\n');
const mInicio = () => ({ allowed_mentions: SIN, embeds: [tarjeta('Bienvenido a Project Reborn', 'Preparando todo…')] });
const mReglas = () => ({ allowed_mentions: SIN, embeds: [tarjeta('Reglas', REGLAS, ORO)] });
async function mRanking(D: any) {
  const r = await db('web_ranking'), M = ['🥇', '🥈', '🥉'], L = (a: any[], f: (x: any) => string, n: number) => (a || []).slice(0, n).map((x, i) => `${M[i] ?? `\`${String(i + 1).padStart(2)}\``} ${f(x)}`).join('\n') || 'Todavía no hay nadie.', p = r.rango?.[0];
  const t1 = `## ${emo(D, 'corona')}Rango\n${L(r.rango, (x) => `**${limpio(x.n)}** · Rango ${x.r}, nivel ${x.l}`, 10)}`;
  return caja(ORO, ima(D, 'ranking'), p ? lado(t1, cara(p)) : texto(t1), linea, texto(`## ${emo(D, 'tropas')}Ejército\n${L(r.poder, (x) => `**${limpio(x.n)}** · ${num(x.v)}`, 5)}`), linea, texto(`## ${emo(D, 'escudo')}Clanes\n${L(r.clanes, (x) => `**[${limpio(x.t)}] ${limpio(x.n)}** · nivel ${x.niv}`, 5)}`), linea, texto('-# Se actualiza cada hora'), fila(enlace('Ver ranking completo', SITE + 'ranking.html')));
}

/* ---------- Armado: cada paso se guarda, así que si se corta sigue donde quedó ---------- */
async function arma(D: any) {
  if (!D.app || !D.clave) { const a = await dc('GET', '/applications/@me'); D.app = a.id; D.clave = a.verify_key; D.dueno = a.team ? a.team.owner_user_id : a.owner?.id; await guarda({ app: D.app, clave: D.clave, dueno: D.dueno, paso: 'conectado' }); }
  if (!D.url) { await dc('PATCH', '/applications/@me', { interactions_endpoint_url: URLF }); D.url = 1; await guarda({ url: 1 }); }
  if (!D.guild) {
    // solo se arma en un servidor del mismo dueño del bot: si otro lo invita, no hace nada
    for (const x of await dc('GET', '/users/@me/guilds')) { const g = await dc('GET', '/guilds/' + x.id); if (g.owner_id === D.dueno) { D.guild = g.id; break; } }
    if (!D.guild) { await guarda({ paso: 'falta invitarlo' }); return false; }
    await guarda({ guild: D.guild, paso: 'armando' });
  }
  if (D.listo) return true;
  const G = '/guilds/' + D.guild, can = D.can ?? {}, rol = D.rol ?? {}, msj = D.msj ?? {};
  if (!D.gcfg) {
    let icon; try { const b = new Uint8Array(await (await fetch(SITE + 'img/icon.webp')).arrayBuffer()); let s = ''; b.forEach((c) => s += String.fromCharCode(c)); icon = 'data:image/webp;base64,' + btoa(s); } catch { /* sin icono */ }
    await dc('PATCH', G, { verification_level: 2, default_message_notifications: 1, explicit_content_filter: 2, ...(icon ? { icon } : {}) }).catch((e) => dc('PATCH', G, { verification_level: 2, default_message_notifications: 1, explicit_content_filter: 2 }).catch(() => { throw e; }));
    D.gcfg = 1; await guarda({ gcfg: 1 });
  }
  const rs = await dc('GET', G + '/roles');
  for (const [k, n, c, p, h] of [['mod', 'Moderador', 0x2ecc71, bit(VER, ESC, 13, 40), true], ...RK.map((r) => [r, 'Rango ' + r, RC[r], '0', true])] as any[]) {
    if (rol[k]) continue;
    const y = rs.find((x: any) => x.name === n && !x.managed); rol[k] = (y ?? await dc('POST', G + '/roles', { name: n, color: c, permissions: p, hoist: h, mentionable: false })).id; await guarda({ rol });
  }
  if (!D.orden) { await dc('PATCH', G + '/roles', [...RK].reverse().map((r, i) => ({ id: rol[r], position: i + 1 })).concat({ id: rol.mod, position: 7 })).catch(() => {}); D.orden = 1; await guarda({ orden: 1 }); }
  const cs = await dc('GET', G + '/channels'), yo = { id: D.app, type: 1, allow: bit(VER, ESC, 14, 15, 16), deny: '0' };
  const perm = (x: any) => x.p ? [{ id: D.guild, type: 0, allow: '0', deny: bit(VER) }, { id: rol.mod, type: 0, allow: bit(VER, ESC, 16), deny: '0' }, yo] : x.l ? [{ id: D.guild, type: 0, allow: bit(VER, 16), deny: bit(ESC) }, yo] : [];
  for (const c of PLAN) {
    if (!can[c.k]) { const y = cs.find((x: any) => x.type === 4 && x.name === c.n); can[c.k] = (y ?? await dc('POST', G + '/channels', { name: c.n, type: 4, permission_overwrites: perm(c) })).id; await guarda({ can }); }
    for (const h of c.h) {
      if (can[h.k]) continue;
      const b = { name: h.n, type: h.t ?? 0, parent_id: can[c.k], permission_overwrites: perm(h), ...(h.t ? {} : { topic: h.tema, rate_limit_per_user: h.s ?? 0 }) };
      // si el canal ya existe (por ejemplo "general"), se usa ese
      const y = cs.find((x: any) => x.type === (h.t ?? 0) && x.name === h.n);
      can[h.k] = (y ? await dc('PATCH', '/channels/' + y.id, { ...b, type: undefined }) : await dc('POST', G + '/channels', b)).id; await guarda({ can });
    }
  }
  if (!D.am) {
    const ya = (await dc('GET', G + '/auto-moderation/rules').catch(() => [])).map((x: any) => x.name), acc = [{ type: 1, metadata: { custom_message: 'Ese mensaje no está permitido aquí.' } }, { type: 2, metadata: { channel_id: can.equipo } }], ex = { exempt_roles: [rol.mod] };
    for (const r of [{ name: 'Palabras ofensivas', trigger_type: 4, trigger_metadata: { presets: [2, 3] } }, { name: 'Spam', trigger_type: 3 }, { name: 'Demasiadas menciones', trigger_type: 5, trigger_metadata: { mention_total_limit: 6 } }, { name: 'Invitaciones a otros servidores', trigger_type: 1, trigger_metadata: { keyword_filter: ['*discord.gg/*', '*discord.com/invite/*'] } }])
      if (!ya.includes(r.name)) await dc('POST', G + '/auto-moderation/rules', { ...r, event_type: 1, enabled: true, actions: acc, ...ex }).catch((e) => console.log('filtro', String(e)));
    D.am = 1; await guarda({ am: 1 });
  }
  if (!D.cmd) {
    await dc('PUT', `/applications/${D.app}${G}/commands`, [{ name: 'vincular', description: 'Une tu cuenta del juego con Discord' }, { name: 'perfil', description: 'Mira tu Cazador' }, { name: 'ranking', description: 'Los mejores Cazadores' }, { name: 'calcular', description: 'Prueba una batalla antes de pelearla' }]);
    D.cmd = 1; await guarda({ cmd: 1 });
  }
  for (const [k, f] of [['inicio', mInicio], ['reglas', mReglas], ['ranking', mRanking]] as any[]) if (!msj[k]) { msj[k] = (await dc('POST', `/channels/${can[k]}/messages`, await f(D))).id; await guarda({ msj }); }
  if (!D.invita) { const i = await dc('POST', `/channels/${can.inicio}/invites`, { max_age: 0, max_uses: 0, unique: false }); D.invita = 'https://discord.gg/' + i.code; await guarda({ invita: D.invita }); }
  D.listo = 1; Object.assign(D, { can, rol, msj }); await guarda({ listo: 1, paso: 'listo', err: null, rk: Date.now() });
  await dc('POST', `/channels/${can.equipo}/messages`, { embeds: [tarjeta('Todo listo', `El servidor quedó armado. Invitación para compartir: ${D.invita}\n\nPara nombrar moderadores, dales el rol <@&${rol.mod}>.`, 0x2ecc71)], allowed_mentions: SIN }).catch(() => {});
  return true;
}

// órdenes del dueño guardadas en la base: {{can.general}} se cambia por su número y {{img:...}} por la imagen
async function ordenes(D: any) {
  const busca = (k: string) => k.split('.').reduce((o: any, x) => o?.[x], D);
  for (const o of await db('dc_ordenes')) {
    let err: string | null = null;
    try {
      // revisión de la calculadora sin gastar nada: el resultado queda anotado en la orden
      if (o.m === 'PRUEBA') { const a = await motor(o.r, {}), z = await motor(o.r, { t: 'ruina', lv: 1, tr: a.rec }); throw new Error(`prueba ok ${JSON.stringify(a.casa)} ${a.cmd.length} ${z.r ? z.r.gana + '/' + z.r.de : '-'} ${JSON.stringify(a.cal)}`); }
      const pon = (s: string) => s.replace(/\{\{([\w.]+)\}\}/g, (_, k) => { const v = busca(k); if (v == null) throw new Error('falta ' + k); return String(v); });
      let b = o.b ? pon(JSON.stringify(o.b)) : undefined; const im = b?.match(/\{\{img:([^}]+)\}\}/);
      if (b && im) { const q = await fetch(im[1]); if (!q.ok) throw new Error('imagen ' + q.status); const y = new Uint8Array(await q.arrayBuffer()); let s = ''; y.forEach((c) => s += String.fromCharCode(c)); b = b.replace(im[0], 'data:image/webp;base64,' + btoa(s)); }
      const z = await dc(o.m, pon(o.r), b ? JSON.parse(b) : undefined);
      if (o.guarda) { const [a, c] = o.guarda.split('.'), v = o.m === 'GET' ? z : z?.id; if (c) D[a] = { ...(D[a] ?? {}), [c]: v }; else D[a] = v; await guarda({ [a]: D[a] }); }
    } catch (e) { err = String(e).slice(0, 400); console.log('orden', o.id, err); }
    await db('dc_orden', { p_id: o.id, p_err: err });
  }
}

async function ponRol(D: any, u: string, r: string) {
  const G = `/guilds/${D.guild}/members/${u}`; let m;
  try { m = await dc('GET', G); } catch (e) { if (e instanceof EDc && e.st === 404) return; throw e; }
  const ids = Object.values(RK.map((k) => D.rol[k])), q = m.roles.filter((x: string) => !ids.includes(x)); if (r) q.push(D.rol[r]);
  if (q.length !== m.roles.length || q.some((x: string) => !m.roles.includes(x))) {
    for (const x of ids) if (m.roles.includes(x) && x !== D.rol[r]) await dc('DELETE', `${G}/roles/${x}`);
    if (r && !m.roles.includes(D.rol[r])) await dc('PUT', `${G}/roles/${D.rol[r]}`);
  }
}
async function vuelta(k: string) {
  const D = await db('dc_turno', { p_llave: k }); if (D.no || D.ocupado) return D.no ? 'no' : 'ocupado';
  try {
    if (!TOKEN) { await guarda({ paso: 'falta la clave' }, true); return 'sin clave'; }
    if (!await arma(D)) { await guarda({ err: null }, true); return 'falta invitar'; }
    await ordenes(D);
    const t = await db('dc_tick');
    for (const c of t.cola) {
      let ok = false; const m = c.msg;
      try { await dc('POST', `/channels/${D.can[c.canal]}/messages`, caja(c.canal === 'alertas' ? 0xff5470 : c.canal === 'avisos' ? ORO : MORADO, c.canal === 'alertas' ? null : ima(D, c.canal), texto(`## ${m.t}\n${m.c}`), m.web ? fila(enlace('Leer en la web', SITE + m.web)) : null)); ok = true; } catch (e) { console.log('mensaje', String(e)); }
      await db('dc_hecho', { p_id: c.id, p_ok: ok });
    }
    for (const r of t.roles) { try { await ponRol(D, r.dc, r.r); await db('dc_rol', { p_dc: r.dc, p_r: r.r }); } catch (e) { console.log('rol', String(e)); } }
    for (const u of t.quitar) { try { await ponRol(D, u, ''); await db('dc_quitado', { p_dc: u }); } catch (e) { console.log('quitar', String(e)); } }
    if (Date.now() - (D.rk ?? 0) > 36e5) { await dc('PATCH', `/channels/${D.can.ranking}/messages/${D.msj.ranking}`, await mRanking(D)).catch((e) => console.log('ranking', String(e))); await guarda({ rk: Date.now() }); }
    await guarda({ err: null }, true); return 'ok';
  } catch (e) { console.log('vuelta', String(e)); await guarda({ err: String(e).slice(0, 300) }, true); return 'error'; }
}

/* ---------- Botones y comandos ---------- */
const hex = (s: string) => new Uint8Array((s.match(/../g) ?? []).map((x) => parseInt(x, 16)));
async function firma(q: Request, t: string, k: string) {
  try { const s = q.headers.get('x-signature-ed25519'), h = q.headers.get('x-signature-timestamp'); if (!s || !h || Math.abs(Date.now() / 1000 - +h) > 300) return false;
    return await crypto.subtle.verify('Ed25519', await crypto.subtle.importKey('raw', hex(k), { name: 'Ed25519' }, false, ['verify']), hex(s), new TextEncoder().encode(h + t)); } catch { return false; }
}
const J = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json' } });
const solo = (d: any) => J({ type: 4, data: { flags: 64, allowed_mentions: SIN, ...d } });
const ficha = (D: any, p: any) => ({ ...caja(RC[p.r], lado(`# ${limpio(p.n)}\n**Rango ${p.r}** · Nivel ${p.l}${p.c > 1 ? ` · Ciclo ${p.c}` : ''}${p.clan ? `\n${emo(D, 'escudo')}${limpio(p.clan)}` : ''}`, cara(p)), linea, texto(`${emo(D, 'portal')}**Piso** ${num(p.p)}\n${emo(D, 'calavera')}**Torre** ${num(p.t)}\n${emo(D, 'tropas')}**Ejército** ${num(p.w)}${p.copas == null ? '' : `\n${emo(D, 'corona')}**Copas** ${num(p.copas)}`}`)), flags: V2 | 64 });
const EV: Record<string, string> = { codigo: 'Ese código no sirve o ya venció. En el juego, entra a Cazador, luego Ajustes, toca Discord y copia el código nuevo.', ya: 'Esa cuenta ya está vinculada.', intentos: 'Demasiados intentos. Prueba otra vez en una hora.' };

/* ---------- Calculadora de batallas: el motor del juego resuelve con la partida del jugador y la base cobra ---------- */
const LET = ['g', 'a', 'j', 's'], UNI = ['Guerreros', 'Arqueros', 'Jinetes', 'Sanadores'], RKE = ['E', 'D', 'C', 'B', 'A', 'S'], CIE = ['Ninguna', 'Poca', 'Media', 'Alta'], TIT: Record<string, string> = { ruina: 'Atacar una ruina', ataque: 'Atacar una base', defensa: 'Defender mi base' };
const suma = (o: any) => LET.reduce((s, k) => s + (o?.[k] || 0), 0), corto = (o: any) => LET.map((k) => Math.round(o?.[k] || 0).toString(36)).join('.'), largo = (s: string) => Object.fromEntries((s || '').split('.').map((x, i) => [LET[i], parseInt(x, 36) || 0]));
const lee4 = (s: string) => { const n = (s || '').toLowerCase().replace(/(\d)\.(?=\d{3}(\D|$))/g, '$1').match(/\d+(?:\.\d+)?\s*(?:mil|k|m)?(?![a-z])/g) ?? []; return Object.fromEntries(LET.map((k, i) => { const x = n[i] ?? '0', v = parseFloat(x) * (/mil|k/.test(x) ? 1e3 : /m/.test(x) ? 1e6 : 1); return [k, Math.min(1e7, Math.max(0, Math.floor(v) || 0))]; })); };
async function motor(u: string, calc: unknown) {
  const k = llave(), x = await fetch(env('SUPABASE_URL') + '/functions/v1/faenas', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-motor': k, apikey: env('SUPABASE_ANON_KEY'), Authorization: 'Bearer ' + (k.startsWith('sb_') ? env('SUPABASE_ANON_KEY') : k) }, body: JSON.stringify({ calc, dc: u }) }), j = await x.json().catch(() => ({}));
  if (!x.ok) throw new Error(j.message || 'motor ' + x.status); return j;
}
const EC = (e: unknown) => { const m = String((e as Error)?.message ?? e); return /vincula/.test(m) ? 'vincula' : /sb_obolos/.test(m) ? 'No te alcanzan los Óbolos. No se cobró nada.' : /sin_base/.test(m) ? 'Abre primero el PvP en el juego, para registrar tu base.' : /calc_dia/.test(m) ? 'Llegaste al máximo de cálculos de hoy.' : /sin_tropas/.test(m) ? 'Faltan tropas en uno de los lados.' : /rapido/.test(m) ? 'Vas muy rápido. Espera un minuto.' : /suspendido/.test(m) ? 'Tu cuenta está suspendida.' : /mantenimiento/.test(m) ? 'El juego está en mantenimiento. Vuelve en un rato.' : /fa_cuenta/.test(m) ? 'Abre el juego una vez para guardar tu partida y prueba de nuevo.' : 'No se pudo calcular. No se cobró nada.'; };
const cobro = (c: any) => c.pase ? 'Incluido en tu pase' : c.gratis > 0 ? 'Tienes **1 cálculo gratis** hoy' : `Cuesta **${c.costo} Óbolos** · tienes ${num(c.n)}`;
const edita = (i: any, D: any, b: any) => dc('PATCH', `/webhooks/${D.app}/${i.token}/messages/@original`, { content: '', embeds: [], components: [], allowed_mentions: SIN, ...b });
// contesta al instante y sigue trabajando: Discord solo espera 3 segundos
function luego(i: any, D: any, t: number, f: () => Promise<any>) {
  const p = (async () => { try { await edita(i, D, await f()); } catch (e) { const m = EC(e); console.log('calcular', String(e).slice(0, 200)); await edita(i, D, m === 'vincula' ? { content: 'Primero vincula tu cuenta.', components: [fila(boton('Vincular mi cuenta', 'vincular', 1))] } : { content: m }).catch((x) => console.log('edita', String(x).slice(0, 200))); } })();
  (globalThis as any).EdgeRuntime?.waitUntil?.(p); (globalThis as any).__p = p; return J(t === 5 ? { type: 5, data: { flags: 64 } } : { type: 6 });
}
const bts = (c: string, s: string, a: any) => fila(boton('Ruina', `kb|ruina|${c}|${s}|${corto(a.rec)}`, 1), boton('Atacar una base', `kb|ataque|${c}|${s}|${corto(a.rec)}`, 1), boton('Defender', `kb|defensa|${c}|${s}|${corto(a.gar ?? a.casa)}`, 1));
async function panel(u: string, D: any) {
  const a = await motor(u, {}), L = LET.map((k, n) => `${UNI[n]}: **${num(a.casa[k])}**`).join('\n');
  return { embeds: [tarjeta('Calculadora de batallas', `Prueba una batalla antes de pelearla. Usa tu fuerza, tu ciencia y tu comandante de verdad.\n\n**Tus tropas en casa**\n${L}\n\n${cobro(a.cal)}`, MORADO)], components: [
    ...(a.cmd.length ? [fila({ type: 3, custom_id: 'kc', placeholder: 'Comandante (opcional)', options: [{ label: 'Sin comandante', value: '-' }, ...a.cmd.slice(0, 24).map((c: any) => ({ label: `${c.n} · Rango ${c.r}`.slice(0, 100), value: c.id, description: c.tx.slice(0, 100) || undefined }))] })] : []),
    fila({ type: 3, custom_id: 'ks', placeholder: 'Ciencia del rival (solo para bases)', options: CIE.map((n, x) => ({ label: 'Ciencia del rival: ' + n.toLowerCase(), value: String(x) })) }), bts('-', '1', a)] };
}
// los menús solo cambian lo que llevan escondido los botones
function elige(i: any) {
  const v = i.data.values[0], p = i.data.custom_id === 'kc' ? 2 : 3, C = i.message.components;
  for (const f of C) for (const b of f.components) { if (b.custom_id === i.data.custom_id) b.options.forEach((o: any) => o.default = o.value === v); if (b.custom_id?.startsWith('kb|')) { const z = b.custom_id.split('|'); z[p] = v; b.custom_id = z.join('|'); } }
  return J({ type: 7, data: { components: C } });
}
function pregunta(id: string) {
  const [, t, c, s, tr] = id.split('|'), T = largo(tr), W = (o: any) => suma(o) ? LET.map((k) => o[k] || 0).join(' ') : '', ca = (k: string, l: string, v: string, pl: string, r = true) => fila({ type: 4, custom_id: k, style: 1, label: l, value: v || undefined, placeholder: pl, required: r, max_length: 60 }), O = 'Guerreros Arqueros Jinetes Sanadores';
  const L = [ca('tr', t === 'defensa' ? 'Mi defensa' : 'Mis tropas', W(T), O)];
  if (t === 'ruina') L.push(ca('lv', 'Nivel de la ruina', '', 'Ejemplo: 5'), ca('ag', '¿Tiene Señor de la Ruina? (sí o no)', 'no', 'no'), ca('en', 'Defensores (vacío: los típicos)', '', O, false));
  else L.push(ca('en', t === 'defensa' ? 'Tropas del atacante' : 'Tropas del rival', '', O), ca('rc', 'Su Rango y el nivel de su Cuartel', '', 'Ejemplo: C 12'), ...(t === 'ataque' ? [ca('wl', 'Nivel de su Muralla', '5', '0 a 20')] : []));
  return J({ type: 9, data: { custom_id: `kz|${t}|${c}|${s}`, title: TIT[t], components: L } });
}
function arma4(i: any) {
  const [, t, c, s] = i.data.custom_id.split('|'), V: any = {}; for (const f of i.data.components) { const x = f.component ?? f.components?.[0]; if (x) V[x.custom_id] = String(x.value ?? '').trim(); }
  const q: any = { t, tr: lee4(V.tr), cmd: c === '-' ? null : c, ci: +s || 0 };
  if (suma(lee4(V.en))) q.en = lee4(V.en); if (!suma(q.tr) || (t !== 'ruina' && !q.en)) throw new Error('sin_tropas');
  if (t === 'ruina') { q.lv = Math.max(1, Math.min(40, parseInt(V.lv) || 1)); q.ag = /^s/i.test(V.ag) ? 1 : 0; }
  else { const m = (V.rc || '').toUpperCase(); q.r = Math.max(0, RKE.indexOf(m.match(/(?:^|[^A-Z])([EDCBAS])(?![A-Z])/)?.[1] ?? 'E')); q.cu = parseInt(m.match(/\d+/)?.[0] ?? '1'); q.wl = parseInt(V.wl) || 0; }
  return q;
}
async function resuelve(u: string, id: string, q: any) {
  const m = await motor(u, q); if (q.t === 'ruina' && !m.r) throw new Error('sin_tropas');
  const j = await db('dc_calc_usa', { p_dc: u, p_id: id, p: m.p }), r = m.r ?? j, w = r.gana / r.de, N = suma(q.tr), D = q.t === 'defensa', pc = (v: number) => N ? ` (${v >= .5 && v / N < .005 ? '<1' : Math.round(v / N * 100)} %)` : '', P = Math.round(w * 100), B = Math.round(w * 12);
  const F = [[D ? 'Mueren tus defensores' : q.t === 'ruina' ? 'Pierdes' : 'Mueren', num(r.mue) + pc(r.mue)], ...(r.her != null ? [['Van a la Enfermería', num(r.her)]] : []), ...(!D && r.rev >= 1 ? [['Reviven tus Sanadores', num(r.rev)]] : []), [D ? 'Bajas del atacante' : 'Bajas del rival', num(r.el)]];
  const h = w >= 1 ? 'Victoria segura' : w <= 0 ? 'Derrota segura' : w >= .8 ? 'Muy probable que ganes' : w >= .5 ? 'Puede salir bien o mal' : w > .2 ? 'Es más probable perder' : 'Casi seguro que pierdes', lista = (o: any) => LET.map((k, n) => o?.[k] ? `${UNI[n]} ${num(o[k])}` : '').filter(Boolean).join(' · ');
  return { embeds: [tarjeta(h, `# ${w > 0 && P < 1 ? '<1' : w < 1 && P > 99 ? '>99' : P} %\n${'█'.repeat(B)}${'░'.repeat(12 - B)}\nde ${D ? 'aguantar el ataque' : 'ganar'}`, w >= .8 ? 0x4cd97b : w >= .5 ? ORO : 0xff6a5a, { fields: [...F.map(([name, value]) => ({ name, value, inline: true })), { name: D ? 'Tu defensa' : 'Tus tropas', value: lista(q.tr) }, { name: q.t === 'ruina' ? `Defensores · ruina nivel ${q.lv}${q.ag ? ' con Señor' : ''}` : `Rival · Rango ${RKE[q.r]}, Cuartel ${q.cu}${q.t === 'ataque' ? `, Muralla ${q.wl}` : ''}`, value: lista(m.en) }], footer: { text: `${j.pago ? `Pagaste ${j.pago} Óbolos` : 'No te costó nada'} · Son promedios: la suerte puede cambiarlos` } })], components: [fila(boton('Calcular otra', 'calcular'))] };
}

async function toca(i: any, D: any) {
  if (i.type === 1) return J({ type: 1 });
  if (i.guild_id !== D.guild) return solo({ content: 'Este bot solo funciona en el Discord oficial de Project Reborn.' });
  const u = i.member.user.id, a = i.data.custom_id ?? i.data.name;
  if (a === 'vincular' && i.type !== 5) return J({ type: 9, data: { custom_id: 'codigo', title: 'Vincular mi cuenta', components: [fila({ type: 4, custom_id: 'c', style: 1, label: 'Código que te da el juego', placeholder: 'Ejemplo: K7M2QX', min_length: 6, max_length: 8, required: true })] } });
  if (a === 'codigo') {
    const c = i.data.components[0].components[0].value, r = await db('dc_vincula', { p_dc: u, p_codigo: c });
    if (r.e) return solo({ content: EV[r.e] ?? 'No se pudo vincular. Inténtalo otra vez.' });
    // el rol se pone al momento; si falla, lo pone la siguiente vuelta
    const f = ponRol(D, u, r.r).then(() => db('dc_rol', { p_dc: u, p_r: r.r })).catch((e) => console.log('rol', String(e))); (globalThis as any).EdgeRuntime?.waitUntil?.(f);
    return solo({ embeds: [tarjeta('Cuenta vinculada', `Hola, **${limpio(r.n)}**. Ya tienes el rol de **Rango ${r.r}** y se actualizará solo.${r.premio ? '\n\nTe dejamos **100 invocaciones** en los mensajes del juego.' : ''}`, 0x2ecc71)] });
  }
  if (a === 'perfil') { const p = await db('dc_perfil', { p_dc: u }); return p ? J({ type: 4, data: ficha(D, p) }) : solo({ content: 'Primero vincula tu cuenta.', components: [fila(boton('Vincular mi cuenta', 'vincular', 1))] }); }
  if (a === 'ranking') { const m = await mRanking(D); return J({ type: 4, data: { ...m, flags: V2 | 64 } }); }
  if (a === 'calcular') return luego(i, D, 5, () => panel(u, D));
  if (a === 'kc' || a === 'ks') return elige(i);
  if (a.startsWith('kb|')) return pregunta(a);
  if (a.startsWith('kz|')) return luego(i, D, 5, async () => {
    const q = arma4(i), id = await db('dc_calc_pon', { p_dc: u, p_q: q }), c = (await motor(u, {})).cal;
    if (c.pase || c.gratis > 0) return await resuelve(u, id, q);
    if (c.n < c.costo) return { content: `Cada cálculo cuesta ${c.costo} Óbolos y tienes ${num(c.n)}. Mañana tienes otro gratis.` };
    return { embeds: [tarjeta('¿Calcular esta batalla?', `${TIT[q.t]}\nCuesta **${c.costo} Óbolos** y tienes ${num(c.n)}.`, ORO)], components: [fila(boton(`Calcular por ${c.costo} Óbolos`, 'kp|' + id, 3), boton('Cancelar', 'kx'))] };
  });
  if (a.startsWith('kp|')) return luego(i, D, 6, async () => { const id = a.slice(3), q = await db('dc_calc_q', { p_dc: u, p_id: id }); if (!q) return { content: 'Ese cálculo ya venció. Escribe /calcular otra vez.' }; return await resuelve(u, id, q); });
  if (a === 'kx') return J({ type: 7, data: { content: 'Cancelado. No se cobró nada.', embeds: [], components: [] } });
  return solo({ content: 'Ese botón ya no está disponible.' });
}

Deno.serve(async (q: Request) => {
  try {
    if (q.method === 'GET') {
      const D = await db('dc_datos');
      if (D.app && !D.guild) return Response.redirect(`https://discord.com/oauth2/authorize?client_id=${D.app}&scope=bot%20applications.commands&permissions=${PERM}`, 302);
      return D.invita ? Response.redirect(D.invita, 302) : new Response(D.app ? 'El bot ya entró y está armando el servidor. Espera un par de minutos.' : D.err ? 'La clave del bot no funciona. Cópiala otra vez.' : 'Todavía falta la clave del bot. Si la acabas de pegar, espera un minuto y vuelve a abrir este enlace.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    if (q.method !== 'POST') return J({}, 405);
    const k = q.headers.get('x-llave'); if (k) { const r = await vuelta(k); return J({ r }, r === 'no' ? 401 : 200); }
    const t = await q.text(); if (t.length > 2e5) return J({}, 413);
    const D = await db('dc_datos'); if (!D.clave || !await firma(q, t, D.clave)) return new Response('firma', { status: 401 });
    return await toca(JSON.parse(t), D);
  } catch (e) { console.log('error', String(e)); return J({ e: 'error' }, 500); }
});
