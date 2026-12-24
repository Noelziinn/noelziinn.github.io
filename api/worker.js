/* =========================================================
   NOELZINN SCOTT — BACKEND DO CONTADOR DE VISITAS
   Cloudflare Worker + D1
   ========================================================= */
/* Página do painel privado de acessos (servida em /admin pelo Worker) */
const adminPageHtml = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<title>Acessos · NoelZiinn Scott</title>
<style>
  :root{--navy:#071A2C;--navy2:#0E2C47;--cyan:#7FE7FF;--blue:#78C6FF;--ink:#12304A;--muted:#5E7A90;--b5:#EAF7FF;--glass:rgba(255,255,255,.72)}
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;font-family:'Segoe UI',system-ui,-apple-system,sans-serif;color:var(--ink);background:radial-gradient(1200px 600px at 15% -10%,#BCE7FF 0%,transparent 55%),radial-gradient(900px 500px at 100% 0%,#D6F0FF 0%,transparent 50%),#EAF7FF;padding:32px 18px 60px}
  .wrap{max-width:1120px;margin:0 auto}
  header{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:26px}
  h1{margin:0;font-size:26px;letter-spacing:-.5px;color:var(--navy2)}
  .sub{font-size:13px;color:var(--muted);margin-top:4px}
  .badge{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--cyan);background:var(--navy2);padding:7px 12px;border-radius:999px}
  .card{background:var(--glass);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.85);border-radius:20px;box-shadow:0 18px 50px rgba(24,89,140,.12);padding:22px}
  #login{max-width:400px;margin:60px auto}
  #login h2{margin:0 0 6px;font-size:20px;color:var(--navy2)}
  #login p{margin:0 0 18px;font-size:13px;color:var(--muted)}
  label{display:block;font-size:12px;font-weight:600;color:var(--muted);margin-bottom:6px}
  input,select{width:100%;font:inherit;font-size:14px;padding:10px 12px;border:1px solid #C9E4F7;border-radius:11px;background:#fff;color:var(--ink);outline:none}
  input:focus,select:focus{border-color:#3E9BE8;box-shadow:0 0 0 3px rgba(62,155,232,.15)}
  button{font:inherit;font-size:13px;font-weight:600;border:0;border-radius:11px;padding:10px 16px;cursor:pointer;background:var(--navy2);color:#fff;transition:transform .15s,background .15s}
  button:hover{background:#16426A;transform:translateY(-1px)}
  button.sec{background:#DCEFFD;color:var(--navy2)}
  button.sec:hover{background:#C8E7FC}
  .row{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}
  .row>*{flex:1 1 140px}
  .row>button{flex:0 0 auto}
  .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px}
  .stat{padding:18px 20px}
  .stat strong{display:block;font-size:32px;line-height:1.1;color:#2D86D8}
  .stat span{font-size:12px;color:var(--muted);font-weight:600}
  .filters{margin-bottom:16px}
  .filters .row{margin-top:8px}
  .filters .row .wide{flex:2 1 220px}
  .toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
  .toolbar .info{font-size:12px;color:var(--muted)}
  .table-wrap{overflow-x:auto;border-radius:14px;border:1px solid #D5EAF9;background:#fff}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th,td{padding:11px 12px;text-align:left;border-bottom:1px solid #EDF6FC;white-space:nowrap}
  th{background:#F3FAFF;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
  tr:last-child td{border-bottom:0}
  td.mono{font-family:ui-monospace,Consolas,monospace;font-size:12px;color:#2D86D8}
  .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#22c55e;margin-right:5px}
  .err{color:#C62828;font-size:12px;margin-top:10px;min-height:16px}
  .pager{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;font-size:12px;color:var(--muted)}
  .hidden{display:none}
  @media(max-width:700px){.stats{grid-template-columns:1fr}h1{font-size:22px}}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <h1>Acessos ao portfólio</h1>
      <div class="sub">Painel privado · dados técnicos anônimos (sem identidade pessoal)</div>
    </div>
    <span class="badge">Privado</span>
  </header>

  <section class="card" id="login">
    <h2>Entrar no painel</h2>
    <p>Digite a senha configurada no Cloudflare Worker (ADMIN_KEY).</p>
    <label for="key">Senha</label>
    <input id="key" type="password" autocomplete="current-password" placeholder="••••••••">
    <div class="err" id="loginErr"></div>
    <div class="row" style="margin-top:8px"><button id="btnLogin" style="flex:0 0 auto">Entrar</button></div>
  </section>

  <main id="dash" class="hidden">
    <div class="stats">
      <div class="card stat"><strong id="stTotal">0</strong><span>Total de visitas</span></div>
      <div class="card stat"><strong id="st24h">0</strong><span>Últimas 24 horas</span></div>
      <div class="card stat"><strong id="stOnline">0</strong><span><i class="dot"></i>Online agora (5 min)</span></div>
    </div>

    <section class="card filters">
      <div class="row">
        <div class="wide"><label for="fQ">Buscar</label><input id="fQ" placeholder="IP, navegador, origem ou ID"></div>
        <div><label for="fCountry">País</label><select id="fCountry"><option value="ALL">Todos</option></select></div>
        <div><label for="fFrom">De</label><input id="fFrom" type="date"></div>
        <div><label for="fTo">Até</label><input id="fTo" type="date"></div>
      </div>
      <div class="row" style="margin-top:12px">
        <button id="btnFilter">Aplicar filtros</button>
        <button id="btnClear" class="sec">Limpar</button>
        <button id="btnRefresh" class="sec">Atualizar</button>
        <button id="btnExport" class="sec">Exportar CSV</button>
        <button id="btnLogout" class="sec">Sair</button>
      </div>
    </section>

    <section class="card">
      <div class="toolbar">
        <span class="info" id="info">Carregando…</span>
        <span class="info" id="retention"></span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr>
            <th>Data / hora (BRT)</th><th>IP mascarado</th><th>País</th><th>Aparelho</th>
            <th>Navegador / SO</th><th>Origem</th><th>ID visitante</th>
          </tr></thead>
          <tbody id="tbody"><tr><td colspan="7" style="color:#5E7A90">Carregando registros…</td></tr></tbody>
        </table>
      </div>
      <div class="pager">
        <span id="pageInfo"></span>
        <div class="row" style="flex:0 0 auto">
          <button id="btnPrev" class="sec">← Anterior</button>
          <button id="btnNext" class="sec">Próxima →</button>
        </div>
      </div>
    </section>
  </main>
</div>

<script>
(function(){
  'use strict';
  var LIMIT = 50;
  var offset = 0;
  var countriesLoaded = false;

  var $ = function(id){ return document.getElementById(id); };
  function hide(el){ el.classList.add('hidden'); }
  function show(el){ el.classList.remove('hidden'); }
  function fmtNum(n){ return Number(n || 0).toLocaleString('pt-BR'); }
  function fmtDate(ms){ return new Date(ms).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'}); }

  function params(){
    var p = new URLSearchParams();
    p.set('limit', String(LIMIT));
    p.set('offset', String(offset));
    var q = $('fQ').value.trim();
    var c = $('fCountry').value;
    var from = $('fFrom').value;
    var to = $('fTo').value;
    if(q) p.set('q', q);
    if(c && c !== 'ALL') p.set('country', c);
    if(from) p.set('from', String(new Date(from + 'T00:00:00-03:00').getTime()));
    if(to) p.set('to', String(new Date(to + 'T23:59:59-03:00').getTime()));
    return p;
  }

  async function api(path){
    var res = await fetch(path, {credentials:'same-origin', cache:'no-store'});
    if(res.status === 401){ hide($('dash')); show($('login')); throw new Error('Sessão expirada'); }
    if(!res.ok){ var d = await res.json().catch(function(){return {}}); throw new Error(d.error || 'Erro ' + res.status); }
    return res.json();
  }

  function render(data){
    $('stTotal').textContent = fmtNum(data.stats.total);
    $('st24h').textContent = fmtNum(data.stats.last24h);
    $('stOnline').textContent = fmtNum(data.stats.online);
    $('retention').textContent = 'Histórico mantido por ' + data.retentionDays + ' dias';
    var body = $('tbody');
    body.textContent = '';
    if(!data.rows.length){
      var tr = document.createElement('tr');
      var td = document.createElement('td');
      td.colSpan = 7;
      td.style.color = '#5E7A90';
      td.textContent = 'Nenhum acesso encontrado para este filtro.';
      tr.appendChild(td);
      body.appendChild(tr);
    }
    data.rows.forEach(function(r){
      var tr = document.createElement('tr');
      var cells = [
        fmtDate(r.visit_at),
        r.ip_masked || '—',
        r.country || '—',
        r.device || '—',
        (String(r.browser || '').split(' (')[0]) + ' · ' + (r.os || ''),
        r.referrer || 'Direto',
        String(r.visitor_id || '').slice(0, 12)
      ];
      cells.forEach(function(text, i){
        var td = document.createElement('td');
        td.textContent = text;
        if(i === 1 || i === 6) td.className = 'mono';
        if(i === 4) td.title = r.browser || '';
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
    $('info').textContent = fmtNum(data.total) + ' acesso(s) no filtro';
    $('pageInfo').textContent = data.rows.length
      ? 'Mostrando ' + (offset + 1) + '–' + (offset + data.rows.length) + ' de ' + fmtNum(data.total)
      : 'Nenhum registro';
    $('btnPrev').disabled = offset === 0;
    $('btnNext').disabled = offset + LIMIT >= data.total;
    if(!countriesLoaded){
      countriesLoaded = true;
      var seen = {};
      data.rows.forEach(function(r){ if(r.country && r.country !== 'XX') seen[r.country] = true; });
      Object.keys(seen).sort().forEach(function(code){
        var opt = document.createElement('option');
        opt.value = code;
        opt.textContent = code;
        $('fCountry').appendChild(opt);
      });
    }
  }

  async function load(){
    try {
      var data = await api('/api/admin/visits?' + params().toString());
      show($('dash'));
      render(data);
    } catch(err){
      if(err.message !== 'Sessão expirada') $('info').textContent = err.message;
    }
  }

  $('btnLogin').addEventListener('click', async function(){
    $('loginErr').textContent = '';
    try {
      var res = await fetch('/api/admin/login', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        credentials:'same-origin',
        body:JSON.stringify({key:$('key').value})
      });
      var d = await res.json().catch(function(){return {}});
      if(!res.ok){ $('loginErr').textContent = d.error || 'Falha ao entrar'; return; }
      $('key').value = '';
      countriesLoaded = false;
      load();
    } catch(err){ $('loginErr').textContent = 'Erro de conexão'; }
  });
  $('key').addEventListener('keydown', function(e){ if(e.key === 'Enter') $('btnLogin').click(); });

  $('btnFilter').addEventListener('click', function(){ offset = 0; load(); });
  $('btnClear').addEventListener('click', function(){
    $('fQ').value = ''; $('fCountry').value = 'ALL'; $('fFrom').value = ''; $('fTo').value = '';
    offset = 0; load();
  });
  $('btnRefresh').addEventListener('click', load);
  $('btnPrev').addEventListener('click', function(){ offset = Math.max(0, offset - LIMIT); load(); });
  $('btnNext').addEventListener('click', function(){ offset += LIMIT; load(); });
  $('btnExport').addEventListener('click', function(){
    var p = params(); p.delete('limit'); p.delete('offset');
    window.location.href = '/api/admin/export?' + p.toString();
  });
  $('btnLogout').addEventListener('click', async function(){
    await fetch('/api/admin/logout', {method:'POST', credentials:'same-origin'});
    hide($('dash')); show($('login'));
  });

  load();
  setInterval(function(){ if(!$('dash').classList.contains('hidden')) load(); }, 30000);
})();
</script>
</body>
</html>`;

const ALLOWED_ORIGINS = new Set(['https://noelziinn.github.io']);
const LOCAL_ORIGIN_RE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const SESSION_COOKIE = 'nv_admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const ONLINE_WINDOW_MS = 5 * 60 * 1000;
const DEDUPE_WINDOW_MS = 30 * 60 * 1000;
const RETENTION_DAYS = 180;
const BOT_RE = /bot|crawler|spider|slurp|headless|lighthouse|curl|wget|python-requests|facebookexternalhit|bingpreview|googleinspection|preview/i;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const origin = request.headers.get('Origin');

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    try {
      if (path === '/api/visit' && request.method === 'POST') {
        return withCors(await handleVisit(request, env, ctx), origin);
      }
      if (path === '/api/stats' && request.method === 'GET') {
        return withCors(json(await getStats(env)), origin);
      }
      if (path === '/admin' && request.method === 'GET') {
        return html(adminPageHtml, {
          'Cache-Control': 'no-store',
          'X-Robots-Tag': 'noindex, nofollow',
        });
      }
      if (path === '/api/admin/login' && request.method === 'POST') {
        return handleLogin(request, env);
      }
      if (path === '/api/admin/logout' && request.method === 'POST') {
        return handleLogout();
      }
      if (path === '/api/admin/visits' && request.method === 'GET') {
        if (!(await isAuthenticated(request, env))) return unauthorized();
        return handleAdminVisits(url, env);
      }
      if (path === '/api/admin/export' && request.method === 'GET') {
        if (!(await isAuthenticated(request, env))) return unauthorized();
        return handleExport(url, env);
      }
      return withCors(json({ error: 'Não encontrado' }, 404), origin);
    } catch (err) {
      console.error('Erro no worker:', err);
      return withCors(json({ error: 'Erro interno' }, 500), origin);
    }
  },
};

/* ---------- VISITA PÚBLICA ---------- */
async function handleVisit(request, env, ctx) {
  let payload = {};
  try { payload = await request.json(); } catch (_) { payload = {}; }

  const visitorId = typeof payload.visitorId === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(payload.visitorId)
    ? payload.visitorId
    : null;
  if (!visitorId) return json({ error: 'visitorId inválido' }, 400);

  const ua = request.headers.get('User-Agent') || '';
  if (BOT_RE.test(ua)) return json({ ok: true, ignored: 'bot', ...(await getStats(env)) });

  const ip = request.headers.get('CF-Connecting-IP')
    || (request.headers.get('X-Forwarded-For') || '').split(',')[0].trim()
    || 'unknown';
  const country = (request.headers.get('CF-IPCountry') || 'XX').toUpperCase();
  const now = Date.now();
  const ipHash = await hashIp(ip, env.IP_SALT || env.ADMIN_KEY || 'noelziinn');
  const info = parseUserAgent(ua);
  const referrer = cleanReferrer(request.headers.get('Referer'));
  const pagePath = new URL(request.url).pathname.slice(0, 200);

  // Não contabiliza recarregamentos da mesma pessoa em menos de 30 minutos
  const recent = await env.DB.prepare(
    'SELECT id FROM visits WHERE visitor_id = ? AND visit_at >= ? ORDER BY visit_at DESC LIMIT 1'
  ).bind(visitorId, now - DEDUPE_WINDOW_MS).first();

  if (!recent) {
    // Limite anti-spam por IP: até 4 novos visitantes a cada 10 segundos
    const burst = await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM visits WHERE ip_hash = ? AND visit_at >= ?'
    ).bind(ipHash, now - 10000).first();

    if ((burst?.n || 0) < 4) {
      await env.DB.prepare(
        `INSERT INTO visits
           (visitor_id, ip_hash, ip_masked, country, browser, os, device, referrer, path, visit_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        visitorId,
        ipHash,
        maskIp(ip),
        country,
        info.browser,
        info.os,
        info.device,
        referrer,
        pagePath,
        now
      ).run();
    }
  }

  // Limpeza ocasional: mantém só os últimos RETENTION_DAYS dias
  if (ctx && Math.random() < 0.005) {
    const cutoff = now - RETENTION_DAYS * 86400000;
    ctx.waitUntil(env.DB.prepare('DELETE FROM visits WHERE visit_at < ?').bind(cutoff).run());
  }

  return json({ ok: true, ...(await getStats(env)) });
}

async function getStats(env) {
  const now = Date.now();
  const [total, online, last24h] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS n FROM visits').first(),
    env.DB.prepare('SELECT COUNT(DISTINCT visitor_id) AS n FROM visits WHERE visit_at >= ?')
      .bind(now - ONLINE_WINDOW_MS).first(),
    env.DB.prepare('SELECT COUNT(*) AS n FROM visits WHERE visit_at >= ?')
      .bind(now - 86400000).first(),
  ]);
  return {
    total: total?.n || 0,
    online: online?.n || 0,
    last24h: last24h?.n || 0,
  };
}

/* ---------- PAINEL PRIVADO ---------- */
async function handleLogin(request, env) {
  if (!env.ADMIN_KEY) return json({ error: 'ADMIN_KEY não configurado' }, 500);
  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  if (!(await checkKey(body.key, env))) return json({ error: 'Senha incorreta' }, 401);

  const token = await makeSession(env, Date.now());
  return json({ ok: true }, 200, {
    'Set-Cookie': `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  });
}

function handleLogout() {
  return json({ ok: true }, 200, {
    'Set-Cookie': `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`,
  });
}

async function handleAdminVisits(url, env) {
  const limit = Math.min(500, Math.max(1, Number(url.searchParams.get('limit')) || 50));
  const offset = Math.max(0, Number(url.searchParams.get('offset')) || 0);
  const { where, binds } = buildFilters(url.searchParams);

  const [rowsRes, totalRes, stats] = await Promise.all([
    env.DB.prepare(
      `SELECT id, visitor_id, ip_masked, country, browser, os, device, referrer, path, visit_at
       FROM visits ${where} ORDER BY visit_at DESC LIMIT ? OFFSET ?`
    ).bind(...binds, limit, offset).all(),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM visits ${where}`).bind(...binds).first(),
    getStats(env),
  ]);

  return json({
    rows: rowsRes.results || [],
    total: totalRes?.n || 0,
    stats,
    retentionDays: RETENTION_DAYS,
  });
}

async function handleExport(url, env) {
  const { where, binds } = buildFilters(url.searchParams);
  const res = await env.DB.prepare(
    `SELECT visit_at, ip_masked, country, device, browser, os, referrer, path, visitor_id
     FROM visits ${where} ORDER BY visit_at DESC LIMIT 5000`
  ).bind(...binds).all();

  const header = ['Data/hora (BRT)', 'IP mascarado', 'País', 'Aparelho', 'Navegador', 'Sistema', 'Origem', 'Página', 'ID visitante'];
  const lines = [header.map(csvCell).join(',')];
  for (const r of (res.results || [])) {
    lines.push([
      new Date(r.visit_at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
      r.ip_masked, r.country, r.device, r.browser, r.os, r.referrer, r.path, r.visitor_id,
    ].map(csvCell).join(','));
  }

  return new Response('\uFEFF' + lines.join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="visitas-portfolio.csv"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function buildFilters(params) {
  const clauses = [];
  const binds = [];
  const country = (params.get('country') || '').trim();
  const q = (params.get('q') || '').trim();
  const from = Number(params.get('from')) || null;
  const to = Number(params.get('to')) || null;

  if (country && country !== 'ALL') {
    clauses.push('country = ?');
    binds.push(country.slice(0, 8));
  }
  if (q) {
    const like = `%${q.slice(0, 80)}%`;
    clauses.push('(ip_masked LIKE ? OR browser LIKE ? OR os LIKE ? OR referrer LIKE ? OR visitor_id LIKE ?)');
    binds.push(like, like, like, like, like);
  }
  if (from) { clauses.push('visit_at >= ?'); binds.push(from); }
  if (to) { clauses.push('visit_at <= ?'); binds.push(to); }

  return { where: clauses.length ? 'WHERE ' + clauses.join(' AND ') : '', binds };
}

async function isAuthenticated(request, env) {
  if (!env.ADMIN_KEY) return false;
  const cookies = parseCookie(request.headers.get('Cookie'));
  const token = cookies[SESSION_COOKIE];
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const exp = Number(parts[0]);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = await hmacSha256(env.ADMIN_KEY, 'session:' + exp);
  return timingSafeEqual(parts[1], expected);
}

function unauthorized() {
  return json({ error: 'Não autorizado' }, 401, { 'Cache-Control': 'no-store' });
}

async function makeSession(env, now) {
  const exp = now + SESSION_TTL_MS;
  const sig = await hmacSha256(env.ADMIN_KEY, 'session:' + exp);
  return exp + '.' + sig;
}

/* ---------- UTILITÁRIOS ---------- */
function corsHeaders(origin) {
  if (!origin || !(ALLOWED_ORIGINS.has(origin) || LOCAL_ORIGIN_RE.test(origin))) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function withCors(response, origin) {
  const headers = corsHeaders(origin);
  for (const [k, v] of Object.entries(headers)) response.headers.set(k, v);
  return response;
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders },
  });
}

function html(body, extraHeaders = {}) {
  return new Response(body, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...extraHeaders },
  });
}

function parseCookie(header) {
  const out = {};
  for (const part of (header || '').split(';')) {
    const i = part.indexOf('=');
    if (i === -1) continue;
    out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hmacSha256(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function checkKey(provided, env) {
  if (typeof provided !== 'string' || !provided || !env.ADMIN_KEY) return false;
  const [a, b] = await Promise.all([sha256(provided), sha256(env.ADMIN_KEY)]);
  return timingSafeEqual(a, b);
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hashIp(ip, salt) {
  return sha256(salt + ':' + ip);
}

function maskIp(ip) {
  if (ip.includes(':')) {
    const parts = ip.split(':').filter(Boolean);
    return (parts.slice(0, 2).join(':') || '::') + '::****';
  }
  const parts = ip.split('.');
  if (parts.length === 4) return parts[0] + '.' + parts[1] + '.***.***';
  return '***.***.***.***';
}

function parseUserAgent(ua) {
  if (!ua) return { browser: 'Desconhecido', os: 'Desconhecido', device: 'Desktop' };
  const browser = /Edg\//.test(ua) ? 'Edge'
    : /OPR\//.test(ua) ? 'Opera'
    : /Firefox\//.test(ua) ? 'Firefox'
    : /Chrome\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari'
    : 'Outro';
  const os = /Windows/.test(ua) ? 'Windows'
    : /Android/.test(ua) ? 'Android'
    : /iPhone|iPad|iPod/.test(ua) ? 'iOS'
    : /Mac OS X|Macintosh/.test(ua) ? 'macOS'
    : /Linux/.test(ua) ? 'Linux'
    : 'Outro';
  const device = /Mobile|Android|iPhone|iPod/.test(ua) ? 'Mobile'
    : /iPad|Tablet/.test(ua) ? 'Tablet'
    : 'Desktop';
  return { browser: browser + ' (' + ua.slice(0, 90) + ')', os, device };
}

function cleanReferrer(ref) {
  if (!ref) return 'Direto';
  try {
    const u = new URL(ref);
    if (u.origin === 'https://noelziinn.github.io') return 'Direto';
    return (u.host + u.pathname).slice(0, 160);
  } catch (_) {
    return 'Direto';
  }
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
