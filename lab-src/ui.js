/* ---------- UI: renderers, step player, pages ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = v => (v === null || v === undefined ? 'None' : v === true ? 'True' : v === false ? 'False' : String(v));
const $ = (s, el) => (el || document).querySelector(s);
const reduceMotion = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

/* Python syntax colouring for the code panel */
const KW = new Set('def return if elif else for while in not and or is None True False class import from as try except break continue lambda pass with yield raise del global nonlocal'.split(' '));
const BI = new Set('len range print enumerate zip sorted reversed sum max min list dict set tuple str int float ord chr abs any all map filter deque Counter defaultdict heapq self'.split(' '));
function hiPy(line) {
  let out = '', i = 0;
  while (i < line.length) {
    const ch = line[i];
    if (ch === '#') { out += '<span class="c">' + esc(line.slice(i)) + '</span>'; break; }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < line.length && line[j] !== ch) { if (line[j] === '\\') j++; j++; }
      j = Math.min(j + 1, line.length);
      out += '<span class="s">' + esc(line.slice(i, j)) + '</span>'; i = j; continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i; while (j < line.length && /\w/.test(line[j])) j++;
      const w = line.slice(i, j);
      out += KW.has(w) ? '<span class="k">' + w + '</span>' : BI.has(w) ? '<span class="b">' + w + '</span>' : esc(w);
      i = j; continue;
    }
    if (/\d/.test(ch)) { let j = i; while (j < line.length && /[\d.]/.test(line[j])) j++; out += '<span class="n">' + line.slice(i, j) + '</span>'; i = j; continue; }
    out += esc(ch); i++;
  }
  return out;
}
const codeHtml = code => code.split('\n').map((l, i) => '<span class="ln" data-i="' + i + '"><span class="no">' + (i + 1) + '</span>' + (hiPy(l) || ' ') + '</span>').join('');

