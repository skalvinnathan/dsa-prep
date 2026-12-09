/* ---------- lessons part 3 ---------- */
lesson({
  id: 'graphs-bfs', title: 'Graphs: breadth-first search', short: 'Graph BFS',
  what: 'BFS explores in rings: first everything 1 step away, then 2 steps, and so on. The first time it reaches a place is the shortest way there.',
  life: 'A drop of ink on paper spreading out evenly in every direction.',
  demos: [{
    name: 'Shortest path in a grid',
    inputs: [{ id: 'grid', label: 'Grid (S start, E end, # wall, . open)', type: 'area', def: 'S..#.\n.#...\n.#.#.\n...#.\n##..E' }],
    parse(v) {
      const g = parseGrid(v.grid, { chars: 'SE#.', max: 8 });
      let s = null, e = null;
      g.forEach((row, r) => row.split('').forEach((ch, c) => { if (ch === 'S') { if (s) throw new UserError('Use only one S.'); s = [r, c]; } if (ch === 'E') { if (e) throw new UserError('Use only one E.'); e = [r, c]; } }));
      if (!s || !e) throw new UserError('The grid needs one S (start) and one E (end).');
      return { g, s, e };
    },
    code: a => [
      'from collections import deque',
      '',
      'def shortest_path(grid, start, end):',
      '    rows, cols = len(grid), len(grid[0])',
      '    q = deque([(start, 0)])          # (cell, distance)',
      '    seen = {start}',
      '    while q:',
      '        (r, c), dist = q.popleft()',
      '        if (r, c) == end:',
      '            return dist              # first arrival = shortest',
      '        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):',
      '            nr, nc = r + dr, c + dc',
      '            if (0 <= nr < rows and 0 <= nc < cols',
      '                    and grid[nr][nc] != "#" and (nr, nc) not in seen):',
      '                seen.add((nr, nc))',
      '                q.append(((nr, nc), dist + 1))',
      '    return -1                        # end cannot be reached',
      '',
      'grid = ['
    ].concat(a.g.map(r => '    "' + r + '",')).concat([
      ']',
      'print(shortest_path(grid, (' + a.s.join(', ') + '), (' + a.e.join(', ') + ')))'
    ]).join('\n'),
    trace(a, R) {
      const g = a.g, rows = g.length, cols = g[0].length;
      const K = (r, c) => r + ',' + c;
      const dist = {}, parent = {}, seen = new Set(), done = new Set();
      const q = [[a.s[0], a.s[1], 0]];
      seen.add(K(a.s[0], a.s[1])); dist[K(a.s[0], a.s[1])] = 0;
      const P = (cur, extra) => {
        const cls = {};
        seen.forEach(k => { cls[k] = 'q'; });
        done.forEach(k => { cls[k] = 'seen'; });
        if (cur) cls[cur] = 'on';
        Object.assign(cls, extra || {});
        const text = {};
        Object.keys(dist).forEach(k => { text[k] = String(dist[k]); });
        return [{ t: 'grid', name: 'grid (number = steps from S)', g: g.map(r => r.split('')), cls, text }, A('q (front on the left)', q.map(([r, c, d]) => '(' + r + ',' + c + ')'), { noidx: true, cls: allCls(q.length, 'q') })];
      };
      R.add('q = deque([(start', 'Start at S (' + a.s.join(',') + '), distance 0. The queue holds cells to visit, nearest first.', P(null));
      while (q.length) {
        const [r, c, d] = q.shift();
        const k = K(r, c);
        done.add(k);
        R.add('(r, c), dist = q.popleft()', 'Take (' + r + ',' + c + ') from the front. It is ' + d + ' step' + (d === 1 ? '' : 's') + ' from S.', P(k));
        if (r === a.e[0] && c === a.e[1]) {
          const path = {};
          for (let x = k; x; x = parent[x]) path[x] = 'ok';
          R.add('# first arrival', 'This is E. BFS reaches cells in order of distance, so ' + d + ' is the shortest. Green: one shortest path.', P(null, path).concat([OUT('returns', d)]));
          return d;
        }
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc, nk = K(nr, nc);
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] !== '#' && !seen.has(nk)) {
            seen.add(nk); dist[nk] = d + 1; parent[nk] = k; q.push([nr, nc, d + 1]);
            R.add('q.append(((nr', '(' + nr + ',' + nc + ') is open and new. Mark it seen, distance ' + (d + 1) + ', add to the back of the queue.', P(k, { [nk]: 'ok' }));
          }
        }
      }
      R.add('# end cannot', 'The queue is empty and E was never reached: walls block the way. Return -1.', P(null).concat([OUT('returns', -1)]));
      return -1;
    }
  }],
  cost: [['Time', 'O(V + E): each place and each connection once. A grid: O(rows × cols).'], ['Space', 'O(V) for seen and the queue.']],
  use: '"Shortest path" or "fewest steps" when every step costs the same. Also "spread level by level" (rotting oranges, word ladder).',
  problems: ['Shortest Path in Binary Matrix (LeetCode 1091)', 'Rotting Oranges (LeetCode 994)', 'Word Ladder (LeetCode 127)'],
  mistakes: ['Marking a cell seen when you pop it instead of when you push it: the same cell enters the queue many times.',
    'Using DFS for shortest path. DFS finds a path, not the shortest one.',
    'Mixing up rows and columns in the bounds check.']
});

