// Creator IT Academy — React, командний проєкт «Адвент-календар»: команди, канбан-дошка, задачі головного.
// Без сторонніх бібліотек: потрібен лише Node.js 18+.
// Запуск:  node server.js                       (порт 3000, PIN адміна 1234)
//          ADMIN_PIN=5791 ADMIN_KEY=довгий-ключ GITHUB_TOKEN=github_pat_... node server.js
// GITHUB_TOKEN (необовʼязково): токен GitHub лише для читання публічних репозиторіїв —
// без нього GitHub дозволяє 60 перевірок на годину, з ним — 5000.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { TASKS, STEPS, ORG } = require('./public/tasks.js');

const PORT = Number(process.env.PORT) || 3000;
let PIN = String(process.env.ADMIN_PIN || '1234');
const ADMIN_KEY = String(process.env.ADMIN_KEY || '');
const GH_API = String(process.env.GITHUB_API || 'https://api.github.com').replace(/\/$/, '');
const GH_TOKEN = String(process.env.GITHUB_TOKEN || '');
const POLL_MS = GH_TOKEN ? 60000 : 5 * 60000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'progress.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const PUBLIC = path.join(__dirname, 'public');
const KITS = path.join(__dirname, 'kits');
const TASK = Object.fromEntries(TASKS.map((t) => [t.id, t]));
const STEP = Object.fromEntries(STEPS.map((s) => [s.id, s]));
const ORGT = Object.fromEntries(ORG.map((o) => [o.id, o]));
const FOCUS_OFF = { on: false, msg: '', t: 0 };

// ---------- зберігання ----------
fs.mkdirSync(DATA_DIR, { recursive: true });
let db = { students: {}, teams: {}, focus: { ...FOCUS_OFF } };
try {
  db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  db.students = db.students || {}; db.teams = db.teams || {}; db.focus = db.focus || { ...FOCUS_OFF };
} catch (e) { if (e.code !== 'ENOENT') console.error('Не вдалося прочитати progress.json:', e.message); }
try { const a = JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8')); if (a && a.pin) PIN = String(a.pin); } catch (e) {}
let saveTimer = null;
function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const tmp = DATA_FILE + '.tmp';
    fs.writeFile(tmp, JSON.stringify(db, null, 2), (err) => {
      if (err) return console.error('Помилка запису:', err.message);
      fs.rename(tmp, DATA_FILE, (e) => e && console.error('Помилка запису:', e.message));
    });
  }, 300);
}