/* ---------- renderers: one per part type ---------- */
const head = n => (n ? '<div class="pn">' + esc(n) + '</div>' : '');
function rArr(p) {
  if (!p.a.length) return '<div class="part">' + head(p.name) + '<div class="emp">[ ] empty</div></div>';
  const at = {};
  Object.keys(p.ptr || {}).forEach(k => { const i = p.ptr[k]; if (i != null && i >= 0 && i < p.a.length) (at[i] = at[i] || []).push(k); });
  const hasPtr = Object.keys(at).length > 0;
  const cells = p.a.map((v, i) => '<div class="cw">' + (p.noidx ? '' : '<div class="ix">' + i + '</div>') +
    '<div class="cell ' + (p.cls[i] || '') + '">' + esc(v === '' ? '' : fmt(v)) + '</div>' +
    (hasPtr ? '<div class="pt">' + (at[i] || []).map(l => '<span>' + esc(l) + '</span>').join('') + '</div>' : '') + '</div>').join('');
  return '<div class="part">' + head(p.name) + '<div class="hs"><div class="row">' + cells + '</div></div></div>';
}
function rVars(p) {
  const ks = Object.keys(p.v || {});
  if (!ks.length) return '';
  return '<div class="part"><div class="vars">' + ks.map(k => '<span class="var ' + (p.cls[k] || '') + '"><b>' + esc(k) + '</b> = ' + esc(fmt(p.v[k])) + '</span>').join('') + '</div></div>';
}
function rMap(p) {
  const body = p.e.length ? p.e.map(e => '<span class="kv ' + (p.cls[e[0]] || '') + '"><span class="k">' + esc(e[0]) + '</span>' + (e.length > 1 ? '<span class="arrow">:</span>' + esc(fmt(e[1])) : '') + '</span>').join('') : '<span class="emp">empty</span>';
  return '<div class="part">' + head(p.name) + '<div class="mp">' + body + '</div></div>';
}
function rBuckets(p) {
  return '<div class="part wide">' + head(p.name) + '<div class="bks">' + p.b.map((items, i) => '<div class="bk ' + (p.hl[i] || '') + '"><span class="bi">' + i + '</span><span class="chain">' +
    (items.length ? items.map((k, j) => '<span class="cell sm ' + (p.icls[i + ',' + j] || '') + '">' + esc(k) + '</span>').join('<span class="lnk"></span>') : '<span class="none">empty</span>') + '</span></div>').join('') + '</div></div>';
}
function rStack(p) {
  const body = p.a.length ? p.a.map((v, i) => '<div class="frame ' + (p.cls[i] || '') + '">' + esc(fmt(v)) + (i === 0 ? '<span class="top">top</span>' : '') + '</div>').join('') : '<div class="emp">empty</div>';
  return '<div class="part">' + head(p.name) + '<div class="stk">' + body + '</div></div>';
}
function rOut(p) { return '<div class="part"><div class="out"><span>' + esc(p.name) + '</span><code>' + esc(fmt(p.v)) + '</code></div></div>'; }
function rBars(p) {
  return '<div class="part wide">' + head(p.name) + '<div class="bars">' + p.rows.map(r => '<div class="brow ' + (r.cls || '') + '"><span class="bl">' + esc(r.label) + '</span><span class="track"><span class="fillb" style="width:' + Math.max(r.v > 0 ? 0.6 : 0, Math.min(100, r.w * 100)).toFixed(2) + '%"></span></span><span class="bv">' + r.v.toLocaleString('en-US') + '</span></div>').join('') + '</div></div>';
}
function rTable(p) {
  return '<div class="part">' + head(p.name) + '<div class="hs"><table class="tbl"><thead><tr>' + p.head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
    p.rows.map((row, r) => '<tr>' + row.map((v, c) => (c === 0 ? '<th>' + esc(v) + '</th>' : '<td class="' + (p.cls[r + ',' + c] || '') + '">' + esc(fmt(v)) + '</td>')).join('') + '</tr>').join('') + '</tbody></table></div></div>';
}
function rGrid(p) {
  const cols = p.g[0].length;
  return '<div class="part">' + head(p.name) + '<div class="hs"><div class="grid" style="grid-template-columns:repeat(' + cols + ',40px)">' +
    p.g.map((row, r) => row.map((ch, c) => {
      const k = r + ',' + c;
      let cls = p.cls[k] || '', txt = ch;
      if (ch === '#') { cls = 'wall'; txt = ''; }
      else if (ch === '.') txt = '';
      if (p.text && p.text[k] !== undefined && ch !== 'S' && ch !== 'E') txt = p.text[k];
      return '<div class="cell g ' + cls + '" title="(' + r + ',' + c + ')">' + esc(txt) + '</div>';
    }).join('')).join('') + '</div></div></div>';
}
function treeLayout(p) {
  const nodes = p.nodes, pos = {};
  if (p.root === null || p.root === undefined || !nodes[p.root]) return { pos, ids: [] };
  const ids = [];
  if (p.pos) { (function walk(id) { if (id == null || !nodes[id]) return; ids.push(id); walk(nodes[id].l); walk(nodes[id].r); })(p.root); ids.forEach(id => { pos[id] = p.pos[id]; }); return { pos, ids }; }
  const order = [];
  (function walk(id, d) { if (id == null || !nodes[id]) return; walk(nodes[id].l, d + 1); order.push([id, d]); walk(nodes[id].r, d + 1); })(p.root, 0);
  order.forEach(([id, d], i) => { pos[id] = [(i + 0.5) / order.length, d]; ids.push(id); });
  return { pos, ids };
}
function rTree(p) {
  const { pos, ids } = treeLayout(p);
  if (!ids.length) return '<div class="part">' + head(p.name) + '<div class="emp">empty</div></div>';
  const nodes = p.nodes;
  const maxD = Math.max.apply(null, ids.map(id => pos[id][1]));
  const W = p.w || Math.max(260, ids.length * (p.tag ? 86 : 48));
  const LH = p.tag ? 78 : 66;
  const H = (maxD + 1) * LH + (p.tag ? 24 : 8);
  const X = id => 20 + pos[id][0] * (W - 40), Y = id => 26 + pos[id][1] * LH;
  let edges = '', lbl = '', ns = '';
  ids.forEach(id => {
    ['l', 'r'].forEach(s => {
      const c = nodes[id][s];
      if (c == null || !nodes[c] || !pos[c]) return;
      edges += '<line class="te" x1="' + X(id).toFixed(1) + '" y1="' + Y(id) + '" x2="' + X(c).toFixed(1) + '" y2="' + Y(c) + '"/>';
      if (p.elab && p.elab[c]) lbl += '<text class="el" x="' + ((X(id) + X(c)) / 2 + (s === 'l' ? -6 : 6)).toFixed(1) + '" y="' + ((Y(id) + Y(c)) / 2 + 4) + '" text-anchor="' + (s === 'l' ? 'end' : 'start') + '">' + esc(p.elab[c]) + '</text>';
    });
  });
  ids.forEach(id => {
    const label = fmt(nodes[id].v);
    const w = Math.max(34, label.length * 8.6 + 16);
    const cls = (p.cls && p.cls[id]) || '';
    ns += '<g class="tn ' + cls + '"><rect x="' + (X(id) - w / 2).toFixed(1) + '" y="' + (Y(id) - 16) + '" width="' + w.toFixed(1) + '" height="32" rx="16"/><text x="' + X(id).toFixed(1) + '" y="' + (Y(id) + 5) + '" text-anchor="middle">' + esc(label) + '</text></g>';
    if (p.tag && p.tag[id]) ns += '<text class="tg" x="' + X(id).toFixed(1) + '" y="' + (Y(id) + 33) + '" text-anchor="middle">' + esc(p.tag[id]) + '</text>';
  });
  return '<div class="part">' + head(p.name) + '<div class="hs"><svg class="svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(p.name || 'tree') + '">' + edges + lbl + ns + '</svg></div></div>';
}
function rGraph(p) {
  const W = 440, H = 300, pad = 34;
  const at = {};
  p.nodes.forEach(n => { at[n.id] = [pad + n.x * (W - 2 * pad), pad + n.y * (H - 2 * pad)]; });
  const ek = (a, b) => (p.ecls[a + '-' + b] || p.ecls[b + '-' + a] || '');
  let s = '';
  p.edges.forEach(e => {
    const [x1, y1] = at[e.a], [x2, y2] = at[e.b];
    s += '<line class="ge ' + ek(e.a, e.b) + '" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>';
  });
  p.edges.forEach(e => {
    const [x1, y1] = at[e.a], [x2, y2] = at[e.b];
    s += '<text class="gw ' + ek(e.a, e.b) + '" x="' + ((x1 + x2) / 2).toFixed(1) + '" y="' + ((y1 + y2) / 2 + 5).toFixed(1) + '" text-anchor="middle">' + e.w + '</text>';
  });
  p.nodes.forEach(n => {
    const [x, y] = at[n.id];
    s += '<g class="tn ' + (p.cls[n.id] || '') + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="18"/><text x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '" text-anchor="middle">' + esc(n.id) + '</text></g>';
    if (p.tag && p.tag[n.id] !== undefined) {
      const below = y < H - 50;
      s += '<text class="gt" x="' + x.toFixed(1) + '" y="' + (below ? y + 38 : y - 26).toFixed(1) + '" text-anchor="middle">' + esc(p.tag[n.id]) + '</text>';
    }
  });
  return '<div class="part wide">' + head(p.name) + '<div class="hs"><svg class="svg gsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="weighted graph">' + s + '</svg></div></div>';
}
function rLL(p) {
  const n = p.vals.length, SW = 70, BW = 42, BH = 36, top = 44;
  const W = (n + 2) * SW, H = top + BH + 30;
  const cx = slot => SW / 2 + slot * SW;
  const slotOf = i => (i < 0 ? 0 : i >= n ? n + 1 : i + 1);
  const at = {};
  Object.keys(p.ptr).forEach(k => { const sl = slotOf(p.ptr[k]); (at[sl] = at[sl] || []).push(k); });
  let s = '';
  [0, n + 1].forEach(sl => { s += '<g class="none"><rect x="' + (cx(sl) - 24) + '" y="' + top + '" width="48" height="' + BH + '" rx="8"/><text x="' + cx(sl) + '" y="' + (top + 23) + '" text-anchor="middle">None</text></g>'; });
  for (let i = 0; i < n; i++) {
    const x = cx(i + 1);
    s += '<g class="tn ' + (p.cls[i] || '') + '"><rect x="' + (x - BW / 2) + '" y="' + top + '" width="' + BW + '" height="' + BH + '" rx="8"/><text x="' + x + '" y="' + (top + 23) + '" text-anchor="middle">' + esc(p.vals[i]) + '</text></g>';
    const t = slotOf(p.next[i]), from = i + 1;
    const right = t > from;
    const y = right ? top + 12 : top + BH - 10;
    const x1 = right ? x + BW / 2 : x - BW / 2;
    const x2 = right ? cx(t) - (t === n + 1 ? 24 : BW / 2) - 2 : cx(t) + (t === 0 ? 24 : BW / 2) + 2;
    const hd = right ? -1 : 1;
    s += '<g class="ar ' + (p.acls[i] || '') + '"><line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '"/><polygon points="' + x2 + ',' + y + ' ' + (x2 + hd * 8) + ',' + (y - 5) + ' ' + (x2 + hd * 8) + ',' + (y + 5) + '"/></g>';
  }
  Object.keys(at).forEach(sl => { s += '<text class="pl" x="' + cx(Number(sl)) + '" y="' + (top - 10) + '" text-anchor="middle">' + esc(at[sl].join(', ')) + '</text>'; });
  return '<div class="part">' + head('linked list (arrows = next)') + '<div class="hs"><svg class="svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="linked list">' + s + '</svg></div></div>';
}
function rIvals(p) {
  const W = 560, LW = 78, pad = 14, RH = 30;
  const H = p.rows.length * RH + 34;
  const sx = v => LW + pad + ((v - p.min) / (p.max - p.min)) * (W - LW - 2 * pad);
  const span = p.max - p.min;
  const step = span <= 12 ? 1 : span <= 24 ? 2 : 5;
  let s = '';
  for (let v = p.min; v <= p.max; v += step) s += '<line class="gl" x1="' + sx(v) + '" y1="4" x2="' + sx(v) + '" y2="' + (H - 24) + '"/><text class="ax" x="' + sx(v) + '" y="' + (H - 8) + '" text-anchor="middle">' + v + '</text>';
  p.rows.forEach((r, i) => {
    const y = 6 + i * RH;
    const last = i === p.rows.length - 1;
    s += '<text class="rl' + (last ? ' strong' : '') + '" x="4" y="' + (y + 17) + '">' + esc(r.label) + '</text>';
    r.bars.forEach(b => {
      const x1 = sx(b.s), x2 = Math.max(sx(b.e), x1 + 4);
      s += '<rect class="ib ' + (b.cls || '') + '" x="' + x1.toFixed(1) + '" y="' + (y + 4) + '" width="' + (x2 - x1).toFixed(1) + '" height="18" rx="5"/>';
    });
  });
  return '<div class="part wide">' + head(p.name) + '<div class="hs"><svg class="svg isvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="intervals on a number line">' + s + '</svg></div></div>';
}
const RENDER = { arr: rArr, vars: rVars, map: rMap, buckets: rBuckets, stack: rStack, out: rOut, bars: rBars, table: rTable, grid: rGrid, tree: rTree, graph: rGraph, ll: rLL, ivals: rIvals };
const renderParts = parts => parts.map(p => (RENDER[p.t] ? RENDER[p.t](p) : '')).join('');