lesson({
  id: 'graphs-dfs', title: 'Graphs: depth-first search', short: 'Graph DFS',
  what: 'DFS goes as deep as it can along one path, then backs up and tries the next way.',
  life: 'Exploring a cave with a rope: follow one tunnel to its end, walk back to the last fork, try the next tunnel.',
  demos: [{
    name: 'Number of islands',
    inputs: [{ id: 'grid', label: 'Grid (1 land, 0 water)', type: 'area', def: '11000\n11010\n00100\n00011' }],
    parse: v => ({ g: parseGrid(v.grid, { chars: '01', max: 8 }) }),
    code: a => [
      'def num_islands(grid):',
      '    rows, cols = len(grid), len(grid[0])',
      '',
      '    def sink(r, c):',
      '        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != "1":',
      '            return                   # water or outside: stop',
      '        grid[r][c] = "0"             # mark as visited',
      '        sink(r + 1, c)               # down',
      '        sink(r - 1, c)               # up',
      '        sink(r, c + 1)               # right',
      '        sink(r, c - 1)               # left',
      '',
      '    count = 0',
      '    for r in range(rows):',
      '        for c in range(cols):',
      '            if grid[r][c] == "1":',
      '                count += 1           # a new island',
      '                sink(r, c)           # sink all of it',
      '    return count',
      '',
      'grid = [list(row) for row in ' + pyc(a.g) + ']',
      'print(num_islands(grid))'
    ].join('\n'),
    trace(a, R) {
      const g = a.g.map(r => r.split(''));
      const rows = g.length, cols = g[0].length;
      const K = (r, c) => r + ',' + c;
      const sunk = {}, frames = [];
      let count = 0;
      const P = (cur, extra) => {
        const cls = {};
        g.forEach((row, r) => row.forEach((ch, c) => { if (ch === '1') cls[K(r, c)] = 'land'; }));
        Object.assign(cls, sunk);
        if (cur) cls[cur] = 'on';
        return [{ t: 'grid', name: 'grid', g: g.map(r => r.slice()), cls }, ST('call stack (top = running now)', frames.slice().reverse(), frames.length ? { 0: 'on' } : {}), V({ count })].concat(extra || []);
      };
      R.add('count = 0', 'Brown cells are land. Scan every cell. Each new piece of land starts a new island.', P(null));
      const dirs = [[1, 0, 'sink(r + 1, c)', 'down'], [-1, 0, 'sink(r - 1, c)', 'up'], [0, 1, 'sink(r, c + 1)', 'right'], [0, -1, 'sink(r, c - 1)', 'left']];
      function sink(r, c) {
        frames.push('sink(' + r + ',' + c + ')');
        g[r][c] = '0'; sunk[K(r, c)] = 'ok';
        R.add('# mark as visited', '(' + r + ',' + c + ') is land. Mark it "0" so it is never counted again.', P(K(r, c)));
        for (const [dr, dc, anchor, word] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === '1') {
            R.add(anchor, 'Look ' + word + ': (' + nr + ',' + nc + ') is land too. Go there; the stack grows.', P(K(r, c)));
            sink(nr, nc);
            R.add(anchor, 'Back at (' + r + ',' + c + '). Keep looking in the other directions.', P(K(r, c)));
          }
        }
        frames.pop();
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (g[r][c] === '1') {
            count++;
            R.add('# a new island', '(' + r + ',' + c + ') is land we have not seen. Island ' + count + '.', P(K(r, c)));
            R.add('# sink all of it', 'DFS from here marks the whole island.', P(K(r, c)));
            sink(r, c);
            R.add('# sink all of it', 'Island ' + count + ' is fully marked. Continue the scan.', P(null));
          }
        }
      }
      R.add('return count', 'Every cell scanned: ' + count + ' island' + (count === 1 ? '' : 's') + '. Each cell is visited a few times at most: O(rows × cols).', P(null, [OUT('returns', count)]));
      return count;
    }
  }],
  cost: [['Time', 'O(V + E). A grid: O(rows × cols).'], ['Space', 'O(V) for the stack in the worst case (one long snake of land).']],
  use: '"Count groups", "is there a path", "connected parts", cycles, topological order (course schedule). Recursion is shortest to write; use your own stack if the input can be huge.',
  problems: ['Number of Islands (LeetCode 200)', 'Max Area of Island (LeetCode 695)', 'Course Schedule (LeetCode 207)', 'Clone Graph (LeetCode 133)'],
  mistakes: ['Forgetting to mark a cell before going deeper: you loop forever between two cells.',
    'Grid of strings: grid[r][c] = "0" fails on a str row. Make rows into lists first.',
    'Python recursion limit (about 1000) on a big grid. Use an explicit stack list.']
});