// ---------- допоміжне ----------
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
const int = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo; };
const validId = (id) => /^[a-z0-9-]{6,40}$/i.test(id);
const now = () => Date.now();
function readBody(req, limit = 20000) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
function send(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
const adminOk = (req, url) => (url.searchParams.get('pin') || req.headers['x-admin-pin']) === PIN;

// репозиторій: "https://github.com/owner/name(.git)" або "owner/name" → "owner/name"
function parseRepo(v) {
  const m = /^(?:https?:\/\/)?(?:www\.)?(?:github\.com\/)?([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100}?)(?:\.git)?\/?$/.exec(String(v || '').trim());
  return m ? `${m[1]}/${m[2]}` : null;
}
function parsePr(v) {
  const m = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})\/pull\/(\d{1,7})(?:[/?#].*)?$/.exec(String(v || '').trim());
  return m ? { repo: `${m[1]}/${m[2]}`, n: Number(m[3]), url: `https://github.com/${m[1]}/${m[2]}/pull/${m[3]}` } : null;
}
const sameRepo = (a, b) => !!a && !!b && a.toLowerCase() === b.toLowerCase();

// ---------- GitHub ----------
const ghCache = new Map();
let ghLimited = 0;
async function gh(p, ttl = 45000) {
  const hit = ghCache.get(p);
  if (hit && now() - hit.t < ttl) return hit.r;
  if (ghLimited > now()) return { status: 429, data: null };
  let r;
  try {
    const res = await fetch(GH_API + p, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'creator-advent-lesson', ...(GH_TOKEN ? { Authorization: 'Bearer ' + GH_TOKEN } : {}) }, signal: AbortSignal.timeout(10000) });
    const data = await res.json().catch(() => null);
    if ((res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0') ghLimited = now() + 5 * 60000;
    r = { status: res.status, data };
  } catch (e) { r = { status: 0, data: null }; }
  if (r.status && r.status !== 429) ghCache.set(p, { t: now(), r });
  return r;
}
const ghErr = (r) => r.status === 0 ? 'GitHub не відповідає — спробуйте за хвилину'
  : (r.status === 403 || r.status === 429) ? 'GitHub тимчасово обмежив перевірки — спробуйте за кілька хвилин' : null;
async function ghFile(repo, file) {
  const r = await gh(`/repos/${repo}/contents/${file}`, 20000);
  if (r.status !== 200 || !r.data || !r.data.content) return { r, text: null };
  return { r, text: Buffer.from(r.data.content, 'base64').toString('utf8') };
}
async function checkPr(pr) { // → { state, merged, login, title } або { error }
  const r = await gh(`/repos/${pr.repo}/pulls/${pr.n}`, 30000);
  if (r.status === 404) return { error: 'Такого pull request-а немає — перевірте адресу' };
  if (r.status !== 200) return { error: ghErr(r) || 'Не вдалося перевірити pull request' };
  const d = r.data;
  return { state: d.state, merged: !!d.merged, login: d.user && d.user.login, title: clean(d.title, 120), checkedAt: now() };
}

// ---------- моделі ----------
const team = (id) => db.teams[id] || null;
const teamOf = (s) => (s && s.team ? team(s.team) : null);
const isLead = (s) => { const t = teamOf(s); return !!t && t.lead === s.id; };
const members = (t) => Object.values(db.students).filter((s) => s.team === t.id);
function newTeam(n) {
  const id = 't' + n;
  return { id, name: 'Команда ' + n, lead: null, repo: '', site: '', board: {}, org: {}, created: now() };
}
function pointsOf(s) {
  let p = 0;
  for (const st of STEPS) { const r = (s.steps || {})[st.id]; if (r && r.st === 'done') p += st.pts; }
  const t = teamOf(s);
  if (t) {
    for (const [tid, c] of Object.entries(t.board)) if (c.by === s.id && c.st === 'done' && !c.sos) p += c.pts != null ? c.pts : (TASK[tid] ? TASK[tid].pts : 0);
    if (t.lead === s.id) for (const o of ORG) { const r = t.org[o.id]; if (r && r.st === 'done') p += r.pts != null ? r.pts : o.pts; }
  }
  return p + (s.bonus || 0);
}
function teamPoints(t) {
  let p = 0;
  for (const [tid, c] of Object.entries(t.board)) if (c.st === 'done' && !c.sos) p += c.pts != null ? c.pts : (TASK[tid] ? TASK[tid].pts : 0);
  for (const o of ORG) { const r = t.org[o.id]; if (r && r.st === 'done') p += r.pts != null ? r.pts : o.pts; }
  return p;
}
function pubStudent(s) {
  return { id: s.id, name: s.name, first: s.first, last: s.last, team: s.team, gh: s.gh || '', steps: s.steps || {}, bonus: s.bonus || 0, log: s.log || [],
    points: pointsOf(s), online: learners.has(s.id), away: learners.has(s.id) && !!s.away, pos: s.pos || {}, lastSeen: s.lastSeen, lead: isLead(s) };
}
function pubTeam(t) { return { ...t, points: teamPoints(t), members: members(t).map((m) => m.id) }; }
// що бачить учень: себе, свою команду, однокомандників
function view(s) {
  const t = teamOf(s);
  return { me: pubStudent(s), team: t ? pubTeam(t) : null,
    mates: t ? members(t).map((m) => ({ id: m.id, name: m.name, gh: m.gh || '', lead: t.lead === m.id, online: learners.has(m.id), accepted: ((m.steps || {}).accept || {}).st === 'done' })) : [] };
}

// ---------- живі оновлення (SSE) ----------
const admins = new Set();
const learners = new Map(); // id → набір з'єднань
const meta = () => ({ focus: db.focus, now: now(), ghToken: !!GH_TOKEN });
const sse = (res, ev, data) => res.write(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`);
function state() { return { students: Object.values(db.students).map(pubStudent), teams: Object.values(db.teams).map(pubTeam), ...meta() }; }
let pushTimer = null;
function changed() { // зміни → зберегти і розіслати (з невеликою затримкою, пачкою)
  saveSoon();
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    const st = state();
    for (const r of admins) sse(r, 'state', st);
    for (const [id, set] of learners) { const s = db.students[id]; if (!s) continue; const v = view(s); for (const r of set) sse(r, 'me', v); }
  }, 120);
}
function event(ev, data) { for (const r of admins) sse(r, ev, data); }
function broadcastMeta() { const m = meta(); for (const r of admins) sse(r, 'meta', m); for (const set of learners.values()) for (const r of set) sse(r, 'meta', m); }
setInterval(() => { for (const r of admins) r.write(': ping\n\n'); for (const set of learners.values()) for (const r of set) r.write(': ping\n\n'); }, 25000);

// ---------- автоматичні перевірки ----------
async function refreshPr(holder, t) { // holder: картка дошки або крок «me»
  if (!holder.pr || !t || !t.repo) return false;
  const pr = parsePr(holder.pr); if (!pr) return false;
  const info = await checkPr(pr);
  if (info.error) { holder.prInfo = { ...(holder.prInfo || {}), error: info.error }; return false; }
  const was = holder.st;
  holder.prInfo = info;
  if (info.merged && holder.st === 'review') { holder.st = 'done'; holder.doneAt = now(); holder.auto = true; }
  return holder.st !== was;
}
async function refreshTeam(t) {
  let any = false;
  for (const [tid, c] of Object.entries(t.board)) {
    if (c.st !== 'review') continue;
    if (await refreshPr(c, t)) { any = true; const s = db.students[c.by]; event('done', { team: t.id, task: tid, name: s ? s.name : '?' }); }
  }
  for (const s of members(t)) {
    const m = (s.steps || {}).me;
    if (m && m.st === 'review' && await refreshPr(m, t)) any = true;
  }
  const mg = t.org.merge;
  if (t.repo && (!mg || mg.st !== 'done')) { const r = await mergesCheck(t); if (r.ok) { t.org.merge = { st: 'done', at: now(), auto: true, value: r.count }; any = true; } else if (r.count != null) { t.org.merge = { ...(mg || {}), st: 'todo', value: r.count }; } }
  return any;
}
async function mergesCheck(t) {
  const r = await gh(`/repos/${t.repo}/pulls?state=closed&per_page=100`, 30000);
  if (r.status !== 200 || !Array.isArray(r.data)) return { ok: false, error: ghErr(r) || 'Не вдалося прочитати pull request-и' };
  const count = r.data.filter((p) => p.merged_at).length;
  return { ok: count >= 3, count };
}
let polling = false;
async function poll() {
  if (polling) return; polling = true;
  try { let any = false; for (const t of Object.values(db.teams)) if (t.repo && await refreshTeam(t)) any = true; if (any) changed(); }
  catch (e) { console.error('poll:', e.message); }
  polling = false;
}
setInterval(poll, POLL_MS);

// ---------- файли ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.zip': 'application/zip' };
function serveFile(res, file, cache = 'no-cache') {
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Не знайдено'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': cache });
    res.end(buf);
  });
}
const getStudent = (id) => db.students[clean(id, 40)] || null;
const keyFails = new Map();
const lastCheck = new Map(); // захист від частих ручних перевірок

// ---------- маршрути ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  try {
    if (req.method === 'GET' && p === '/api/ping') return send(res, 200, { ok: true, ...meta() });

    if (req.method === 'GET' && p === '/api/stream') {
      const id = clean(url.searchParams.get('id'), 40); const s = getStudent(id);
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      sse(res, 'meta', meta()); if (s) sse(res, 'me', view(s));
      if (!learners.has(id)) learners.set(id, new Set());
      learners.get(id).add(res); if (s) changed();
      req.on('close', () => { const set = learners.get(id); if (set) { set.delete(res); if (!set.size) learners.delete(id); } if (db.students[id]) changed(); });
      return;
    }

    if (req.method === 'POST' && p === '/api/hello') {
      const b = await readBody(req); const id = clean(b.id, 40);
      if (!validId(id)) return send(res, 400, { error: 'bad id' });
      const first = clean(b.first, 30).replace(/\s+/g, ' '), last = clean(b.last, 30).replace(/\s+/g, ' ');
      if (first.length < 2) return send(res, 400, { error: 'Введи ім’я' });
      if (last.length < 2) return send(res, 400, { error: 'Введи прізвище' });
      const s = db.students[id] || (db.students[id] = { id, firstSeen: now(), team: null, gh: '', steps: {}, bonus: 0, log: [] });
      s.first = first; s.last = last; s.name = first + ' ' + last; s.lastSeen = now();
      changed(); return send(res, 200, { ok: true, ...view(s) });
    }

    if (req.method === 'GET' && p === '/api/me') {
      const s = getStudent(url.searchParams.get('id'));
      return s ? send(res, 200, { ok: true, ...view(s) }) : send(res, 404, { error: 'unknown' });
    }

    // далі — дії учня: усі мають id
    if (req.method === 'POST' && ['/api/where', '/api/attn', '/api/gh', '/api/step', '/api/me-pr', '/api/book', '/api/unbook', '/api/submit', '/api/sos', '/api/check', '/api/org'].includes(p)) {
      const b = await readBody(req); const s = getStudent(b.id);
      if (!s) return send(res, 404, { error: 'Спершу введи ім’я' });
      const t = teamOf(s);
      s.lastSeen = now();

      if (p === '/api/where') { s.pos = { tab: clean(b.tab, 20), task: clean(b.task, 30), t: now() }; changed(); return send(res, 200, { ok: true }); }
      if (p === '/api/attn') { const a = !!b.away; if (a !== !!s.away) { s.away = a; changed(); } return send(res, 200, { ok: true }); }

      if (p === '/api/gh') { // username GitHub
        const u = clean(b.username, 39).replace(/^@/, '');
        if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(u)) return send(res, 400, { error: 'Username — латинські літери, цифри і дефіс' });
        const r = await gh(`/users/${u}`, 3600000);
        if (r.status === 404) return send(res, 400, { error: `Акаунта @${u} на GitHub немає — перевірте написання` });
        if (r.status !== 200) return send(res, 503, { error: ghErr(r) || 'Не вдалося перевірити GitHub' });
        const taken = Object.values(db.students).find((x) => x.id !== s.id && (x.gh || '').toLowerCase() === r.data.login.toLowerCase());
        if (taken) return send(res, 409, { error: `@${r.data.login} уже вказав(ла) ${taken.name}` });
        s.gh = r.data.login; s.steps.gh = { st: 'done', at: now() };
        changed(); return send(res, 200, { ok: true, ...view(s) });
      }

      if (p === '/api/step') { // самопідтвердження: git, accept, clone
        const id = clean(b.step, 20);
        if (!['git', 'accept', 'clone'].includes(id)) return send(res, 400, { error: 'bad step' });
        if (id === 'accept' && (!t || !t.repo)) return send(res, 409, { error: 'Головний ще не створив репозиторій' });
        if (id === 'clone' && (!t || !t.repo)) return send(res, 409, { error: 'Ще немає репозиторію команди' });
        s.steps[id] = b.undo ? undefined : { st: 'done', at: now() };
        if (b.undo) delete s.steps[id];
        changed(); return send(res, 200, { ok: true, ...view(s) });
      }

      if (p === '/api/me-pr' || p === '/api/submit') { // здати PR
        if (!t || !t.repo) return send(res, 409, { error: 'Ще немає репозиторію команди' });
        const pr = parsePr(b.url);
        if (!pr) return send(res, 400, { error: 'Вставте адресу pull request-а: https://github.com/…/pull/номер' });
        if (!sameRepo(pr.repo, t.repo)) return send(res, 400, { error: `Це pull request з іншого репозиторію. Потрібен з ${t.repo}` });
        const info = await checkPr(pr);
        if (info.error) return send(res, 400, { error: info.error });
        const warn = s.gh && info.login && info.login.toLowerCase() !== s.gh.toLowerCase() ? `Автор цього pull request-а — @${info.login}, а не ви (@${s.gh})` : '';
        const dup = Object.values(t.board).find((c) => c.pr === pr.url && c !== t.board[b.task]);
        if (dup) return send(res, 409, { error: 'Цей pull request уже здано за інше завдання' });
        let holder;
        if (p === '/api/me-pr') holder = s.steps.me = { st: 'review', at: now(), pr: pr.url };
        else {
          const c = t.board[clean(b.task, 30)];
          if (!c || c.by !== s.id) return send(res, 403, { error: 'Це завдання не ваше' });
          if (c.st === 'done') return send(res, 409, { error: 'Завдання вже зараховано' });
          c.st = 'review'; c.pr = pr.url; c.at = now(); c.note = clean(b.note, 300); c.comment = '';
          holder = c;
          event('submit', { team: t.id, task: b.task, name: s.name });
        }
        holder.prInfo = info; holder.warn = warn;
        if (info.merged) { holder.st = 'done'; holder.doneAt = now(); holder.auto = true; }
        changed(); return send(res, 200, { ok: true, warn, merged: info.merged, ...view(s) });
      }

      if (p === '/api/book') {
        if (!t) return send(res, 409, { error: 'Вас ще не додали до команди' });
        if (!t.repo) return send(res, 409, { error: 'Дошка відкриється, коли головний створить репозиторій' });
        if (!s.gh) return send(res, 409, { error: 'Спершу вкажіть свій GitHub (вкладка «Мій старт»)' });
        const tid = clean(b.task, 30); const T = TASK[tid];
        if (!T) return send(res, 404, { error: 'Немає такого завдання' });
        const mine = Object.values(t.board).filter((c) => c.by === s.id && (c.st === 'doing' || c.st === 'returned'));
        if (mine.length) return send(res, 409, { error: 'Спершу здайте завдання, яке вже взяли (або відмовтесь від нього)' });
        const c = t.board[tid];
        if (c && c.st !== 'free') return send(res, 409, { error: 'Це завдання вже взяли' });
        t.board[tid] = { st: 'doing', by: s.id, at: now(), pts: T.pts };
        event('book', { team: t.id, task: tid, name: s.name });
        changed(); return send(res, 200, { ok: true, ...view(s) });
      }
      if (p === '/api/unbook') {
        const tid = clean(b.task, 30); const c = t && t.board[tid];
        if (!c || c.by !== s.id) return send(res, 403, { error: 'Це завдання не ваше' });
        if (c.st === 'done') return send(res, 409, { error: 'Завдання вже зараховано' });
        delete t.board[tid];
        changed(); return send(res, 200, { ok: true, ...view(s) });
      }
      if (p === '/api/sos') {
        const tid = clean(b.task, 30); const c = t && t.board[tid];
        if (!c || c.by !== s.id) return send(res, 403, { error: 'Розвʼязок доступний для вашого завдання' });
        if (!c.sos) { c.sos = true; c.sosAt = now(); event('sos', { team: t.id, task: tid, name: s.name }); }
        changed(); return send(res, 200, { ok: true, ...view(s) });
      }
      if (p === '/api/check') { // перевірити зараз
        if (!t || !t.repo) return send(res, 409, { error: 'Ще немає репозиторію' });
        const last = lastCheck.get(s.id) || 0;
        if (now() - last < 15000) return send(res, 429, { error: 'Зачекайте кілька секунд' });
        lastCheck.set(s.id, now());
        for (const k of ghCache.keys()) if (k.startsWith(`/repos/${t.repo}/pulls`)) ghCache.delete(k); // ручна перевірка — без кешу
        await refreshTeam(t); changed();
        return send(res, 200, { ok: true, ...view(s) });
      }

      if (p === '/api/org') { // задачі головного
        if (!t || t.lead !== s.id) return send(res, 403, { error: 'Це задачі головного' });
        const o = ORGT[clean(b.org, 20)]; if (!o) return send(res, 404, { error: 'Немає такої задачі' });
        if (b.undo) { delete t.org[o.id]; changed(); return send(res, 200, { ok: true, ...view(s) }); }
        if (o.check === 'self') { t.org[o.id] = { st: 'done', at: now() }; }
        else if (o.check === 'review') { t.org[o.id] = { st: 'review', at: now(), note: clean(b.value, 300) }; event('submit', { team: t.id, task: 'release', name: s.name }); }
        else if (o.check === 'repo') {
          const repo = parseRepo(b.value);
          if (!repo) return send(res, 400, { error: 'Вставте адресу репозиторію: https://github.com/username/advent-calendar' });
          const r = await gh(`/repos/${repo}`, 10000);
          if (r.status === 404) return send(res, 400, { error: 'Репозиторій не знайдено. Він публічний (Public)? Адреса правильна?' });
          if (r.status !== 200) return send(res, 503, { error: ghErr(r) || 'Не вдалося перевірити' });
          if (r.data.private) return send(res, 400, { error: 'Репозиторій приватний — зробіть його Public (Settings → Danger Zone → Change visibility)' });
          const pk = await ghFile(r.data.full_name, 'package.json');
          if (!pk.text) return send(res, 400, { error: 'У репозиторії немає package.json — файли ще не залиті (git push)?' });
          let name = ''; try { name = JSON.parse(pk.text).name; } catch (e) {}
          if (name !== 'advent-calendar') return send(res, 400, { error: 'Це не наш каркас: у package.json має бути "name": "advent-calendar"' });
          const other = Object.values(db.teams).find((x) => x.id !== t.id && sameRepo(x.repo, r.data.full_name));
          if (other) return send(res, 409, { error: `Цей репозиторій уже використовує ${other.name}` });
          t.repo = r.data.full_name; t.org.repo = { st: 'done', at: now(), value: t.repo, auto: true };
          event('org', { team: t.id, org: 'repo', name: s.name });
        } else if (o.check === 'config') {
          if (!t.repo) return send(res, 409, { error: 'Спершу створіть репозиторій' });
          ghCache.delete(`/repos/${t.repo}/contents/src/config.js`);
          const f = await ghFile(t.repo, 'src/config.js');
          if (!f.text) return send(res, 400, { error: ghErr(f.r) || 'Не знайшов src/config.js у репозиторії' });
          const nameM = /TEAM_NAME:\s*'([^']*)'/.exec(f.text); const repoM = /REPO:\s*'([^']*)'/.exec(f.text);
          const probs = [];
          if (!nameM || nameM[1] === 'Команда без назви' || nameM[1].trim().length < 2) probs.push('змініть TEAM_NAME');
          if (!repoM || !sameRepo(repoM[1], t.repo)) probs.push(`впишіть REPO: '${t.repo}'`);
          if (probs.length) return send(res, 400, { error: 'На GitHub config.js ще старий: ' + probs.join(', ') + '. Не забули git push?' });
          t.name = clean(nameM[1], 40);
          t.org.config = { st: 'done', at: now(), value: t.name, auto: true };
        } else if (o.check === 'site') {
          let u; try { u = new URL(String(b.value || '').trim()); } catch (e) {}
          if (!u || !(u.protocol === 'https:' || (u.protocol === 'http:' && /^(localhost|127\.0\.0\.1)$/.test(u.hostname)))) return send(res, 400, { error: 'Вставте адресу сайту: https://….onrender.com' });
          let ok = false, why = '';
          try {
            const r = await fetch(u.origin + '/', { signal: AbortSignal.timeout(15000), redirect: 'follow' });
            const text = await r.text(); ok = r.ok && text.includes('id="root"');
            if (!ok) why = r.ok ? 'сайт відкрився, але це не наш застосунок' : `сайт відповідає ${r.status}`;
            if (ok) { const r2 = await fetch(u.origin + '/day/1', { signal: AbortSignal.timeout(15000) }); if (!r2.ok) { ok = false; why = 'адреса /day/1 дає ' + r2.status + ' — додайте правило Rewrite /* → /index.html'; } }
          } catch (e) { why = 'сайт не відповідає — він уже Live?'; }
          if (!ok) return send(res, 400, { error: 'Не вийшло: ' + why });
          t.site = u.origin; t.org.deploy = { st: 'done', at: now(), value: t.site, auto: true };
          event('org', { team: t.id, org: 'deploy', name: s.name });
        } else if (o.check === 'merges') {
          if (!t.repo) return send(res, 409, { error: 'Спершу створіть репозиторій' });
          ghCache.delete(`/repos/${t.repo}/pulls?state=closed&per_page=100`);
          const r = await mergesCheck(t);
          if (r.error) return send(res, 503, { error: r.error });
          if (!r.ok) { t.org.merge = { st: 'todo', value: r.count }; changed(); return send(res, 400, { error: `Злито ${r.count} з 3 pull request-ів` }); }
          t.org.merge = { st: 'done', at: now(), value: r.count, auto: true };
        }
        changed(); return send(res, 200, { ok: true, ...view(s) });
      }
    }

    if (req.method === 'GET' && p === '/api/sos') { // розвʼязок — лише після «🆘» або коли завдання зараховано
      const s = getStudent(url.searchParams.get('id')); const tid = clean(url.searchParams.get('task'), 30); const t = teamOf(s);
      const c = t && t.board[tid];
      if (!c || c.by !== s.id || !(c.sos || c.st === 'done')) return send(res, 403, { error: 'Розвʼязок відкривається після «🆘» або коли завдання зараховано' });
      return send(res, 200, { html: fs.readFileSync(path.join(KITS, `sos-${tid}.html`), 'utf8') });
    }

    if (req.method === 'POST' && p === '/api/admin-pin') { // зміна PIN за ключем ADMIN_KEY
      const ip = req.socket.remoteAddress || '?'; const f = keyFails.get(ip) || { n: 0, until: 0 };
      if (f.until > now()) return send(res, 429, { error: 'Забагато спроб. Зачекайте 5 хвилин' });
      if (!ADMIN_KEY) return send(res, 400, { error: 'Ключ не налаштовано: додайте змінну ADMIN_KEY (Render → Environment) і перезапустіть сервер' });
      const b = await readBody(req);
      if (String(b.key || '') !== ADMIN_KEY) { f.n++; if (f.n >= 5) { f.n = 0; f.until = now() + 5 * 60000; } keyFails.set(ip, f); return send(res, 401, { error: 'Невірний ключ' }); }
      keyFails.delete(ip);
      const pin = String(b.pin || '').trim();
      if (!/^\S{4,32}$/.test(pin)) return send(res, 400, { error: 'PIN — від 4 до 32 символів без пробілів' });
      PIN = pin; try { fs.writeFileSync(ADMIN_FILE, JSON.stringify({ pin, changedAt: new Date().toISOString() })); } catch (e) {}
      for (const r of admins) r.end(); admins.clear();
      return send(res, 200, { ok: true });
    }

    // ---- адмін ----
    if (p.startsWith('/api/admin/')) {
      if (!adminOk(req, url)) return send(res, 401, { error: 'Невірний PIN' });
      if (req.method === 'GET' && p === '/api/admin/state') return send(res, 200, state());
      if (req.method === 'GET' && p === '/api/admin/stream') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
        sse(res, 'state', state()); admins.add(res); req.on('close', () => admins.delete(res)); return;
      }
      if (req.method === 'GET' && p === '/api/admin/sos') {
        const tid = clean(url.searchParams.get('task'), 30); if (!TASK[tid]) return send(res, 404, { error: 'Немає' });
        return send(res, 200, { html: fs.readFileSync(path.join(KITS, `sos-${tid}.html`), 'utf8') });
      }
      const b = req.method === 'POST' ? await readBody(req) : {};
      const T = b.team ? team(clean(b.team, 10)) : null;
      if (p === '/api/admin/teams') { // кількість команд
        const n = int(b.count, 1, 12);
        const ids = Object.keys(db.teams).sort((a, c) => a.localeCompare(c, undefined, { numeric: true }));
        for (let i = 1; i <= n; i++) if (!db.teams['t' + i]) db.teams['t' + i] = newTeam(i);
        for (const id of ids) { const k = Number(id.slice(1)); if (k > n) { const t = db.teams[id]; if (t.repo || Object.keys(t.board).length) continue; for (const s of members(t)) s.team = null; delete db.teams[id]; } }
        changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/distribute') { // випадково і порівну; mode: new — лише ті, хто без команди
        const teams = Object.values(db.teams); if (!teams.length) return send(res, 409, { error: 'Спершу створіть команди' });
        const pool = Object.values(db.students).filter((s) => b.mode === 'all' ? !(teamOf(s) && teamOf(s).lead === s.id && teamOf(s).repo) : !s.team);
        if (b.mode === 'all') for (const s of pool) s.team = null;
        for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
        for (const s of pool) { const t = teams.slice().sort((a, c) => members(a).length - members(c).length)[0]; s.team = t.id; }
        for (const t of teams) if (t.lead && (db.students[t.lead] || {}).team !== t.id) t.lead = null;
        changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/assign') {
        const s = getStudent(b.id); if (!s) return send(res, 404, { error: 'Не знайдено' });
        const old = teamOf(s); const to = b.to ? team(clean(b.to, 10)) : null;
        if (old && old.lead === s.id) old.lead = null;
        if (old) for (const c of Object.values(old.board)) if (c.by === s.id && c.st !== 'done') c.st = 'free';
        if (old) for (const [k, c] of Object.entries(old.board)) if (c.st === 'free') delete old.board[k];
        s.team = to ? to.id : null; changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/lead') {
        if (!T) return send(res, 404, { error: 'Немає команди' });
        const s = b.id ? getStudent(b.id) : null;
        if (s && s.team !== T.id) return send(res, 400, { error: 'Учень не з цієї команди' });
        T.lead = s ? s.id : null; changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/team') {
        if (!T) return send(res, 404, { error: 'Немає команди' });
        if (b.name != null) T.name = clean(b.name, 40) || T.name;
        if (b.repo != null) T.repo = b.repo ? (parseRepo(b.repo) || T.repo) : '';
        if (b.site != null) T.site = clean(b.site, 200);
        changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/card') { // approve | return | free | reset
        if (!T) return send(res, 404, { error: 'Немає команди' });
        const tid = clean(b.task, 30); const c = T.board[tid];
        if (!c) return send(res, 404, { error: 'Картка вільна' });
        if (b.action === 'approve') { c.st = 'done'; c.doneAt = now(); c.auto = false; if (b.points != null) c.pts = int(b.points, 0, 50); if (b.points != null && c.sos) c.sos = false; c.comment = clean(b.comment, 300); }
        else if (b.action === 'return') { c.st = 'returned'; c.comment = clean(b.comment, 300) || 'Доробити і здати ще раз'; }
        else if (b.action === 'free') delete T.board[tid];
        else return send(res, 400, { error: 'bad action' });
        changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/org') {
        if (!T) return send(res, 404, { error: 'Немає команди' });
        const o = ORGT[clean(b.org, 20)]; if (!o) return send(res, 404, { error: 'Немає' });
        if (b.action === 'approve') T.org[o.id] = { ...(T.org[o.id] || {}), st: 'done', at: now(), auto: false };
        else if (b.action === 'return') T.org[o.id] = { ...(T.org[o.id] || {}), st: 'returned', comment: clean(b.comment, 300) || 'Доробити' };
        else if (b.action === 'reset') delete T.org[o.id];
        changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/step') {
        const s = getStudent(b.id); if (!s || !STEP[b.step]) return send(res, 404, { error: 'Не знайдено' });
        if (b.action === 'approve') s.steps[b.step] = { ...(s.steps[b.step] || {}), st: 'done', at: now() };
        else delete s.steps[b.step];
        changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/recheck') { ghCache.clear(); ghLimited = 0; await poll(); changed(); return send(res, 200, { ok: true }); }
      if (p === '/api/admin/bonus') {
        const s = getStudent(b.id); if (!s) return send(res, 404, { error: 'Не знайдено' });
        s.log = s.log || [];
        if (b.undo) { const l = s.log.pop(); if (!l) return send(res, 409, { error: 'Немає що скасовувати' }); s.bonus -= l.d; }
        else { const d = int(b.delta, -10, 10); if (!d) return send(res, 400, { error: 'bad delta' }); s.bonus = (s.bonus || 0) + d; s.log.push({ d, t: now() }); }
        changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/delete') {
        const s = getStudent(b.id); if (!s) return send(res, 404, { error: 'Не знайдено' });
        const t = teamOf(s); if (t) { if (t.lead === s.id) t.lead = null; for (const [k, c] of Object.entries(t.board)) if (c.by === s.id && c.st !== 'done') delete t.board[k]; }
        delete db.students[s.id]; changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/reset') {
        try { fs.copyFileSync(DATA_FILE, path.join(DATA_DIR, `progress-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)); } catch (e) {}
        db.students = {}; db.teams = {}; changed(); return send(res, 200, { ok: true });
      }
      if (p === '/api/admin/focus') {
        db.focus = b.on ? { on: true, msg: clean(b.msg, 140), t: now() } : { ...FOCUS_OFF, t: now() };
        saveSoon(); broadcastMeta(); return send(res, 200, { ok: true, ...meta() });
      }
      return send(res, 404, { error: 'not found' });
    }

    // ---- статичні файли ----
    if (req.method === 'GET') {
      if (p === '/' || p === '/index.html') return serveFile(res, path.join(PUBLIC, 'index.html'));
      if (p === '/admin' || p === '/admin.html') return serveFile(res, path.join(PUBLIC, 'admin.html'));
      if (p === '/tasks') return serveFile(res, path.join(PUBLIC, 'index.html')); // усі завдання для адміна (PIN)
      if (p === '/tasks.js') return serveFile(res, path.join(PUBLIC, 'tasks.js'));
      const d = /^\/files\/([\w.-]+\.zip)$/.exec(p);
      if (d) { res.setHeader('Content-Disposition', `attachment; filename="${d[1]}"`); return serveFile(res, path.join(PUBLIC, 'files', d[1])); }
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Не знайдено');
  } catch (e) {
    console.error(e);
    send(res, 400, { error: 'bad request' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
  console.log('\n🎄 Платформа командного проєкту «Адвент-календар» запущена\n');
  for (const ip of ips.length ? ips : ['localhost']) {
    console.log(`   Учні:  http://${ip}:${PORT}`);
    console.log(`   Адмін: http://${ip}:${PORT}/admin   (PIN: ${PIN === '1234' ? '1234 — змініть!' : 'свій'})`);
    console.log(`   Усі завдання: http://${ip}:${PORT}/tasks\n`);
  }
  console.log(GH_TOKEN ? '   GitHub: з токеном, перевірки щохвилини' : '   GitHub: без токена (60 запитів/год), автоперевірки раз на 5 хв');
  if (!ADMIN_KEY) console.log('   ℹ️  Щоб змінювати PIN з панелі, задайте ADMIN_KEY');
  console.log(`   Дані: ${DATA_FILE}\n`);
});
