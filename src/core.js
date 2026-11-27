/* Логика без интерфейса: жеребьёвка, кодирование ссылок, разбор таблиц.
   Покрыта тестами в tests/core.test.mjs. */
const SS = (() => {
  const te = new TextEncoder();
  const td = new TextDecoder('utf-8', { fatal: true });
  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();
  const key = s => norm(s).toLowerCase();

  /* ---- жеребьёвка ---- */
  // p[i] — индекс получателя для Санты i. Нельзя: себе, своей «семье», взаимную пару.
  function valid(fam, p) {
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const r = p[i];
      if (r === i) return false;
      if (fam[i] && fam[i] === fam[r]) return false;
      if (n > 2 && p[r] === i) return false;
    }
    return true;
  }
  function feasible(people) {
    const c = {}; let max = 0;
    for (const x of people) { const k = key(x.f); if (k) { c[k] = (c[k] || 0) + 1; max = Math.max(max, c[k]); } }
    return people.length >= 3 && max <= people.length / 2;
  }
  function draw(people, tries = 30000) {
    if (!feasible(people)) return null;
    const n = people.length, fam = people.map(x => key(x.f)), p = [...Array(n).keys()];
    for (let t = 0; t < tries; t++) {
      for (let i = n - 1; i > 0; i--) { const j = rnd(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
      if (valid(fam, p)) return p.slice();
    }
    return null;
  }
  function check(people, p) {
    const n = people.length;
    if (!Array.isArray(p) || p.length !== n) return false;
    const seen = new Set(p);
    if (seen.size !== n || p.some(x => !Number.isInteger(x) || x < 0 || x >= n)) return false;
    return valid(people.map(x => key(x.f)), p);
  }

  /* ---- ссылки: JSON → deflate → XOR с солью → base64url ---- */
  const FIELDS = ['santa', 'recipient', 'ev', 'budget', 'date', 'place', 'note', 'wish'];
  const stream = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s & 255; }; };
  const seedOf = salt => (Math.imul(salt + 1, 2654435761) ^ 0x5a17c3e1) >>> 0;
  async function pipe(bytes, T) {
    const s = new Blob([bytes]).stream().pipeThrough(new T('deflate-raw'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  const b64e = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const b64d = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };

  async function encode(obj) {
    let data = te.encode(JSON.stringify([1, ...FIELDS.map(k => String(obj[k] || ''))]));
    let flag = 0;
    if (typeof CompressionStream === 'function') {
      try { const z = await pipe(data, CompressionStream); if (z.length < data.length) { data = z; flag = 1; } } catch (e) { /* без сжатия */ }
    }
    const salt = rnd(65536), ks = stream(seedOf(salt));
    const out = new Uint8Array(data.length + 3);
    out[0] = flag; out[1] = salt >> 8; out[2] = salt & 255;
    for (let i = 0; i < data.length; i++) out[i + 3] = data[i] ^ ks();
    return b64e(out);
  }
  async function decode(tok) {
    tok = String(tok || '').trim();
    if (!/^[A-Za-z0-9_-]{6,}$/.test(tok)) throw new Error('bad');
    let u;
    try { u = b64d(tok); } catch (e) { throw new Error('bad'); }
    if (u.length < 4 || u[0] > 1) throw new Error('bad');
    const ks = stream(seedOf((u[1] << 8) | u[2]));
    let data = new Uint8Array(u.length - 3);
    for (let i = 0; i < data.length; i++) data[i] = u[i + 3] ^ ks();
    if (u[0] === 1) {
      if (typeof DecompressionStream !== 'function') throw new Error('old');
      try { data = await pipe(data, DecompressionStream); } catch (e) { throw new Error('bad'); }
    }
    let arr;
    try { arr = JSON.parse(td.decode(data)); } catch (e) { throw new Error('bad'); }
    if (!Array.isArray(arr) || arr[0] !== 1 || typeof arr[1] !== 'string' || typeof arr[2] !== 'string' || !arr[1] || !arr[2]) throw new Error('bad');
    const o = {};
    FIELDS.forEach((k, i) => { o[k] = typeof arr[i + 1] === 'string' ? arr[i + 1] : ''; });
    return o;
  }

  /* ---- импорт таблицы ---- */
  function parseDelimited(text) {
    text = String(text ?? '').replace(/^﻿/, '');
    const first = text.split(/\r?\n/)[0] || '';
    const d = first.includes('\t') ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
      } else if (c === '"' && cell === '') q = true;
      else if (c === d) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  const NAME_RE = /^(имя|ім['’ʼ`]?я|імя|name|ф\.?\s?и\.?\s?о\.?|участник|учасник)$/i;
  const FAM_RE = /^(семья|сім['’ʼ`]?я|родина|family|пара)$/i;
  function rowsToPeople(rows) {
    rows = (rows || []).map(r => (Array.isArray(r) ? r : [r]).map(c => norm(c))).filter(r => r.some(Boolean));
    if (!rows.length) return { people: [], skipped: 0, header: false };
    const h = rows[0].map(c => c.toLowerCase());
    let ni = h.findIndex(c => NAME_RE.test(c));
    const fi = h.findIndex(c => FAM_RE.test(c));
    const header = ni >= 0 || fi >= 0;
    if (ni < 0) ni = 0;
    const people = []; let skipped = 0;
    for (const r of header ? rows.slice(1) : rows) {
      const n = (r[ni] || '').slice(0, 40), f = fi >= 0 ? (r[fi] || '').slice(0, 30) : '';
      if (!n) { skipped++; continue; }
      people.push({ n, f });
    }
    return { people, skipped, header };
  }
  // Книга Excel: 1) лист «участники» со списком; 2) любой лист со столбцом «Имя»;
  // 3) иначе участники — это названия вкладок (по вкладке на человека).
  const LIST_RE = /^(участники|учасники|participants|список)$/i;
  const SERVICE_RE = /^(участники|учасники|participants|список|лист\s*\d*|sheet\s*\d*|аркуш\s*\d*)$/i;
  function workbookToPeople(sheets) {
    sheets = (sheets || []).filter(s => s && s.name != null);
    const list = sheets.find(s => LIST_RE.test(norm(s.name)));
    if (list) { const r = rowsToPeople(list.rows); if (r.people.length) return { ...r, source: 'list' }; }
    for (const s of sheets) { const r = rowsToPeople(s.rows); if (r.header && r.people.length) return { ...r, source: 'columns' }; }
    const tabs = sheets.map(s => norm(s.name)).filter(n => n && !SERVICE_RE.test(n));
    if (tabs.length >= 2) return { people: tabs.map(n => ({ n: n.slice(0, 40), f: '' })), skipped: 0, header: false, source: 'tabs' };
    return { ...(sheets[0] ? rowsToPeople(sheets[0].rows) : { people: [], skipped: 0, header: false }), source: 'columns' };
  }
  function dupes(people) {
    const seen = new Set(), d = new Set();
    for (const x of people) { const k = key(x.n); if (seen.has(k)) d.add(k); seen.add(k); }
    return d;
  }

  return { draw, check, feasible, encode, decode, parseDelimited, rowsToPeople, workbookToPeople, dupes, norm, key, FIELDS };
})();