const DEF_EDGES = 'A B 4, A C 2, B C 1, B D 5, C D 8, C E 10, D E 2, D F 6, E F 3';
const DEF_POS = { A: [0.07, 0.5], B: [0.34, 0.14], C: [0.34, 0.86], D: [0.66, 0.14], E: [0.66, 0.86], F: [0.93, 0.5] };
lesson({
  id: 'dijkstra', title: 'Dijkstra: cheapest path', short: 'Dijkstra',
  what: 'Like BFS, but roads have different lengths. Always finish the closest unfinished place next, using a heap.',
  life: 'A sat-nav: it grows the area it knows from home outward, always by the nearest next junction.',
  demos: [{
    name: 'Distances from A',
    inputs: [
      { id: 'edges', label: 'Roads: "from to length"', type: 'area', def: DEF_EDGES.split(', ').join('\n') },
      { id: 'start', label: 'Start', def: 'A' }
    ],
    parse(v) {
      const parts = String(v.edges || '').split(/[,\n;]+/).map(x => x.trim()).filter(Boolean);
      if (!parts.length) throw new UserError('Type at least one road, like: A B 4');
      if (parts.length > 14) throw new UserError('Use at most 14 roads so the drawing stays readable.');
      const edges = parts.map(p => {
        const m = /^([A-Ha-h])[\s-]+([A-Ha-h])\s+(\d+)$/.exec(p);
        if (!m) throw new UserError('"' + p + '" should look like: A B 4 (places A to H, whole-number length).');
        const x = m[1].toUpperCase(), y = m[2].toUpperCase(), w = Number(m[3]);
        if (x === y) throw new UserError('"' + p + '": a road must join two different places.');
        if (w > 99) throw new UserError('Keep lengths between 0 and 99.');
        return [x, y, w];
      });
      const nodes = Array.from(new Set(edges.flatMap(e => [e[0], e[1]]))).sort();
      const start = String(v.start || '').trim().toUpperCase();
      if (!nodes.includes(start)) throw new UserError('Start must be one of: ' + nodes.join(', ') + '.');
      return { edges, nodes, start };
    },
    code: a => {
      const ed = a.edges.map(([x, y, w]) => '("' + x + '", "' + y + '", ' + w + ')');
      const rows = [];
      for (let i = 0; i < ed.length; i += 3) rows.push(ed.slice(i, i + 3).join(', '));
      return [
        'import heapq',
        '',
        'def dijkstra(graph, start):',
        '    dist = {start: 0}',
        '    pq = [(0, start)]                        # (distance, place)',
        '    while pq:',
        '        d, node = heapq.heappop(pq)          # closest place first',
        '        if d > dist[node]:',
        '            continue                         # old entry: skip',
        '        for nxt, w in graph[node]:',
        '            nd = d + w',
        '            if nd < dist.get(nxt, float("inf")):',
        '                dist[nxt] = nd               # shorter way found',
        '                heapq.heappush(pq, (nd, nxt))',
        '    return dist',
        ''
      ].concat(rows.map((r, i) => (i === 0 ? 'edges = [' : '         ') + r + (i === rows.length - 1 ? ']' : ','))).concat([
        'graph = {}',
        'for a, b, w in edges:                        # roads go both ways',
        '    graph.setdefault(a, []).append((b, w))',
        '    graph.setdefault(b, []).append((a, w))',
        'print(dijkstra(graph, "' + a.start + '"))'
      ]).join('\n');
    },
    trace(a, R) {
      const adj = {};
      a.nodes.forEach(n => { adj[n] = []; });
      a.edges.forEach(([x, y, w]) => { adj[x].push([y, w]); adj[y].push([x, w]); });
      const useDef = a.nodes.join('') === 'ABCDEF';
      const N = a.nodes.length;
      const posOf = {};
      a.nodes.forEach((n, i) => {
        if (useDef) posOf[n] = DEF_POS[n];
        else { const ang = Math.PI + (2 * Math.PI * i) / N; posOf[n] = [0.5 + 0.42 * Math.cos(ang), 0.5 + 0.38 * Math.sin(ang)]; }
      });
      const dist = { [a.start]: 0 };
      let pq = [[0, a.start]];
      const done = new Set();
      const sortPq = () => pq.sort((x, y) => x[0] - y[0] || (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0));
      const P = (cur, ek, nb, nbCls, extra) => {
        const cls = {};
        done.forEach(n => { cls[n] = 'ok'; });
        if (nb) cls[nb] = nbCls || 'q';
        if (cur) cls[cur] = 'on';
        const tag = {};
        a.nodes.forEach(n => { tag[n] = n in dist ? String(dist[n]) : INFS; });
        sortPq();
        return [
          { t: 'graph', name: 'map (number under a place = best distance so far)', nodes: a.nodes.map(n => ({ id: n, x: posOf[n][0], y: posOf[n][1] })), edges: a.edges.map(([x, y, w]) => ({ a: x, b: y, w })), cls, ecls: ek ? { [ek]: 'on' } : {}, tag },
          { t: 'table', name: 'dist', head: ['place'].concat(a.nodes), rows: [['dist'].concat(a.nodes.map(n => (n in dist ? dist[n] : INFS))), ['done'].concat(a.nodes.map(n => (done.has(n) ? 'yes' : '')))], cls: Object.assign({}, ...a.nodes.map((n, i) => ({ ['0,' + (i + 1)]: n === cur ? 'on' : n === nb ? (nbCls || 'q') : done.has(n) ? 'ok' : '' }))) },
          A('pq (shown smallest first)', pq.map(([d, n]) => '(' + d + ', ' + n + ')'), { noidx: true })
        ].concat(extra || []);
      };
      R.add('dist = {start', 'Start at ' + a.start + ': distance 0. Every other place is unknown (∞).', P(a.start));
      while (pq.length) {
        sortPq();
        const [d, node] = pq.shift();
        R.add('# closest place', 'Pop (' + d + ', ' + node + '): ' + node + ' is the closest place in the queue.', P(node));
        if (d > dist[node]) {
          R.add('# old entry', 'Old entry: we already reached ' + node + ' with ' + dist[node] + '. Skip it.', P(node));
          continue;
        }
        done.add(node);
        for (const [nx, w] of adj[node]) {
          const nd = d + w;
          const ek = node + '-' + nx;
          if (nx in dist ? nd < dist[nx] : true) {
            const old = nx in dist ? String(dist[nx]) : INFS;
            dist[nx] = nd; pq.push([nd, nx]);
            R.add('# shorter way', node + ' → ' + nx + ': ' + d + ' + ' + w + ' = ' + nd + ', better than ' + old + '. Update ' + nx + ' and push (' + nd + ', ' + nx + ').', P(node, ek, nx, 'q'));
          } else {
            R.add('if nd < dist.get', node + ' → ' + nx + ': ' + d + ' + ' + w + ' = ' + nd + '. Not better than ' + dist[nx] + '. Skip.', P(node, ek, nx, 'bad'));
          }
        }
      }
      const res = a.nodes.filter(n => n in dist).map(n => n + ': ' + dist[n]).join(', ');
      R.add('return dist', 'The queue is empty. Final distances: ' + res + '.' + (a.nodes.some(n => !(n in dist)) ? ' Places never reached are missing from dist.' : ''), P(null));
      return dist;
    }
  }],
  cost: [['Time', 'O((V + E) log V) with a heap.'], ['Space', 'O(V + E).'], ['Rule', 'lengths must not be negative.']],
  use: '"Cheapest", "fastest", "minimum cost" path when steps have different costs. If every step costs 1, plain BFS is enough.',
  problems: ['Network Delay Time (LeetCode 743)', 'Path With Minimum Effort (LeetCode 1631)', 'Cheapest Flights Within K Stops (LeetCode 787)'],
  mistakes: ['Forgetting the "old entry: skip" check. Still correct, but slower.',
    'Marking a place done when you push it. It is final only when you pop it.',
    'Using it with negative lengths: the answer can be wrong.']
});

