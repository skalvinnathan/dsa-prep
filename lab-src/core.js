/* ---------- core: recorder, parsing, small helpers (no DOM) ---------- */
const MAX_STEPS = 700;
class UserError extends Error {}

function clone(x) { return JSON.parse(JSON.stringify(x)); }

/* A recorder: each step = {line, cap, parts}. Lines are found by a unique
   piece of text so steps always point at the right Python line. */
function makeRec(code) {
  const lines = code.split('\n');
  const steps = [];
  let capped = false;
  function L(sub) {
    if (sub == null) return -1;
    let off = 0;
    if (Array.isArray(sub)) { off = sub[1]; sub = sub[0]; }
    const hits = [];
    for (let i = 0; i < lines.length; i++) if (lines[i].includes(sub)) hits.push(i);
    if (hits.length !== 1) throw new Error('line anchor "' + sub + '" matched ' + hits.length + ' lines');
    return hits[0] + off;
  }
  function add(sub, cap, parts) {
    const line = L(sub);
    if (steps.length >= MAX_STEPS) { capped = true; return; }
    steps.push({ line, cap, parts: clone(parts || []) });
  }
  return { add, L, steps, lines, isCapped: () => capped };
}

function runDemo(demo, vals) {
  const args = demo.parse(vals);
  const code = demo.code(args);
  const R = makeRec(code);
  const result = demo.trace(args, R);
  if (R.isCapped() && R.steps.length) {
    const last = R.steps[R.steps.length - 1];
    last.cap += ' (Stopped here: too many steps. Try a smaller input.)';
  }
  return { code, steps: R.steps, result };
}

/* Python-style text */
function pyr(v) {
  if (v === null || v === undefined) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (v === Infinity) return 'inf';
  if (typeof v === 'string') return "'" + v + "'";
  if (Array.isArray(v)) return '[' + v.map(pyr).join(', ') + ']';
  return String(v);
}
function pyc(v) {
  if (typeof v === 'string') return '"' + v + '"';
  if (Array.isArray(v)) return '[' + v.map(pyc).join(', ') + ']';
  return pyr(v);
}
const INFS = '∞';
const showInf = v => (v === Infinity ? INFS : v === -Infinity ? '-' + INFS : String(v));

/* parts */
const A = (name, a, o) => ({ t: 'arr', name, a: a.slice(), ptr: (o && o.ptr) || {}, cls: (o && o.cls) || {}, noidx: !!(o && o.noidx) });
const V = (v, cls) => ({ t: 'vars', v, cls: cls || {} });
const M = (name, e, cls) => ({ t: 'map', name, e, cls: cls || {} });
const ST = (name, a, cls) => ({ t: 'stack', name, a: a.slice(), cls: cls || {} });
const OUT = (name, v) => ({ t: 'out', name, v });
function fill(lo, hi, c, base) { const o = Object.assign({}, base || {}); for (let i = lo; i <= hi; i++) o[i] = c; return o; }