/* ---------- storage (optional) ---------- */
const KEY = 'dsa-visual-lab-done-v1';
let done = {};
try { const raw = window.localStorage.getItem(KEY); const v = raw ? JSON.parse(raw) : {}; if (v && typeof v === 'object') done = v; } catch (e) { done = {}; }
function saveDone() { try { window.localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* storage not available: ticks last for this visit */ } }

/* ---------- step player ---------- */
const ICON = {
  restart: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4v12M16 4 7 10l9 6z"/></svg>',
  back: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 4 6 10l7 6"/></svg>',
  next: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 7 6-7 6"/></svg>',
  play: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4v12l10-6z" class="fillp"/></svg>',
  pause: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4v12M14 4v12"/></svg>'
};
let activePlayer = null;
let uid = 0;
function makePlayer(host, demo, key) {
  uid++;
  const id = 'p' + uid;
  const vals = {};
  demo.inputs.forEach(inp => { vals[inp.id] = inp.def; });
  host.innerHTML =
    '<form class="inputs" novalidate>' + demo.inputs.map(inp => {
      const fid = id + '-' + inp.id;
      let field;
      if (inp.type === 'range') field = '<span class="rng"><input id="' + fid + '" name="' + inp.id + '" type="range" min="' + inp.min + '" max="' + inp.max + '" value="' + esc(inp.def) + '"><output for="' + fid + '">' + esc(inp.def) + '</output></span>';
      else if (inp.type === 'area') field = '<textarea id="' + fid + '" name="' + inp.id + '" rows="' + Math.min(6, inp.def.split('\n').length + 1) + '" spellcheck="false" autocomplete="off">' + esc(inp.def) + '</textarea>';
      else field = '<input id="' + fid + '" name="' + inp.id + '" type="text" value="' + esc(inp.def) + '" spellcheck="false" autocomplete="off" autocapitalize="off">';
      return '<label class="fld" for="' + fid + '"><span>' + esc(inp.label) + '</span>' + field + '</label>';
    }).join('') +
    '<div class="btns"><button type="submit" class="btn primary">Run</button><button type="button" class="btn ghost" data-a="example">Example</button></div>' +
    '<p class="err" role="alert" hidden></p></form>' +
    '<div class="stage"><div class="viz"><div class="draw" aria-live="off"></div>' +
    '<div class="dock"><p class="cap" aria-live="polite"></p>' +
    '<div class="ctrl">' +
    '<button type="button" class="btn icon" data-a="restart" aria-label="Restart" title="Restart">' + ICON.restart + '</button>' +
    '<button type="button" class="btn icon" data-a="back" aria-label="Step back" title="Step back (left arrow)">' + ICON.back + '</button>' +
    '<button type="button" class="btn primary play" data-a="play" aria-label="Play" title="Play / pause (space)">' + ICON.play + '<span>Play</span></button>' +
    '<button type="button" class="btn icon" data-a="next" aria-label="Step forward" title="Step forward (right arrow)">' + ICON.next + '</button>' +
    '<label class="speed"><span>Speed</span><select aria-label="Speed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select></label>' +
    '</div>' +
    '<div class="scrub"><input type="range" min="0" max="0" value="0" aria-label="Step"><span class="stepno"></span></div></div>' +
    '</div><div class="codebox"><div class="codehead">Python</div><pre class="code"></pre></div></div>';

  const form = $('form', host), draw = $('.draw', host), cap = $('.cap', host), pre = $('.code', host), scrub = $('.scrub input', host), stepno = $('.stepno', host), err = $('.err', host), playBtn = $('.play', host), sel = $('select', host);
  let steps = [], i = 0, timer = null, speed = 1, maxH = 0;

  function readVals() { demo.inputs.forEach(inp => { const el = form.elements[inp.id]; if (el) vals[inp.id] = el.value; }); }
  function build() {
    let res;
    try { res = runDemo(demo, vals); }
    catch (e) {
      err.textContent = e instanceof UserError ? e.message : 'Something went wrong with this input. Try the example.';
      err.hidden = false;
      return false;
    }
    err.hidden = true;
    steps = res.steps;
    pre.innerHTML = codeHtml(res.code);
    scrub.max = String(Math.max(0, steps.length - 1));
    i = 0; maxH = 0; draw.style.minHeight = '';
    show();
    return true;
  }
  function show() {
    const st = steps[i];
    if (!st) return;
    draw.innerHTML = renderParts(st.parts);
    draw.querySelectorAll('.hs').forEach(hs => {
      if (hs.scrollWidth <= hs.clientWidth + 2) return;
      const on = hs.querySelector('.on') || hs.querySelector('.bad');
      if (!on) return;
      const r = on.getBoundingClientRect(), hr = hs.getBoundingClientRect();
      hs.scrollLeft = Math.max(0, hs.scrollLeft + (r.left + r.width / 2) - (hr.left + hr.width / 2));
    });
    const h = draw.offsetHeight;
    if (h > maxH) { maxH = h; draw.style.minHeight = h + 'px'; }
    cap.textContent = st.cap;
    pre.querySelectorAll('.ln.hl').forEach(el => el.classList.remove('hl'));
    const ln = st.line >= 0 ? pre.querySelector('.ln[data-i="' + st.line + '"]') : null;
    if (ln) {
      ln.classList.add('hl');
      const top = ln.offsetTop - pre.clientHeight / 2 + ln.offsetHeight / 2;
      if (ln.offsetTop < pre.scrollTop || ln.offsetTop + ln.offsetHeight > pre.scrollTop + pre.clientHeight) pre.scrollTop = Math.max(0, top);
    }
    scrub.value = String(i);
    stepno.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
    $('[data-a="back"]', host).disabled = i === 0;
    $('[data-a="restart"]', host).disabled = i === 0;
    $('[data-a="next"]', host).disabled = i >= steps.length - 1;
  }
  function setPlaying(on) {
    if (timer) { clearInterval(timer); timer = null; }
    if (on) {
      if (i >= steps.length - 1) { i = 0; show(); }
      timer = setInterval(() => { if (i >= steps.length - 1) { setPlaying(false); return; } i++; show(); }, 1300 / speed);
    }
    playBtn.innerHTML = (on ? ICON.pause + '<span>Pause</span>' : ICON.play + '<span>Play</span>');
    playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
  }
  const api = {
    touched: false,
    step(d) { api.touched = true; activePlayer = api; setPlaying(false); i = Math.max(0, Math.min(steps.length - 1, i + d)); show(); },
    toggle() { api.touched = true; activePlayer = api; setPlaying(!timer); },
    stop() { setPlaying(false); },
    play() { activePlayer = api; setPlaying(true); }
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b || !host.contains(b)) return;
    activePlayer = api; api.touched = true;
    const a = b.getAttribute('data-a');
    if (a === 'restart') { setPlaying(false); i = 0; show(); }
    else if (a === 'back') api.step(-1);
    else if (a === 'next') api.step(1);
    else if (a === 'play') api.toggle();
    else if (a === 'example') {
      demo.inputs.forEach(inp => { const el = form.elements[inp.id]; if (el) { el.value = inp.def; if (inp.type === 'range') { const o = el.parentNode.querySelector('output'); if (o) o.textContent = inp.def; } } });
      readVals(); setPlaying(false); build();
    }
  });
  form.addEventListener('submit', e => { e.preventDefault(); activePlayer = api; api.touched = true; readVals(); setPlaying(false); build(); });
  form.addEventListener('input', e => {
    api.touched = true;
    if (e.target.type === 'range') {
      const o = e.target.parentNode.querySelector('output');
      if (o) o.textContent = e.target.value;
      readVals(); setPlaying(false);
      if (build()) { i = steps.length - 1; show(); }
    }
  });
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'TEXTAREA' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); } });
  scrub.addEventListener('input', () => { activePlayer = api; api.touched = true; setPlaying(false); i = Number(scrub.value) || 0; show(); });
  sel.addEventListener('change', () => { speed = Number(sel.value) || 1; if (timer) setPlaying(true); });
  build();
  return api;
}