lesson({
  id: 'intervals', title: 'Intervals', short: 'Intervals',
  what: 'Intervals are [start, end] pairs. Sort by start, then walk once and join the ones that overlap.',
  life: 'Meeting times in a calendar: overlapping meetings melt into one busy block.',
  demos: [{
    name: 'Merge intervals',
    inputs: [{ id: 'iv', label: 'Intervals as start-end', def: '8-10, 1-3, 2-6, 15-18, 17-20' }],
    parse(v) {
      const t = tokens(v.iv);
      if (!t.length) throw new UserError('Type intervals like 1-3, 2-6.');
      if (t.length > 8) throw new UserError('Use at most 8 intervals.');
      return { list: t.map(x => {
        const m = /^(\d+)-(\d+)$/.exec(x);
        if (!m) throw new UserError('"' + x + '" should look like 2-6.');
        const s = Number(m[1]), e = Number(m[2]);
        if (s > e) throw new UserError('"' + x + '": the start must not be after the end.');
        if (e > 40) throw new UserError('Keep numbers from 0 to 40.');
        return [s, e];
      }) };
    },
    code: a => [
      'def merge(intervals):',
      '    intervals.sort(key=lambda iv: iv[0])     # sort by start',
      '    merged = []',
      '    for start, end in intervals:',
      '        if merged and start <= merged[-1][1]:',
      '            merged[-1][1] = max(merged[-1][1], end)   # overlap: stretch',
      '        else:',
      '            merged.append([start, end])               # gap: new block',
      '    return merged',
      '',
      'print(merge(' + pyr(a.list) + '))'
    ].join('\n'),
    trace(a, R) {
      let list = a.list.map(x => x.slice());
      const merged = [];
      const max = Math.max(10, Math.max.apply(null, list.map(x => x[1])));
      const P = (cur, mc, extra) => [{ t: 'ivals', name: 'number line', min: 0, max, rows: list.map((x, i) => ({ label: '[' + x[0] + ', ' + x[1] + ']', bars: [{ s: x[0], e: x[1], cls: i === cur ? 'on' : cur != null && i < cur ? 'dim' : '' }] })).concat([{ label: 'merged', bars: merged.map((m, j) => ({ s: m[0], e: m[1], cls: j === merged.length - 1 && mc ? mc : 'ok' })) }]) }, OUT('merged', pyr(merged))].concat(extra || []);
      R.add('print(merge', 'Each bar is one interval on the number line.', P(null));
      list = list.slice().sort((x, y) => x[0] - y[0]);
      R.add('# sort by start', 'Sort by start. Now intervals that can overlap sit next to each other.', P(null));
      R.add('merged = []', 'merged will hold the joined blocks.', P(null));
      list.forEach(([s, e], i) => {
        R.add('for start, end', 'Next: [' + s + ', ' + e + '].', P(i));
        const lastB = merged[merged.length - 1];
        if (lastB && s <= lastB[1]) {
          const oldEnd = lastB[1];
          lastB[1] = Math.max(lastB[1], e);
          R.add('# overlap', s + ' <= ' + oldEnd + ' (end of the last block): they overlap. ' + (lastB[1] > oldEnd ? 'Stretch the block to ' + lastB[1] + '.' : 'It fits inside; the block stays.'), P(i, 'on'));
        } else {
          merged.push([s, e]);
          R.add('# gap', lastB ? s + ' > ' + lastB[1] + ': a gap. Start a new block [' + s + ', ' + e + '].' : 'Nothing merged yet. Start the first block [' + s + ', ' + e + '].', P(i, 'on'));
        }
      });
      R.add('return merged', 'Result: ' + pyr(merged) + '. Sorting is O(n log n); the walk is O(n).', P(list.length));
      return merged;
    }
  }],
  cost: [['Time', 'O(n log n) for the sort, then O(n).'], ['Space', 'O(n) for the result.']],
  use: 'Meetings, bookings, ranges, "minimum rooms", "remove the fewest to stop overlaps". First question to ask: do touching ends ([1,2] and [2,3]) count as overlap?',
  problems: ['Merge Intervals (LeetCode 56)', 'Insert Interval (LeetCode 57)', 'Non-overlapping Intervals (LeetCode 435)', 'Meeting Rooms II (LeetCode 253)'],
  mistakes: ['Forgetting to sort first.',
    'Setting the end to the new end instead of max(old end, new end): [1,10] and [2,3] must stay [1,10].',
    'Not asking whether touching ends overlap (< or <=).']
});