/* ---------- input parsing: plain messages for bad input ---------- */
function tokens(s) {
  const t = String(s == null ? '' : s).replace(/[\[\]{}()]/g, ' ').trim();
  return t ? t.split(/[\s,;]+/).filter(Boolean) : [];
}
function parseNums(s, o) {
  o = Object.assign({ min: 1, max: 10, lo: -99, hi: 99 }, o || {});
  const parts = tokens(s);
  if (parts.length < o.min) throw new UserError('Type at least ' + o.min + ' number' + (o.min > 1 ? 's' : '') + ', separated by commas.');
  if (parts.length > o.max) throw new UserError('Use at most ' + o.max + ' numbers so the drawing stays readable.');
  return parts.map(p => {
    if (!/^-?\d+$/.test(p)) throw new UserError('"' + p + '" is not a whole number. Use numbers like 4, 7, 12.');
    const n = Number(p);
    if (n < o.lo || n > o.hi) throw new UserError('Keep each number between ' + o.lo + ' and ' + o.hi + '.');
    return n;
  });
}
function parseNum(s, lo, hi, what) {
  const t = String(s == null ? '' : s).trim();
  if (!/^-?\d+$/.test(t)) throw new UserError((what || 'The value') + ' must be one whole number.');
  const n = Number(t);
  if (n < lo || n > hi) throw new UserError((what || 'The value') + ' must be between ' + lo + ' and ' + hi + '.');
  return n;
}
function parseText(s, o) {
  o = Object.assign({ min: 1, max: 12, re: /^[a-z]*$/, what: 'Text', allowed: 'small letters a to z' }, o || {});
  const t = String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, '');
  if (t.length < o.min) throw new UserError(o.what + ' needs at least ' + o.min + ' character' + (o.min > 1 ? 's' : '') + '.');
  if (t.length > o.max) throw new UserError(o.what + ': use at most ' + o.max + ' characters so the drawing stays readable.');
  if (!o.re.test(t)) throw new UserError(o.what + ': use only ' + o.allowed + '.');
  return t;
}
function parseWords(s, o) {
  o = Object.assign({ min: 1, max: 6, maxLen: 8 }, o || {});
  const w = tokens(String(s == null ? '' : s).toLowerCase());
  if (w.length < o.min) throw new UserError('Type at least ' + o.min + ' word' + (o.min > 1 ? 's' : '') + '.');
  if (w.length > o.max) throw new UserError('Use at most ' + o.max + ' words.');
  w.forEach(x => {
    if (!/^[a-z]+$/.test(x)) throw new UserError('"' + x + '": use only letters a to z.');
    if (x.length > o.maxLen) throw new UserError('"' + x + '" is long. Keep words to ' + o.maxLen + ' letters.');
  });
  return w;
}
function parseGrid(s, o) {
  o = Object.assign({ chars: '01', max: 8 }, o || {});
  const rows = String(s == null ? '' : s).split(/[\n\/|]+/).map(r => r.replace(/[\s,"'\[\]]/g, '')).filter(Boolean);
  if (!rows.length) throw new UserError('Type the grid: one row per line.');
  if (rows.length > o.max) throw new UserError('Use at most ' + o.max + ' rows.');
  const w = rows[0].length;
  if (w > o.max) throw new UserError('Use at most ' + o.max + ' cells per row.');
  rows.forEach((r, i) => {
    if (r.length !== w) throw new UserError('Row ' + (i + 1) + ' has ' + r.length + ' cells, row 1 has ' + w + '. All rows need the same length.');
    for (const ch of r) if (!o.chars.includes(ch)) throw new UserError('Row ' + (i + 1) + ': "' + ch + '" is not allowed. Use only ' + o.chars.split('').join(' ') + '.');
  });
  return rows;
}
function parseTreeList(s) {
  const t = tokens(s);
  if (!t.length) throw new UserError('Type the tree level by level, for example 1, 2, 3, None, 4.');
  const vals = t.map(x => {
    if (/^(none|null|x|-)$/i.test(x)) return null;
    if (!/^-?\d+$/.test(x)) throw new UserError('"' + x + '": use whole numbers or None.');
    const n = Number(x);
    if (n < -99 || n > 999) throw new UserError('Keep values between -99 and 999.');
    return n;
  });
  if (vals[0] === null) throw new UserError('The first value is the root. It cannot be None.');
  if (vals.filter(v => v !== null).length > 15) throw new UserError('Use at most 15 nodes so the tree stays readable.');
  const nodes = [{ v: vals[0], l: null, r: null }];
  const q = [0];
  let i = 1;
  while (q.length && i < vals.length) {
    const p = q.shift();
    for (const side of ['l', 'r']) {
      if (i >= vals.length) break;
      const v = vals[i++];
      if (v !== null) { nodes.push({ v, l: null, r: null }); nodes[p][side] = nodes.length - 1; q.push(nodes.length - 1); }
    }
  }
  if (i < vals.length && vals.slice(i).some(v => v !== null)) throw new UserError('Some values have no parent. Check the None places.');
  return { nodes, list: vals };
}
function treeListPy(list) {
  let end = list.length;
  while (end > 0 && list[end - 1] === null) end--;
  return '[' + list.slice(0, end).map(v => (v === null ? 'None' : String(v))).join(', ') + ']';
}