/* ---------- pages ---------- */
const byId = {};
LESSONS.forEach((l, i) => { l.n = i; byId[l.id] = l; });
const PLAN = [
  { day: 'Start here', note: 'Read once before day 1', ids: ['python-basics', 'big-o'] },
  { day: 'Day 1', ids: ['arrays', 'hashing', 'two-pointers'], extra: ['strings'] },
  { day: 'Day 2', ids: ['stack', 'binary-search', 'sliding-window'], extra: ['queue'] },
  { day: 'Day 3', ids: ['linked-list', 'trees', 'bst'] },
  { day: 'Day 4', ids: ['graphs-bfs', 'graphs-dfs', 'dijkstra'] },
  { day: 'Day 5', ids: ['heap', 'intervals'], extra: ['sorting'] },
  { day: 'Day 6', ids: ['recursion', 'backtracking', 'dp'] },
  { day: 'Day 7', note: 'Mock interview: 45 minutes, plain editor, talk out loud', ids: ['interview-method'] }
];
const main = $('#main'), nav = $('#lessons');
let players = [];

function tick(id) { return '<span class="tick' + (done[id] ? ' on' : '') + '" aria-hidden="true"></span>'; }
function renderNav(cur) {
  nav.innerHTML = '<li><a href="#home" class="navl' + (cur ? '' : ' cur') + '"' + (cur ? '' : ' aria-current="page"') + '><span class="tick home" aria-hidden="true"></span>All animated lessons</a></li>' +
    LESSONS.map(l => '<li><a href="#' + l.id + '" class="navl' + (cur === l.id ? ' cur' : '') + '"' + (cur === l.id ? ' aria-current="page"' : '') + '>' + tick(l.id) + esc(l.short) + (done[l.id] ? '<span class="sr"> (done)</span>' : '') + '</a></li>').join('');
  const n = LESSONS.filter(l => done[l.id]).length;
  $('#progress').textContent = n + ' of ' + LESSONS.length + ' done';
  $('#progbar').style.width = (100 * n / LESSONS.length).toFixed(1) + '%';
  const c = nav.querySelector('.cur');
  if (c && nav.scrollWidth > nav.clientWidth) { try { c.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* old browsers */ } }
}
function videosHtml(id) {
  const list = (window.VIDEOS && Array.isArray(window.VIDEOS[id])) ? window.VIDEOS[id].filter(v => v && typeof v.url === 'string' && /^https:\/\//.test(v.url)) : [];
  if (!list.length) return '<p class="muted">Videos coming.</p>';
  return '<ul class="vids">' + list.map(v => '<li><a href="' + esc(v.url) + '" target="_blank" rel="noopener">' + esc(v.title || 'Video') + '</a><span class="meta">' + esc([v.channel, v.minutes ? v.minutes + ' min' : ''].filter(Boolean).join(', ')) + '</span>' + (v.why ? '<span class="why">' + esc(v.why) + '</span>' : '') + '</li>').join('') + '</ul>';
}
function stopPlayers() { players.forEach(p => p.stop()); players = []; activePlayer = null; }

function renderLesson(l) {
  stopPlayers();
  const prev = LESSONS[l.n - 1], next = LESSONS[l.n + 1];
  const demosHtml = l.method ? methodHtml() :
    '<section class="lab" aria-label="Animated example">' +
    (l.demos.length > 1 ? '<div class="tabs" role="tablist">' + l.demos.map((d, i) => '<button type="button" role="tab" class="tab' + (i === 0 ? ' cur' : '') + '" aria-selected="' + (i === 0) + '" data-tab="' + i + '">' + esc(d.name) + '</button>').join('') + '</div>' : '<div class="tabs one"><span class="tab cur">' + esc(l.demos[0].name) + '</span></div>') +
    l.demos.map((d, i) => '<div class="demo" data-demo="' + i + '"' + (i ? ' hidden' : '') + '></div>').join('') + '</section>';
  main.innerHTML =
    '<article class="lesson">' +
    '<header class="lhead"><div class="ltext"><h1>' + esc(l.title) + '</h1><p class="what">' + esc(l.what) + '</p><p class="life"><b>Picture it:</b> ' + esc(l.life) + '</p></div>' +
    '<button type="button" class="btn donebtn' + (done[l.id] ? ' on' : '') + '" aria-pressed="' + !!done[l.id] + '">' + tick(l.id) + '<span>' + (done[l.id] ? 'Done' : 'Mark as done') + '</span></button></header>' +
    demosHtml +
    '<div class="info">' +
    (l.cost.length ? '<section class="card"><h2>Cost</h2><dl class="cost">' + l.cost.map(c => '<dt>' + esc(c[0]) + '</dt><dd>' + esc(c[1]) + '</dd>').join('') + '</dl></section>' : '') +
    '<section class="card"><h2>Use it in an interview when</h2><p>' + esc(l.use) + '</p><h3>Practice</h3><ul>' + l.problems.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul></section>' +
    '<section class="card"><h2>Common mistakes</h2><ul class="mist">' + l.mistakes.map(m => '<li>' + esc(m) + '</li>').join('') + '</ul></section>' +
    '<section class="card"><h2>Watch</h2>' + videosHtml(l.id) + '</section>' +
    '</div>' +
    (l.extra ? '<section class="card extra"><h2>' + esc(l.extra.title) + '</h2><pre class="code static">' + codeHtml(l.extra.code) + '</pre></section>' : '') +
    '<nav class="pager" aria-label="Lessons">' + (prev ? '<a class="btn ghost" href="#' + prev.id + '">← ' + esc(prev.short) + '</a>' : '<a class="btn ghost" href="#home">← Start</a>') + (next ? '<a class="btn ghost" href="#' + next.id + '">' + esc(next.short) + ' →</a>' : '<a class="btn ghost" href="#home">Start →</a>') + '</nav>' +
    '</article>';
  if (!l.method) {
    main.querySelectorAll('.demo').forEach((el, i) => { players[i] = makePlayer(el, l.demos[i], l.id + i); });
    activePlayer = players[0];
    main.querySelectorAll('.tab[data-tab]').forEach(t => t.addEventListener('click', () => {
      const k = Number(t.getAttribute('data-tab'));
      players.forEach(p => p.stop());
      main.querySelectorAll('.tab[data-tab]').forEach(x => { const on = x === t; x.classList.toggle('cur', on); x.setAttribute('aria-selected', String(on)); });
      main.querySelectorAll('.demo').forEach((d, i) => { d.hidden = i !== k; });
      activePlayer = players[k];
    }));
    if (!reduceMotion) setTimeout(() => { if (activePlayer === players[0] && players[0] && !players[0].touched) players[0].play(); }, 700);
  } else {
    main.querySelectorAll('.chk input').forEach(cb => cb.addEventListener('change', () => cb.closest('.chk').classList.toggle('on', cb.checked)));
  }
  const db = $('.donebtn', main);
  db.addEventListener('click', () => {
    done[l.id] = !done[l.id];
    if (!done[l.id]) delete done[l.id];
    saveDone();
    db.classList.toggle('on', !!done[l.id]);
    db.setAttribute('aria-pressed', String(!!done[l.id]));
    db.innerHTML = tick(l.id) + '<span>' + (done[l.id] ? 'Done' : 'Mark as done') + '</span>';
    renderNav(l.id);
  });
}

function methodHtml() {
  const steps = [
    ['Restate and clarify', 'Say the problem in your own words. Ask about input size, empty input, duplicates, negative numbers, sorted or not.', '"So I get a list of numbers and a target, and I return two indexes. Can the list be empty? Can I use the same item twice?"'],
    ['Work an example', 'Write a small input and the answer by hand. Add one edge case.', '"For [2, 7, 11, 15] and 9 the answer is [0, 1]."'],
    ['Brute force, with its cost', 'Say the simplest correct idea and its Big O. Do not code it unless asked.', '"Check every pair: O(n²) time, O(1) space."'],
    ['Find a better idea', 'Ask: which lesson fits? Sorted means two pointers or binary search. "Seen before" means a dict. Shortest steps means BFS.', '"If I remember each number in a dict, I can find the partner in one step: O(n)."'],
    ['Write the code while talking', 'Clear names, small helper functions, say each part as you write it.', '"seen maps a value to its index. For each x I look for target minus x."'],
    ['Test by hand', 'Run your example through the code line by line. Then the edge cases: empty, one item, all the same, very big.', '"i = 0: need 7, not seen, store 2. i = 1: need 2, found at 0. Return [0, 1]."']
  ];
  const time = [['Clarify + example', 5], ['Brute force + better idea', 8], ['Code', 20], ['Test + fix', 8], ['Your questions', 4]];
  return '<section class="lab method" aria-label="Six steps">' +
    '<div class="timeline" role="img" aria-label="45 minutes: clarify and example 5, ideas 8, code 20, test 8, questions 4">' + time.map((t, i) => '<div class="seg s' + i + '" style="flex:' + t[1] + '"><b>' + t[1] + ' min</b><span>' + esc(t[0]) + '</span></div>').join('') + '</div>' +
    '<ol class="steps6">' + steps.map((s, i) => '<li class="chk"><label><input type="checkbox"><span class="num">' + (i + 1) + '</span><span class="st"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span><q>' + esc(s[2]) + '</q></span></label></li>').join('') + '</ol>' +
    '<p class="muted small">Tick the steps during a mock round. These ticks are not saved.</p></section>';
}

function renderHome() {
  stopPlayers();
  const sites = Array.isArray(window.VISUAL_SITES) ? window.VISUAL_SITES.filter(s => s && typeof s.url === 'string' && /^https:\/\//.test(s.url)) : [];
  const chip = id => { const l = byId[id]; return l ? '<a class="chip' + (done[id] ? ' done' : '') + '" href="#' + id + '">' + tick(id) + esc(l.short) + '</a>' : ''; };
  main.innerHTML =
    '<section class="home">' +
    '<header class="hhead"><div><h1>DSA Visual Lab</h1><p class="lead">Watch each data structure move, step by step, next to the Python that moves it. Change the input and run it again.</p></div>' +
    '<ul class="howto"><li><b>Play</b> or step with <kbd>←</kbd> <kbd>→</kbd></li><li><kbd>Space</kbd> plays and pauses</li><li>Highlighted line = the line running now</li></ul></header>' +
    '<p class="lead">This lab is part of the <a href="../">14-day study plan</a>. Each day of the plan links to the lessons it needs. You can also open any lesson below.</p>' +
    '<h2>Try one now</h2><p class="muted">Binary search: watch lo, mid and hi close in on the target.</p><section class="lab"><div class="demo" id="homedemo"></div></section>' +
    '<h2>All lessons</h2><ol class="all">' + LESSONS.map(l => '<li><a href="#' + l.id + '">' + tick(l.id) + '<span><b>' + esc(l.title) + '</b><span>' + esc(l.what) + '</span></span></a></li>').join('') + '</ol>' +
    (sites.length ? '<h2>Other visual tools</h2><ul class="sites">' + sites.map(s => '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name || s.url) + '</a>' + (s.why ? '<span>' + esc(s.why) + '</span>' : '') + '</li>').join('') + '</ul>' : '') +
    '</section>';
  players = [makePlayer($('#homedemo'), byId['binary-search'].demos[0], 'home')];
  activePlayer = players[0];
}

function route() {
  const h = (location.hash || '').replace(/^#/, '');
  const id = /^[a-z0-9-]+$/.test(h) ? h : '';
  const l = byId[id];
  if (l) { renderLesson(l); renderNav(l.id); }
  else { renderHome(); renderNav(null); }
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
window.addEventListener('hashchange', route);
document.addEventListener('keydown', e => {
  if (!activePlayer || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target, tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); activePlayer.step(1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); activePlayer.step(-1); }
  else if ((e.key === ' ' || e.code === 'Space') && tag !== 'BUTTON' && tag !== 'A') { e.preventDefault(); activePlayer.toggle(); }
});
route();
