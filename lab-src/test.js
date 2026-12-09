// Node test: run every lesson's JS trace against known answers and reference implementations.
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const src = ['core.js', 'lessons1.js', 'lessons2.js', 'lessons3.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const api = new Function(src + '\nreturn { LESSONS, runDemo, UserError };')();
const { LESSONS, runDemo, UserError } = api;
let fails = 0, checks = 0;
function eq(name, got, want) {
  checks++;
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g !== w) { fails++; console.log('FAIL', name, '\n  got ', g, '\n  want', w); }
}
const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
const demo = (id, k) => byId[id].demos[k || 0];
const run = (id, k, vals) => {
  const d = demo(id, k);
  const v = {}; d.inputs.forEach(i => { v[i.id] = i.def; });
  return runDemo(d, Object.assign(v, vals || {}));
};

// ids and order
const IDS = ['python-basics', 'big-o', 'arrays', 'strings', 'hashing', 'two-pointers', 'sliding-window', 'stack', 'queue', 'linked-list', 'binary-search', 'recursion', 'sorting', 'trees', 'bst', 'heap', 'graphs-bfs', 'graphs-dfs', 'dijkstra', 'intervals', 'backtracking', 'dp', 'interview-method'];
eq('lesson ids in order', LESSONS.map(l => l.id), IDS);

// every demo runs with its defaults, has steps, valid lines and captions
const TYPES = new Set(['arr', 'vars', 'map', 'buckets', 'stack', 'out', 'bars', 'table', 'grid', 'tree', 'graph', 'll', 'ivals']);
LESSONS.forEach(l => l.demos.forEach((d, k) => {
  const r = run(l.id, k);
  checks++;
  const nl = r.code.split('\n').length;
  const bad = r.steps.filter(s => !(s.line >= -1 && s.line < nl) || !s.cap || !Array.isArray(s.parts) || s.parts.some(p => !TYPES.has(p.t)));
  if (!r.steps.length || bad.length) { fails++; console.log('FAIL steps', l.id, k, r.steps.length, bad.slice(0, 2)); }
  console.log(('  ' + l.id + ' #' + k).padEnd(28), String(r.steps.length).padStart(4), 'steps');
}));