lesson({
  id: 'backtracking', title: 'Backtracking', short: 'Backtracking',
  what: 'Build an answer one choice at a time. Go deeper, and when you come back, undo the choice and try the next one.',
  life: 'Trying outfits: pick a shirt, try trousers with it, take them off, try the next trousers.',
  demos: [{
    name: 'All subsets: choose, go deeper, undo',
    inputs: [{ id: 'nums', label: 'nums (up to 4)', def: '1, 2, 3' }],
    parse: v => ({ nums: parseNums(v.nums, { max: 4, lo: 0, hi: 9 }) }),
    code: a => [
      'def subsets(nums):',
      '    result = []',
      '    path = []',
      '',
      '    def go(i):',
      '        if i == len(nums):',
      '            result.append(path[:])   # a full set of choices: save a copy',
      '            return',
      '        path.append(nums[i])         # choose: take nums[i]',
      '        go(i + 1)                    # go deeper',
      '        path.pop()                   # undo the choice',
      '        go(i + 1)                    # skip nums[i], go deeper',
      '',
      '    go(0)',
      '    return result',
      '',
      'print(subsets(' + pyc(a.nums) + '))'
    ].join('\n'),
    trace(a, R) {
      const nums = a.nums, n = nums.length;
      const result = [], path = [];
      const nodes = {}, status = {}, elab = {}, pos = {};
      const lab = p => '[' + p.join(',') + ']';
      const addNode = (id, label) => { nodes[id] = { v: label, l: null, r: null }; const d = Math.floor(Math.log2(id)); pos[id] = [(id - Math.pow(2, d) + 0.5) / Math.pow(2, d), d]; };
      const P = cur => [{ t: 'tree', name: 'decision tree (left = take, right = skip)', nodes: clone(nodes), root: 1, pos, w: Math.max(320, Math.pow(2, n) * 96), cls: Object.assign({}, status, cur != null ? { [cur]: 'on' } : {}), elab }, A('path', path), M('result', result.map(r => [pyr(r)]))];
      addNode(1, '[]');
      R.add('go(0)', 'Start with an empty path. For each number we ask one question: take it or skip it?', P(1));
      function go(i, id) {
        R.add('if i == len(nums)', i < n ? 'go(' + i + '): path is ' + pyr(path) + '. Decide about ' + nums[i] + '.' : 'go(' + i + '): every number is decided.', P(id));
        if (i === n) {
          result.push(path.slice()); status[id] = 'ok';
          R.add('# a full set', 'Save a copy of the path: ' + pyr(path) + '. Then go back up.', P(id));
          return;
        }
        path.push(nums[i]);
        const L = 2 * id; addNode(L, lab(path)); nodes[id].l = L; elab[L] = 'take ' + nums[i];
        R.add('# choose', 'Choose: take ' + nums[i] + '. path = ' + pyr(path) + '. Go deeper.', P(L));
        go(i + 1, L);
        path.pop();
        R.add('# undo', 'Back in go(' + i + '). Undo: remove ' + nums[i] + '. path = ' + pyr(path) + '.', P(id));
        const Rr = 2 * id + 1; addNode(Rr, lab(path)); nodes[id].r = Rr; elab[Rr] = 'skip ' + nums[i];
        R.add('# skip nums', 'Now the other choice: skip ' + nums[i] + '. Go deeper.', P(Rr));
        go(i + 1, Rr);
        status[id] = 'seen';
      }
      go(0, 1);
      R.add('return result', 'Done: ' + result.length + ' subsets (2^' + n + '). Every leaf of the tree is one answer.', P(null));
      return result;
    }
  }],
  cost: [['Subsets', 'O(2^n × n): 2^n answers, each copied.'], ['Permutations', 'O(n! × n).'], ['Space', 'O(n) for the path, plus the output.']],
  use: '"All combinations / permutations / subsets", "all ways to", puzzles (N-Queens, Sudoku, word search). Small n (up to about 15 to 20) is the hint.',
  problems: ['Subsets (LeetCode 78)', 'Permutations (LeetCode 46)', 'Combination Sum (LeetCode 39)', 'Word Search (LeetCode 79)'],
  mistakes: ['result.append(path) instead of path[:]: every saved answer is the same list, and it ends empty.',
    'Forgetting to undo (path.pop()) after the deeper call.',
    'Not cutting dead branches early (for example, when a sum already passed the target).']
});