// python-basics
{ const r = run('python-basics', 0).result; eq('basics nums', r.nums, [1, 3, 3, 5, 8]); eq('basics pos', r.pos, [[1, 0], [3, 2], [5, 3], [8, 4]]); eq('basics count', r.count, [[1, 1], [3, 2], [5, 1], [8, 1]]); eq('basics words', r.words, ['fun', 'go', 'is']); }
// big-o
eq('big-o n=16', run('big-o', 0, { n: '16' }).result, [1, 4, 16, 64, 256]);
// arrays
eq('arrays', run('arrays', 0).result, [10, 20, 30, 40, 50]);
eq('arrays insert at end', run('arrays', 0, { at: '4' }).result, [10, 20, 30, 40, 50]);
// strings
eq('strings', run('strings', 0, { s: 'hello' }).result, 'olleh');
// hashing
{ const r = run('hashing', 0).result; eq('hash found act', r.found, true); const sum = s => s.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 8; eq('cat/act same bucket', sum('cat') === sum('act'), true); eq('bucket of cat', r.buckets[sum('cat')].slice(0, 2), ['cat', 'act']); }
eq('hash not found', run('hashing', 0, { find: 'cow' }).result.found, false);
eq('hash dup', run('hashing', 0, { keys: 'a, a, b' }).result.buckets.flat().length, 2);
// two sum
const twoSumRef = (nums, t) => { for (let j = 0; j < nums.length; j++) for (let i = 0; i < j; i++) if (nums[i] + nums[j] === t) return [i, j]; return []; };
[[[2, 7, 11, 15], 9], [[3, 2, 4], 6], [[3, 3], 6], [[1, 2, 3], 100], [[-1, -2, -3, -4, -5], -8]].forEach(([n, t]) => eq('two sum ' + n, run('hashing', 1, { nums: n.join(','), target: String(t) }).result, twoSumRef(n, t)));
// two pointers
{ const r = run('two-pointers', 0); eq('pair sum default', r.result, [2, 3]); }
eq('pair sum none', run('two-pointers', 0, { nums: '1,2,3', target: '10' }).result, []);
eq('pair sum unsorted gets sorted', run('two-pointers', 0, { nums: '8, 1, 4', target: '5' }).result, [0, 1]);
['racecar', 'abba', 'a', 'ab', 'abca'].forEach(s => eq('palindrome ' + s, run('two-pointers', 1, { s }).result, s === s.split('').reverse().join('')));
// sliding window
const lswr = s => { let best = 0; for (let i = 0; i < s.length; i++) { const seen = new Set(); for (let j = i; j < s.length && !seen.has(s[j]); j++) { seen.add(s[j]); best = Math.max(best, j - i + 1); } } return best; };
['abcabcbb', 'bbbbb', 'pwwkew', 'abba', 'a', 'dvdf', 'tmmzuxt'].forEach(s => eq('longest ' + s, run('sliding-window', 0, { s }).result, lswr(s)));
// stack
[['()[]{}', true], ['(]', false], ['([)]', false], ['{[]}', true], ['(', false], [')', false], ['{[()]}(', false], ['(())', true]].forEach(([s, w]) => eq('valid ' + s, run('stack', 0, { s }).result, w));
// queue
eq('queue', run('queue', 0).result, [2, 3, 4, 5, 6]);
// linked list
eq('reverse', run('linked-list', 0).result, [4, 3, 2, 1]);
eq('reverse 1', run('linked-list', 0, { vals: '7' }).result, [7]);
// binary search
const bsr = (a, t) => { const s = a.slice().sort((x, y) => x - y); return s.indexOf(t); };
[[23, 5], [2, 0], [91, 9], [7, -1], [100, -1]].forEach(([t, w]) => eq('bsearch ' + t, run('binary-search', 0, { target: String(t) }).result, w));
for (let k = 0; k < 200; k++) { const n = 1 + Math.floor(Math.random() * 14); const set = new Set(); while (set.size < n) set.add(Math.floor(Math.random() * 60)); const a = Array.from(set); const t = Math.floor(Math.random() * 60); const r = run('binary-search', 0, { nums: a.join(','), target: String(t) }).result; checks++; if (r !== bsr(a, t)) { fails++; console.log('FAIL bsearch random', a, t, r); break; } }
// recursion
eq('fact 5', run('recursion', 0, { n: '5' }).result, 120);
eq('fact 1', run('recursion', 0, { n: '1' }).result, 1);
[[1, 1], [2, 1], [6, 8], [10, 55], [15, 610]].forEach(([n, w]) => eq('fib ' + n, run('recursion', 1, { n: String(n) }).result.res, w));
eq('fib calls with memo n=6', run('recursion', 1, { n: '6' }).result.calls, 11);
// sorting
for (let k = 0; k < 200; k++) { const n = 1 + Math.floor(Math.random() * 10); const a = Array.from({ length: n }, () => Math.floor(Math.random() * 199) - 99); const r = run('sorting', 0, { nums: a.join(',') }).result; checks++; if (JSON.stringify(r) !== JSON.stringify(a.slice().sort((x, y) => x - y))) { fails++; console.log('FAIL sort', a, r); break; } }
// trees
eq('preorder', run('trees', 0).result, [1, 2, 4, 5, 3, 6]);
eq('level order', run('trees', 1).result, [[1], [2, 3], [4, 5, 6]]);
eq('preorder skewed', run('trees', 0, { tree: '1, None, 2, None, 3' }).result, [1, 2, 3]);
eq('level skewed', run('trees', 1, { tree: '1, None, 2, None, 3' }).result, [[1], [2], [3]]);
eq('level example 102', run('trees', 1, { tree: '3, 9, 20, null, null, 15, 7' }).result, [[3], [9, 20], [15, 7]]);
// bst
eq('bst search 7', run('bst', 0).result, true);
eq('bst search 5', run('bst', 0, { find: '5' }).result, false);
eq('bst search 14', run('bst', 0, { find: '14' }).result, true);
[['5, 3, 8, 1, 6, 7, 9', false], ['2, 1, 3', true], ['5, 1, 4, None, None, 3, 6', false], ['8, 3, 10, 1, 6, None, 14, None, None, 4, 7, 13', true], ['1, 1', false], ['5, 4, 6, None, None, 3, 7', false]].forEach(([t, w]) => eq('is_bst ' + t, run('bst', 1, { tree: t }).result, w));
// heap
for (let k = 0; k < 200; k++) {
  const n = 1 + Math.floor(Math.random() * 10); const a = Array.from({ length: n }, () => Math.floor(Math.random() * 100)); const p = Math.floor(Math.random() * (n + 1));
  const r = run('heap', 0, { vals: a.join(','), pops: String(p) }).result;
  const s = a.slice().sort((x, y) => x - y);
  checks++;
  const okHeap = r.heap.every((v, i) => (2 * i + 1 >= r.heap.length || v <= r.heap[2 * i + 1]) && (2 * i + 2 >= r.heap.length || v <= r.heap[2 * i + 2]));
  if (JSON.stringify(r.popped) !== JSON.stringify(s.slice(0, p)) || !okHeap || r.heap.length !== n - p) { fails++; console.log('FAIL heap', a, p, r); break; }
}
// bfs
eq('bfs default', run('graphs-bfs', 0).result, 8);
eq('bfs blocked', run('graphs-bfs', 0, { grid: 'S#\n#E' }).result, -1);
eq('bfs adjacent', run('graphs-bfs', 0, { grid: 'SE' }).result, 1);
eq('bfs same row', run('graphs-bfs', 0, { grid: 'S...E' }).result, 4);
// dfs islands
eq('islands default', run('graphs-dfs', 0).result, 4);
eq('islands leetcode 1', run('graphs-dfs', 0, { grid: '11110\n11010\n11000\n00000' }).result, 1);
eq('islands leetcode 2', run('graphs-dfs', 0, { grid: '11000\n11000\n00100\n00011' }).result, 3);
eq('islands none', run('graphs-dfs', 0, { grid: '000\n000' }).result, 0);
// dijkstra vs Floyd-Warshall
function fw(edges) { const nodes = Array.from(new Set(edges.flatMap(e => [e[0], e[1]]))); const d = {}; nodes.forEach(a => { d[a] = {}; nodes.forEach(b => { d[a][b] = a === b ? 0 : Infinity; }); }); edges.forEach(([a, b, w]) => { d[a][b] = Math.min(d[a][b], w); d[b][a] = Math.min(d[b][a], w); }); nodes.forEach(k => nodes.forEach(i => nodes.forEach(j => { if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j]; }))); return d; }
{ const r = run('dijkstra', 0).result; eq('dijkstra default', r, { A: 0, B: 3, C: 2, D: 8, E: 10, F: 13 }); }
for (let k = 0; k < 150; k++) {
  const letters = 'ABCDEFGH'.slice(0, 2 + Math.floor(Math.random() * 7));
  const m = 1 + Math.floor(Math.random() * 14); const edges = [];
  for (let e = 0; e < m; e++) { const a = letters[Math.floor(Math.random() * letters.length)]; let b = a; while (b === a) b = letters[Math.floor(Math.random() * letters.length)]; edges.push([a, b, Math.floor(Math.random() * 20)]); }
  const start = edges[0][0];
  const r = run('dijkstra', 0, { edges: edges.map(e => e.join(' ')).join(', '), start }).result;
  const ref = fw(edges)[start]; const want = {}; Object.keys(ref).forEach(n => { if (ref[n] < Infinity) want[n] = ref[n]; });
  const got = {}; Object.keys(r).sort().forEach(n => { got[n] = r[n]; }); const w2 = {}; Object.keys(want).sort().forEach(n => { w2[n] = want[n]; });
  checks++;
  if (JSON.stringify(got) !== JSON.stringify(w2)) { fails++; console.log('FAIL dijkstra', edges, start, got, w2); break; }
}
// intervals
eq('merge default', run('intervals', 0).result, [[1, 6], [8, 10], [15, 20]]);
eq('merge inside', run('intervals', 0, { iv: '1-10, 2-3' }).result, [[1, 10]]);
eq('merge touching', run('intervals', 0, { iv: '1-4, 4-5' }).result, [[1, 5]]);
// backtracking
{ const r = run('backtracking', 0).result; eq('subsets', r, [[1, 2, 3], [1, 2], [1, 3], [1], [2, 3], [2], [3], []]); }
eq('subsets 4 count', run('backtracking', 0, { nums: '1,2,3,4' }).result.length, 16);
// dp
[['1,2,5', 11, 3], ['2', 3, -1], ['1', 0, 0], ['1,3,4', 6, 2], ['2,5,10,1', 20, 2], ['5', 20, 4], ['3,7', 11, -1]].forEach(([c, a, w]) => eq('coin ' + c + ' ' + a, run('dp', 0, { coins: c, amount: String(a) }).result, w));
[[1, 1], [2, 2], [3, 3], [5, 8], [6, 13], [15, 987]].forEach(([n, w]) => eq('climb ' + n, run('dp', 1, { n: String(n) }).result, w));

// bad input gives a plain UserError, never a crash
const badCases = [['python-basics', 0, { nums: 'a, b' }], ['python-basics', 0, { nums: '' }], ['arrays', 0, { at: '99' }], ['strings', 0, { s: 'ab1' }], ['hashing', 0, { keys: 'a, b, c, d, e, f, g, h, i' }], ['hashing', 1, { nums: '1' }],
  ['two-pointers', 1, { s: '' }], ['sliding-window', 0, { s: 'x'.repeat(30) }], ['stack', 0, { s: '(a)' }], ['linked-list', 0, { vals: '1,2,3,4,5,6,7,8' }], ['binary-search', 0, { target: 'x' }],
  ['recursion', 0, { n: '50' }], ['sorting', 0, { nums: '1.5' }], ['trees', 0, { tree: 'None, 1' }], ['trees', 0, { tree: '' }], ['bst', 1, { tree: '1, 2, y' }], ['heap', 0, { pops: '20' }],
  ['graphs-bfs', 0, { grid: 'S..\n..' }], ['graphs-bfs', 0, { grid: '...\n..E' }], ['graphs-dfs', 0, { grid: '012' }], ['dijkstra', 0, { edges: 'A A 3' }], ['dijkstra', 0, { start: 'Z' }], ['dijkstra', 0, { edges: 'A B -1' }],
  ['intervals', 0, { iv: '5-1' }], ['intervals', 0, { iv: '1-99' }], ['backtracking', 0, { nums: '1,2,3,4,5' }], ['dp', 0, { amount: '100' }], ['trees', 0, { tree: '1, None, None, 2' }]];
badCases.forEach(([id, k, v]) => { checks++; try { run(id, k, v); fails++; console.log('FAIL expected UserError', id, k, v); } catch (e) { if (!(e instanceof UserError)) { fails++; console.log('FAIL wrong error', id, k, v, e.message); } } });

console.log('\n' + checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