lesson({
  id: 'dp', title: 'Dynamic programming', short: 'DP',
  what: 'Solve small versions first, write each answer in a table, and build bigger answers from smaller ones.',
  life: 'Climbing stairs and writing on each step how many ways lead there, so you never count again.',
  demos: [{
    name: 'Coin change table',
    inputs: [
      { id: 'coins', label: 'coins', def: '1, 2, 5' },
      { id: 'amount', label: 'amount', def: '11' }
    ],
    parse: v => ({ coins: parseNums(v.coins, { max: 4, lo: 1, hi: 20 }), amount: parseNum(v.amount, 0, 20, 'amount') }),
    code: a => [
      'def coin_change(coins, amount):',
      '    INF = float("inf")',
      '    dp = [0] + [INF] * amount        # dp[a] = fewest coins to make a',
      '    for a in range(1, amount + 1):',
      '        for c in coins:',
      '            if c <= a and dp[a - c] + 1 < dp[a]:',
      '                dp[a] = dp[a - c] + 1        # use coin c last',
      '    return dp[amount] if dp[amount] != INF else -1',
      '',
      'print(coin_change(' + pyc(a.coins) + ', ' + a.amount + '))'
    ].join('\n'),
    trace(a, R) {
      const A_ = a.amount, coins = a.coins;
      const dp = [0].concat(new Array(A_).fill(Infinity));
      const P = (cur, src, cc, curCls, extra) => {
        const cls = {};
        if (src != null) cls['0,' + (src + 1)] = 'q';
        if (cur != null) cls['0,' + (cur + 1)] = curCls || 'on';
        return [{ t: 'table', name: 'dp table', head: ['a'].concat(dp.map((_, i) => i)), rows: [['dp[a]'].concat(dp.map(showInf))], cls }, A('coins', coins, { ptr: cc != null ? { c: cc } : {}, cls: cc != null ? { [cc]: 'on' } : {} })].concat(extra || []);
      };
      R.add('dp = [0]', 'dp[a] = fewest coins that make amount a. dp[0] = 0. Others start at ∞ (not possible yet).', P(0, null, null, 'ok'));
      for (let am = 1; am <= A_; am++) {
        coins.forEach((c, ci) => {
          if (c > am) { R.add('if c <= a', 'a = ' + am + ', coin ' + c + ': too big for ' + am + '. Skip.', P(am, null, ci)); return; }
          const cand = dp[am - c] + 1;
          if (cand < dp[am]) {
            R.add('if c <= a', 'a = ' + am + ', coin ' + c + ': dp[' + (am - c) + '] + 1 = ' + showInf(cand) + ', better than ' + showInf(dp[am]) + '.', P(am, am - c, ci));
            dp[am] = cand;
            R.add('# use coin c last', 'dp[' + am + '] = ' + cand + ': make ' + (am - c) + ' the best way, then add one ' + c + '.', P(am, am - c, ci, 'ok'));
          } else {
            R.add('if c <= a', 'a = ' + am + ', coin ' + c + ': dp[' + (am - c) + '] + 1 = ' + showInf(cand) + ', not better than ' + showInf(dp[am]) + '. Keep it.', P(am, am - c, ci));
          }
        });
      }
      const res = dp[A_] === Infinity ? -1 : dp[A_];
      R.add('return dp[amount]', res === -1 ? 'dp[' + A_ + '] is still ∞: the amount cannot be made. Return -1.' : 'dp[' + A_ + '] = ' + res + ' coins. Table size × coins: O(amount × coins).', P(A_, null, null, res === -1 ? 'bad' : 'ok', [OUT('returns', res)]));
      return res;
    }
  }, {
    name: 'Climbing stairs',
    inputs: [{ id: 'n', label: 'stairs n', def: '6' }],
    parse: v => ({ n: parseNum(v.n, 1, 15, 'n') }),
    code: a => [
      'def climb(n):                        # 1 or 2 stairs per step',
      '    ways = [0] * (n + 1)',
      '    ways[0] = 1                      # one way to stand still',
      '    for i in range(1, n + 1):',
      '        ways[i] = ways[i - 1]        # last step was 1 stair',
      '        if i >= 2:',
      '            ways[i] += ways[i - 2]   # or last step was 2 stairs',
      '    return ways[n]',
      '',
      'print(climb(' + a.n + '))'
    ].join('\n'),
    trace(a, R) {
      const n = a.n, ways = new Array(n + 1).fill(0);
      const P = (c, extra) => [A('ways', ways, { cls: c || {} })].concat(extra || []);
      ways[0] = 1;
      R.add('# one way', 'ways[i] = number of ways to reach stair i. ways[0] = 1: just stand there.', P({ 0: 'ok' }));
      for (let i = 1; i <= n; i++) {
        ways[i] = ways[i - 1];
        R.add('# last step was 1', 'Stair ' + i + ': arrive from stair ' + (i - 1) + ' with a 1-step: ' + ways[i - 1] + ' way' + (ways[i - 1] > 1 ? 's' : '') + '.', P({ [i]: 'on', [i - 1]: 'q' }));
        if (i >= 2) {
          ways[i] += ways[i - 2];
          R.add('# or last step', 'Or from stair ' + (i - 2) + ' with a 2-step: + ' + ways[i - 2] + '. ways[' + i + '] = ' + ways[i] + '.', P({ [i]: 'ok', [i - 2]: 'q' }));
        }
      }
      R.add('return ways[n]', ways[n] + ' ways to climb ' + n + ' stairs. Each stair is solved once from two smaller ones: O(n).', P({ [n]: 'ok' }, [OUT('returns', ways[n])]));
      return ways[n];
    }
  }],
  cost: [['Time', '(number of table cells) × (work per cell).'], ['Coin change', 'O(amount × coins) time, O(amount) space.'], ['Climbing stairs', 'O(n) time; O(1) space if you keep only the last two values.']],
  use: '"How many ways", "minimum / maximum cost", "can you reach", when a choice now changes what is possible later. Say the state ("dp[a] means..."), the start values, and the rule.',
  problems: ['Climbing Stairs (LeetCode 70)', 'Coin Change (LeetCode 322)', 'House Robber (LeetCode 198)', 'Longest Increasing Subsequence (LeetCode 300)'],
  mistakes: ['Not saying what dp[i] means before coding. Write it as a comment first.',
    'Wrong start values (dp[0]) or the wrong table size (amount + 1).',
    'Greedy instead of DP: for coins [1, 3, 4] and amount 6, "biggest first" gives 3 coins, DP gives 2 (3 + 3).']
});

lesson({
  id: 'interview-method', title: 'The interview method', short: 'Interview method',
  what: 'Six steps to run a 45-minute coding interview calmly, every time.',
  life: 'A pilot’s checklist: the same steps every flight, so nothing is forgotten under stress.',
  method: true,
  demos: [],
  cost: [],
  use: 'Every coding round. Practise the steps out loud with a timer, on a plain editor with no autocomplete.',
  problems: ['Two Sum (LeetCode 1): practise all six steps on an easy one', 'Merge Intervals (LeetCode 56)', 'Number of Islands (LeetCode 200)'],
  mistakes: ['Coding in silence. The interviewer grades how you think, so say it.',
    'Skipping the example and the edge cases, then finding the bug at minute 40.',
    'Polishing the brute force for 20 minutes. Say its cost, then move to the better idea.']
});
