/* ---------- lessons part 2 ---------- */
lesson({
  id: 'queue', title: 'Queue (deque)', short: 'Queue',
  what: 'A queue is first in, first out: join at the back, leave from the front.',
  life: 'A line at a ticket counter: the person who came first is served first.',
  demos: [{
    name: 'list.pop(0) vs deque.popleft()',
    inputs: [{ id: 'nums', label: 'People in line', def: '1, 2, 3, 4, 5' }],
    parse: v => ({ nums: parseNums(v.nums, { max: 8, lo: 0, hi: 99 }) }),
    code: a => [
      'from collections import deque',
      '',
      'line = ' + pyc(a.nums),
      'line.pop(0)          # slow: every item shifts left',
      'q = deque(' + pyc(a.nums) + ')',
      'q.popleft()          # fast: take the front, no shifting',
      'q.append(' + (Math.max.apply(null, a.nums) + 1) + ')          # join at the back',
      'while q:',
      '    x = q.popleft()  # serve in arrival order',
      '    print(x)'
    ].join('\n'),
    trace(a, R) {
      const line = a.nums.slice();
      R.add('line = ', 'A plain list used as a line of people.', [A('line', line)]);
      const first = line[0];
      R.add('# slow', 'pop(0) takes ' + first + ' from the front...', [A('line', line, { cls: { 0: 'bad' } })]);
      line[0] = '';
      let moves = 0;
      for (let j = 0; j < line.length - 1; j++) {
        line[j] = line[j + 1]; line[j + 1] = ''; moves++;
        R.add('# slow', '...then every item moves one box left: ' + line[j] + ' goes to index ' + j + '. (' + moves + ' move' + (moves > 1 ? 's' : '') + ')', [A('line', line, { cls: { [j]: 'on', [j + 1]: 'ghost' } })]);
      }
      line.pop();
      R.add('# slow', moves + ' moves for one pop(0). With 100,000 people that is 100,000 moves, every time: O(n).', [A('line', line), V({ moves })]);
      const q = a.nums.slice();
      const QP = (c, extra) => [A('q (deque)', q, { cls: c, noidx: true, ptr: q.length ? (q.length > 1 ? { front: 0, back: q.length - 1 } : { 'front/back': 0 }) : {} })].concat(extra || []);
      R.add('q = deque(', 'A deque (double-ended queue) is built to add and remove at both ends quickly.', QP());
      R.add('# fast', 'popleft() takes ' + q[0] + ' from the front. Nobody moves: O(1).', QP({ 0: 'bad' }));
      q.shift();
      R.add('# fast', 'The front is now ' + q[0] + '. One step.', QP({ 0: 'on' }));
      const nv = Math.max.apply(null, a.nums) + 1;
      q.push(nv);
      R.add('# join at the back', nv + ' joins at the back: O(1).', QP({ [q.length - 1]: 'ok' }));
      const printed = [];
      while (q.length) {
        R.add('while q:', 'The queue is not empty, so serve the next person.', QP({ 0: 'on' }, [OUT('printed', printed.join(' ') || '-')]));
        const x = q.shift();
        printed.push(x);
        R.add('x = q.popleft()', 'Serve ' + x + ', the one who waited longest.', QP({}, [V({ x }), OUT('printed', printed.join(' '))]));
      }
      R.add('while q:', 'The queue is empty. Everyone was served in arrival order.', QP({}, [OUT('printed', printed.join(' '))]));
      return printed;
    }
  }],
  cost: [['deque: append, popleft, appendleft, pop', 'O(1).'], ['list.pop(0), list.insert(0, x)', 'O(n): every item shifts.']],
  use: 'Breadth-first search, "process in arrival order", level by level, sliding window maximum (with a deque).',
  problems: ['Number of Recent Calls (LeetCode 933)', 'Implement Queue using Stacks (LeetCode 232)', 'Rotting Oranges (LeetCode 994)'],
  mistakes: ['Using list.pop(0) in BFS. It works, but it turns O(n) into O(n²).',
    'deque.pop() takes from the BACK. Use popleft() for a queue.',
    'Forgetting "from collections import deque".']
});

lesson({
  id: 'linked-list', title: 'Linked list', short: 'Linked list',
  what: 'Each node holds a value and an arrow (next) to the following node. The list is reached from its first node, the head.',
  life: 'A treasure hunt: each clue tells you where the next clue is. You cannot jump to clue 5; you follow the chain.',
  demos: [{
    name: 'Reverse a linked list',
    inputs: [{ id: 'vals', label: 'Values', def: '1, 2, 3, 4' }],
    parse: v => ({ vals: parseNums(v.vals, { max: 7, lo: 0, hi: 99 }) }),
    code: a => [
      'class Node:',
      '    def __init__(self, val, next=None):',
      '        self.val = val',
      '        self.next = next',
      '',
      'def reverse(head):',
      '    prev = None',
      '    curr = head',
      '    while curr:',
      '        nxt = curr.next      # 1. save the rest',
      '        curr.next = prev     # 2. turn the arrow back',
      '        prev = curr          # 3. step prev forward',
      '        curr = nxt           # 4. step curr forward',
      '    return prev              # the new head',
      '',
      'head = None',
      'for v in reversed(' + pyc(a.vals) + '):',
      '    head = Node(v, head)',
      'new_head = reverse(head)'
    ].join('\n'),
    trace(a, R) {
      const vals = a.vals, n = vals.length;
      const next = vals.map((_, i) => i + 1);
      let prev = -1, curr = 0, nxt = null;
      const name = i => (i < 0 || i >= n ? 'None' : String(vals[i]));
      const P = (cls, acls) => {
        const ptr = { prev, curr };
        if (nxt !== null) ptr.nxt = nxt;
        return [{ t: 'll', vals, next: next.slice(), ptr, cls: cls || {}, acls: acls || {} }];
      };
      R.add('new_head = reverse', 'The list ' + vals.join(' → ') + ' → None. We will turn every arrow around.', P({ 0: 'on' }));
      R.add('prev = None', 'prev starts at None: nothing is behind the first node yet.', P());
      R.add('curr = head', 'curr starts at the head, ' + vals[0] + '.', P({ 0: 'on' }));
      while (curr < n) {
        R.add('while curr:', 'curr is ' + vals[curr] + ', not None. Keep going.', P({ [curr]: 'on' }));
        nxt = next[curr];
        R.add('# 1.', 'Save nxt = ' + name(nxt) + '. Without it, the rest of the list would be lost.', P({ [curr]: 'on' }));
        next[curr] = prev;
        R.add('# 2.', 'Turn ' + vals[curr] + "'s arrow back to " + name(prev) + '.', P({ [curr]: 'on' }, { [curr]: 'on' }));
        prev = curr;
        R.add('# 3.', 'prev moves to ' + vals[prev] + '.', P({ [prev]: 'ok' }));
        curr = nxt;
        R.add('# 4.', 'curr moves to ' + name(curr) + '.', P(curr < n ? { [curr]: 'on' } : {}));
      }
      R.add('while curr:', 'curr is None. The loop ends.', P());
      const out = [];
      for (let i = prev; i >= 0 && i < n; i = next[i]) out.push(vals[i]);
      nxt = null;
      R.add('return prev', 'prev (' + vals[n - 1] + ') is the new head: ' + out.join(' → ') + ' → None. O(n) time, O(1) extra space.', P(allCls(n, 'ok')));
      return out;
    }
  }],
  cost: [['Go to the k-th node', 'O(k): follow k arrows.'], ['Insert or delete after a node you hold', 'O(1): change one or two arrows.'], ['Reverse', 'O(n) time, O(1) space.']],
  use: 'The problem gives you a ListNode. Draw boxes and arrows first. Common tools: a dummy head node, slow and fast pointers, reversing a part.',
  problems: ['Reverse Linked List (LeetCode 206)', 'Merge Two Sorted Lists (LeetCode 21)', 'Linked List Cycle (LeetCode 141)'],
  mistakes: ['Changing curr.next before saving it: the rest of the list is lost.',
    'Returning head instead of prev at the end: the old head is now the tail.',
    'Not handling an empty list (head is None) or a single node.']
});

lesson({
  id: 'binary-search', title: 'Binary search', short: 'Binary search',
  what: 'In a sorted list, look at the middle and throw away the half that cannot hold the answer. Repeat.',
  life: 'Guess a number from 1 to 100: "higher" or "lower" halves what is left, so 7 guesses are always enough.',
  demos: [{
    name: 'lo, mid, hi',
    inputs: [
      { id: 'nums', label: 'Sorted nums', def: '2, 5, 8, 12, 16, 23, 38, 56, 72, 91' },
      { id: 'target', label: 'target', def: '23' }
    ],
    parse(v) {
      const raw = parseNums(v.nums, { max: 14, lo: -99, hi: 999 });
      const nums = raw.slice().sort((x, y) => x - y);
      return { nums, sortedForYou: nums.join() !== raw.join(), target: parseNum(v.target, -99, 999, 'target') };
    },
    code: a => [
      'def binary_search(nums, target):',
      '    lo, hi = 0, len(nums) - 1',
      '    while lo <= hi:',
      '        mid = (lo + hi) // 2',
      '        if nums[mid] == target:',
      '            return mid',
      '        if nums[mid] < target:',
      '            lo = mid + 1     # answer is on the right',
      '        else:',
      '            hi = mid - 1     # answer is on the left',
      '    return -1',
      '',
      'print(binary_search(' + pyc(a.nums) + ', ' + a.target + '))'
    ].join('\n'),
    trace(a, R) {
      const nums = a.nums;
      let lo = 0, hi = nums.length - 1, mid = null, looks = 0;
      const P = (c, extra) => {
        const cls = fill(0, nums.length - 1, 'dim');
        if (lo <= hi) Object.assign(cls, fill(lo, hi, ''));
        Object.assign(cls, c || {});
        const ptr = {};
        if (lo < nums.length) ptr.lo = lo;
        if (hi >= 0) ptr.hi = hi;
        if (mid !== null) ptr.mid = mid;
        return [A('nums', nums, { cls, ptr }), V({ lo, hi, mid: mid === null ? '-' : mid, looks })].concat(extra || []);
      };
      R.add('lo, hi = 0', 'Search for ' + a.target + '. The answer, if it exists, is between lo and hi.' + (a.sortedForYou ? ' (Your list was sorted first.)' : ''), P());
      while (lo <= hi) {
        R.add('while lo <= hi', (hi - lo + 1) + ' item' + (hi > lo ? 's are' : ' is') + ' still possible.', P());
        mid = Math.floor((lo + hi) / 2); looks++;
        R.add('mid = (lo + hi)', 'mid = (' + lo + ' + ' + hi + ') // 2 = ' + mid + '. Look at nums[' + mid + '] = ' + nums[mid] + '.', P({ [mid]: 'on' }));
        if (nums[mid] === a.target) {
          R.add('return mid', 'Found ' + a.target + ' at index ' + mid + ' after ' + looks + ' look' + (looks > 1 ? 's' : '') + '. A plain scan could need ' + nums.length + '.', P({ [mid]: 'ok' }, [OUT('returns', mid)]));
          return mid;
        }
        if (nums[mid] < a.target) {
          const old = mid; lo = mid + 1;
          R.add('lo = mid + 1', nums[old] + ' < ' + a.target + ', so everything up to index ' + old + ' is too small. Throw away the left half: lo = ' + lo + '.', P({ [old]: 'bad' }));
        } else {
          const old = mid; hi = mid - 1;
          R.add('hi = mid - 1', nums[old] + ' > ' + a.target + ', so everything from index ' + old + ' is too big. Throw away the right half: hi = ' + hi + '.', P({ [old]: 'bad' }));
        }
      }
      mid = null;
      R.add('return -1', 'lo passed hi: nothing left to check. ' + a.target + ' is not in the list. Return -1.', P({}, [OUT('returns', -1)]));
      return -1;
    }
  }],
  cost: [['Time', 'O(log n): 1,000,000 items need about 20 looks.'], ['Space', 'O(1).'], ['Python helper', 'bisect.bisect_left(nums, x) gives the first index where x could go.']],
  use: 'Sorted input, "find the first / last position", or "find the smallest value that works" when you can test a guess with yes / no.',
  problems: ['Binary Search (LeetCode 704)', 'Search in Rotated Sorted Array (LeetCode 33)', 'Koko Eating Bananas (LeetCode 875)'],
  mistakes: ['while lo < hi with hi = mid - 1: you skip the last item. Pick one style and keep it.',
    'lo = mid instead of lo = mid + 1: the loop can run forever.',
    'Running it on unsorted data.']
});

lesson({
  id: 'recursion', title: 'Recursion and the call stack', short: 'Recursion',
  what: 'A function that calls itself on a smaller problem, until a base case stops it.',
  life: 'Russian dolls: open a doll, find a smaller doll, and stop when the smallest one does not open.',
  demos: [{
    name: 'factorial: stack grows and shrinks',
    inputs: [{ id: 'n', label: 'n', def: '4' }],
    parse: v => ({ n: parseNum(v.n, 1, 9, 'n') }),
    code: a => [
      'def fact(n):',
      '    if n <= 1:',
      '        return 1                  # base case: stop here',
      '    return n * fact(n - 1)        # smaller problem first',
      '',
      'print(fact(' + a.n + '))'
    ].join('\n'),
    trace(a, R) {
      const frames = [];
      const P = (topCls, extra) => [ST('call stack (top = running now)', frames.slice().reverse(), frames.length ? { 0: topCls || 'on' } : {})].concat(extra || []);
      R.add('print(fact', 'Call fact(' + a.n + ').', P());
      function f(n) {
        frames.push('fact(' + n + ')');
        R.add('if n <= 1', 'fact(' + n + ') starts. A new box goes on the stack. Is ' + n + ' <= 1? ' + (n <= 1 ? 'Yes.' : 'No.'), P());
        if (n <= 1) {
          frames[frames.length - 1] = 'fact(' + n + ') returns 1';
          R.add('return 1', 'Base case: return 1. No more calls. Now the stack shrinks.', P('ok'));
          frames.pop();
          return 1;
        }
        frames[frames.length - 1] = 'fact(' + n + ') = ' + n + ' * fact(' + (n - 1) + ')  waiting';
        R.add('return n * fact', 'fact(' + n + ') needs fact(' + (n - 1) + ') first. It pauses and waits.', P());
        const r = f(n - 1);
        frames[frames.length - 1] = 'fact(' + n + ') = ' + n + ' * ' + r + ' = ' + n * r;
        R.add('return n * fact', 'fact(' + (n - 1) + ') gave back ' + r + '. So fact(' + n + ') = ' + n + ' * ' + r + ' = ' + n * r + '. Return it; its box leaves the stack.', P('ok'));
        frames.pop();
        return n * r;
      }
      const res = f(a.n);
      R.add('print(fact', 'Prints ' + res + '. The stack was ' + a.n + ' boxes deep at most. Python stops at about 1000 boxes (RecursionError).', P('', [OUT('printed', res)]));
      return res;
    }
  }, {
    name: 'fib with memo',
    inputs: [{ id: 'n', label: 'n', def: '6' }],
    parse: v => ({ n: parseNum(v.n, 1, 15, 'n') }),
    code: a => [
      'def fib(n, memo):',
      '    if n <= 1:',
      '        return n                         # base case',
      '    if n in memo:',
      '        return memo[n]                   # already known: reuse',
      '    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)   # solve once',
      '    return memo[n]                       # hand the answer back',
      '',
      'print(fib(' + a.n + ', {}))'
    ].join('\n'),
    trace(a, R) {
      const frames = [], memo = [];
      let calls = 0;
      const plainCalls = n => { const f = [1, 1]; for (let i = 2; i <= n; i++) f[i] = f[i - 1] + f[i - 2] + 1; return f[n]; };
      const P = (topCls, mc) => [ST('call stack (top = running now)', frames.slice().reverse(), frames.length ? { 0: topCls || 'on' } : {}), M('memo', memo.map(([k, v]) => [String(k), v]), mc), V({ calls })];
      R.add('print(fib', 'fib(n) = fib(n-1) + fib(n-2). Without memory it repeats the same work again and again.', P());
      function fib(n) {
        calls++;
        frames.push('fib(' + n + ')');
        R.add('if n <= 1', 'Call fib(' + n + ').', P());
        if (n <= 1) {
          frames[frames.length - 1] = 'fib(' + n + ') returns ' + n;
          R.add('# base case', 'Base case: fib(' + n + ') = ' + n + '.', P('ok'));
          frames.pop();
          return n;
        }
        const hit = memo.find(m => m[0] === n);
        if (hit) {
          frames[frames.length - 1] = 'fib(' + n + ') returns ' + hit[1] + ' (memo)';
          R.add('# already known', 'fib(' + n + ') is already in memo: ' + hit[1] + '. Reuse it. No new calls below this one.', P('ok', { [String(n)]: 'ok' }));
          frames.pop();
          return hit[1];
        }
        frames[frames.length - 1] = 'fib(' + n + ') = fib(' + (n - 1) + ') + ?';
        R.add('# solve once', 'fib(' + n + ') is new. First it needs fib(' + (n - 1) + ').', P());
        const x = fib(n - 1);
        frames[frames.length - 1] = 'fib(' + n + ') = ' + x + ' + fib(' + (n - 2) + ')';
        R.add('# solve once', 'fib(' + (n - 1) + ') = ' + x + '. Now fib(' + (n - 2) + ').', P());
        const y = fib(n - 2);
        memo.push([n, x + y]);
        frames[frames.length - 1] = 'fib(' + n + ') = ' + x + ' + ' + y + ' = ' + (x + y);
        R.add('# hand the answer', 'fib(' + n + ') = ' + x + ' + ' + y + ' = ' + (x + y) + '. Save it in memo and return it.', P('ok', { [String(n)]: 'on' }));
        frames.pop();
        return x + y;
      }
      const res = fib(a.n);
      R.add('print(fib', 'fib(' + a.n + ') = ' + res + ' with ' + calls + ' calls. Without memo it would make ' + plainCalls(a.n) + ' calls. Memo turns O(2^n) into O(n).', P().concat([OUT('printed', res)]));
      return { res, calls };
    }
  }],
  cost: [['Time', 'about (number of calls) × (work per call).'], ['Space', 'the deepest the stack gets: O(depth).'], ['Memo', 'each different input is solved once.']],
  use: 'Trees, graphs (DFS), backtracking, divide and conquer (merge sort), and top-down dynamic programming. In Python, @functools.cache adds a memo for you.',
  problems: ['Fibonacci Number (LeetCode 509)', 'Pow(x, n) (LeetCode 50)', 'Maximum Depth of Binary Tree (LeetCode 104)'],
  mistakes: ['No base case, or a base case that is never reached: RecursionError.',
    'Using a mutable default like def fib(n, memo={}): it is shared between calls of your tests. Pass it in or use @cache.',
    'Deep recursion on big input (10,000 levels). Use a loop and your own stack instead.']
});

lesson({
  id: 'sorting', title: 'Sorting: merge sort', short: 'Sorting',
  what: 'Merge sort splits the list in half until pieces have one item, then merges sorted pieces back together.',
  life: 'Two sorted piles of exam papers: look at the top of each pile, take the smaller one, repeat.',
  demos: [{
    name: 'Split, then merge',
    inputs: [{ id: 'nums', label: 'nums', def: '5, 2, 4, 6, 1, 3' }],
    parse: v => ({ nums: parseNums(v.nums, { max: 10 }) }),
    code: a => [
      'def merge_sort(a):',
      '    if len(a) <= 1:',
      '        return a                    # 0 or 1 item: already sorted',
      '    mid = len(a) // 2',
      '    left = merge_sort(a[:mid])      # sort the left half',
      '    right = merge_sort(a[mid:])     # sort the right half',
      '    return merge(left, right)',
      '',
      'def merge(left, right):',
      '    out = []',
      '    i = j = 0',
      '    while i < len(left) and j < len(right):',
      '        if left[i] <= right[j]:     # take the smaller front item',
      '            out.append(left[i])',
      '            i += 1',
      '        else:',
      '            out.append(right[j])',
      '            j += 1',
      '    out.extend(left[i:])            # one side is used up:',
      '    out.extend(right[j:])           # copy what is left',
      '    return out',
      '',
      'print(merge_sort(' + pyc(a.nums) + '))'
    ].join('\n'),
    trace(a, R) {
      const view = a.nums.slice();
      const n = view.length;
      const done = {};
      const P = (lo, hi, c, extra) => {
        const cls = Object.assign({}, done);
        if (lo !== null) { Object.assign(cls, fill(0, n - 1, 'dim')); Object.assign(cls, fill(lo, hi - 1, '')); }
        Object.assign(cls, c || {});
        return [A('the list (piece we work on is bright)', view, { cls })].concat(extra || []);
      };
      const show = (lo, hi) => pyr(view.slice(lo, hi));
      R.add('print(merge_sort', 'Sort ' + pyr(view) + '.', P(null));
      function ms(lo, hi, depth) {
        R.add('if len(a) <= 1', 'merge_sort(' + show(lo, hi) + '), depth ' + depth + '.', P(lo, hi, fill(lo, hi - 1, 'on')));
        if (hi - lo <= 1) {
          R.add('# 0 or 1 item', 'One item is already sorted. Return it.', P(lo, hi, fill(lo, hi - 1, 'ok')));
          return;
        }
        const mid = lo + Math.floor((hi - lo) / 2);
        R.add('mid = len(a)', 'Split into ' + show(lo, mid) + ' and ' + show(mid, hi) + '.', P(lo, hi, Object.assign(fill(lo, mid - 1, 'on'), fill(mid, hi - 1, 'q'))));
        R.add('# sort the left', 'First sort the left half ' + show(lo, mid) + '.', P(lo, mid, fill(lo, mid - 1, 'on')));
        ms(lo, mid, depth + 1);
        R.add('# sort the right', 'Left half is sorted. Now the right half ' + show(mid, hi) + '.', P(mid, hi, fill(mid, hi - 1, 'on')));
        ms(mid, hi, depth + 1);
        const left = view.slice(lo, mid), right = view.slice(mid, hi), out = [];
        let i = 0, j = 0;
        const MP = (c, li, rj) => P(lo, hi, c, [A('left', left, { ptr: i < left.length ? { i } : {}, cls: Object.assign(i > 0 ? fill(0, i - 1, 'dim') : {}, li || {}) }), A('right', right, { ptr: j < right.length ? { j } : {}, cls: Object.assign(j > 0 ? fill(0, j - 1, 'dim') : {}, rj || {}) }), A('out', out, { cls: out.length ? { [out.length - 1]: 'ok' } : {} })]);
        R.add('return merge(left', 'Both halves are sorted. Merge ' + pyr(left) + ' and ' + pyr(right) + '.', MP({}));
        while (i < left.length && j < right.length) {
          if (left[i] <= right[j]) {
            out.push(left[i]); i++;
            R.add('out.append(left[i])', 'Compare fronts: ' + left[i - 1] + ' <= ' + right[j] + '. Take ' + left[i - 1] + ' from left.', MP({}, { [i - 1]: 'ok' }));
          } else {
            out.push(right[j]); j++;
            R.add('out.append(right[j])', 'Compare fronts: ' + right[j - 1] + ' < ' + left[i] + '. Take ' + right[j - 1] + ' from right.', MP({}, {}, { [j - 1]: 'ok' }));
          }
        }
        if (i < left.length) { const rest = left.slice(i); out.push.apply(out, rest); i = left.length; R.add('out.extend(left', 'Right is used up. Copy the rest of left: ' + pyr(rest) + '.', MP({})); }
        if (j < right.length) { const rest = right.slice(j); out.push.apply(out, rest); j = right.length; R.add('out.extend(right', 'Left is used up. Copy the rest of right: ' + pyr(rest) + '.', MP({})); }
        for (let k = 0; k < out.length; k++) view[lo + k] = out[k];
        R.add('return out', 'Merged: ' + pyr(out) + '.', P(lo, hi, fill(lo, hi - 1, 'ok')));
      }
      ms(0, n, 0);
      R.add('print(merge_sort', 'Sorted: ' + pyr(view) + '. About log n levels of splitting, n work per level: O(n log n).', P(null, allCls(n, 'ok')));
      return view;
    }
  }],
  cost: [['Merge sort', 'O(n log n) time, O(n) extra space.'], ['Python sorted() and list.sort()', 'O(n log n) (Timsort), stable: equal items keep their order.'], ['Simple sorts (bubble, insertion)', 'O(n²).']],
  use: 'In interviews you almost always call sorted(a, key=...). Write merge sort only if asked. Sorting first often makes the rest easy (two pointers, intervals, grouping).',
  problems: ['Sort an Array (LeetCode 912)', 'Merge Sorted Array (LeetCode 88)', 'Sort Colors (LeetCode 75)', 'Kth Largest Element in an Array (LeetCode 215)'],
  mistakes: ['a = a.sort() sets a to None.',
    'Forgetting the leftovers after the merge loop (the two extend lines).',
    'Saying "sorting is O(n)". It is O(n log n) unless the values are small whole numbers (counting sort).']
});

/* ---------- trees ---------- */
const defTree = '1, 2, 3, 4, 5, None, 6';
lesson({
  id: 'trees', title: 'Binary trees', short: 'Trees',
  what: 'Each node has a value and up to two children, left and right. The top node is the root.',
  life: 'A family tree drawn upside down, where each person has at most two children.',
  demos: [{
    name: 'Depth-first (preorder)',
    inputs: [{ id: 'tree', label: 'Tree, level by level', def: defTree }],
    parse: v => parseTreeList(v.tree),
    code: a => [
      'class Node:',
      '    def __init__(self, val, left=None, right=None):',
      '        self.val, self.left, self.right = val, left, right',
      '',
      'def preorder(node, out):',
      '    if node is None:',
      '        return                       # empty spot: go back',
      '    out.append(node.val)             # visit me first',
      '    preorder(node.left, out)         # then my whole left side',
      '    preorder(node.right, out)        # then my whole right side',
      '',
      'def build(vals):                     # level-order list -> tree',
      '    nodes = [None if v is None else Node(v) for v in vals]',
      '    kids = iter(nodes[1:])',
      '    for node in nodes:',
      '        if node:',
      '            node.left = next(kids, None)',
      '            node.right = next(kids, None)',
      '    return nodes[0]',
      '',
      'root = build(' + treeListPy(a.list) + ')',
      'out = []',
      'preorder(root, out)',
      'print(out)'
    ].join('\n'),
    trace(a, R) {
      const nodes = a.nodes, out = [], frames = [], done = {};
      const P = cur => [{ t: 'tree', name: 'tree', nodes, root: 0, cls: Object.assign({}, done, cur != null ? { [cur]: 'on' } : {}) }, ST('call stack', frames.slice().reverse(), frames.length ? { 0: 'on' } : {}), A('out', out, { cls: out.length ? { [out.length - 1]: 'ok' } : {} })];
      R.add('preorder(root, out)', 'Depth-first: go as deep as possible down one side before the other. Preorder = me, then left, then right.', P(null));
      function pre(id, where) {
        if (id === null) {
          frames.push('preorder(None)');
          R.add('# empty spot', 'preorder(None): no node ' + where + '. Return.', P(null));
          frames.pop();
          return;
        }
        const v = nodes[id].v;
        frames.push('preorder(' + v + ')');
        out.push(v); done[id] = 'ok';
        R.add('# visit me', 'At ' + v + '. Visit it first: out gets ' + v + '.', P(id));
        R.add('# then my whole left', 'Go into the left side of ' + v + '.', P(id));
        pre(nodes[id].l, 'left of ' + v);
        R.add('# then my whole right', 'Left side of ' + v + ' is done. Now its right side.', P(id));
        pre(nodes[id].r, 'right of ' + v);
        frames.pop();
      }
      pre(0, '');
      R.add('print(out)', 'Preorder: ' + pyr(out) + '. Each node is visited once: O(n). The stack is as deep as the tree is tall.', P(null).concat([OUT('printed', pyr(out))]));
      return out;
    }
  }, {
    name: 'Level order (BFS)',
    inputs: [{ id: 'tree', label: 'Tree, level by level', def: defTree }],
    parse: v => parseTreeList(v.tree),
    code: a => [
      'from collections import deque',
      '',
      'class Node:',
      '    def __init__(self, val, left=None, right=None):',
      '        self.val, self.left, self.right = val, left, right',
      '',
      'def build(vals):                     # level-order list -> tree',
      '    nodes = [None if v is None else Node(v) for v in vals]',
      '    kids = iter(nodes[1:])',
      '    for node in nodes:',
      '        if node:',
      '            node.left = next(kids, None)',
      '            node.right = next(kids, None)',
      '    return nodes[0]',
      '',
      'def level_order(root):',
      '    if root is None:',
      '        return []',
      '    levels = []',
      '    q = deque([root])',
      '    while q:',
      '        level = []',
      '        for _ in range(len(q)):      # exactly one level',
      '            node = q.popleft()',
      '            level.append(node.val)',
      '            if node.left:',
      '                q.append(node.left)',
      '            if node.right:',
      '                q.append(node.right)',
      '        levels.append(level)         # this level is done',
      '    return levels',
      '',
      'root = build(' + treeListPy(a.list) + ')',
      'print(level_order(root))'
    ].join('\n'),
    trace(a, R) {
      const nodes = a.nodes, levels = [], done = {};
      let q = [0], level = [];
      const P = cur => {
        const cls = Object.assign({}, done);
        q.forEach(id => { cls[id] = 'q'; });
        if (cur != null) cls[cur] = 'on';
        return [{ t: 'tree', name: 'tree', nodes, root: 0, cls }, A('q (front on the left)', q.map(id => nodes[id].v), { noidx: true, cls: allCls(q.length, 'q') }), A('level', level), M('levels', levels.map(l => [pyr(l)]))];
      };
      R.add('q = deque([root])', 'Breadth-first: visit the tree level by level. Start with the root in the queue.', P(null));
      while (q.length) {
        level = [];
        const size = q.length;
        R.add('# exactly one level', 'The queue holds ' + size + ' node' + (size > 1 ? 's' : '') + ': exactly one level. Take that many.', P(null));
        for (let k = 0; k < size; k++) {
          const id = q.shift();
          level.push(nodes[id].v); done[id] = 'ok';
          R.add('node = q.popleft()', 'Take ' + nodes[id].v + ' from the front and add it to this level.', P(id));
          if (nodes[id].l !== null) { q.push(nodes[id].l); R.add('q.append(node.left)', 'Its left child ' + nodes[nodes[id].l].v + ' joins the back of the queue.', P(id)); }
          if (nodes[id].r !== null) { q.push(nodes[id].r); R.add('q.append(node.right)', 'Its right child ' + nodes[nodes[id].r].v + ' joins the back of the queue.', P(id)); }
        }
        levels.push(level.slice());
        R.add('# this level is done', 'Level ' + (levels.length - 1) + ' is ' + pyr(level) + '.', P(null));
      }
      R.add('return levels', 'Queue empty. Levels: ' + pyr(levels) + '. O(n) time; the queue holds at most one level.', P(null));
      return levels;
    }
  }],
  cost: [['Visit every node (DFS or BFS)', 'O(n) time.'], ['Space', 'DFS: O(height) for the stack. BFS: O(width) for the queue.']],
  use: 'Depth, paths, "is it symmetric", "lowest common ancestor": use DFS (recursion). "Level by level", "right side view", "minimum depth": use BFS with a deque.',
  problems: ['Maximum Depth of Binary Tree (LeetCode 104)', 'Binary Tree Level Order Traversal (LeetCode 102)', 'Invert Binary Tree (LeetCode 226)', 'Diameter of Binary Tree (LeetCode 543)'],
  mistakes: ['Forgetting the None check: AttributeError on None.left.',
    'In BFS, reading len(q) again inside the loop. Save the size first, or the levels mix.',
    'Mixing up preorder (me, left, right), inorder (left, me, right) and postorder (left, right, me).']
});

lesson({
  id: 'bst', title: 'Binary search tree', short: 'BST',
  what: 'A binary tree with a rule: everything on the left is smaller, everything on the right is bigger.',
  life: 'A "higher or lower" game where every answer sends you down one branch and you never look at the other.',
  demos: [{
    name: 'Insert and search',
    inputs: [
      { id: 'vals', label: 'Insert in order', def: '8, 3, 10, 1, 6, 14, 4, 7' },
      { id: 'find', label: 'Search for', def: '7' }
    ],
    parse: v => ({ vals: parseNums(v.vals, { max: 12, lo: 0, hi: 999 }), find: parseNum(v.find, 0, 999, 'Search value') }),
    code: a => [
      'class Node:',
      '    def __init__(self, val):',
      '        self.val = val',
      '        self.left = self.right = None',
      '',
      'def insert(root, val):',
      '    if root is None:',
      '        return Node(val)             # empty spot: put it here',
      '    if val < root.val:',
      '        root.left = insert(root.left, val)',
      '    else:',
      '        root.right = insert(root.right, val)',
      '    return root',
      '',
      'def search(root, val):',
      '    while root and root.val != val:',
      '        root = root.left if val < root.val else root.right',
      '    return root is not None',
      '',
      'root = None',
      'for v in ' + pyc(a.vals) + ':',
      '    root = insert(root, v)',
      'print(search(root, ' + a.find + '))'
    ].join('\n'),
    trace(a, R) {
      const full = [];
      const ins = (arr, v) => { const id = arr.length; arr.push({ v, l: null, r: null }); if (id === 0) return; let c = 0; for (;;) { const side = v < arr[c].v ? 'l' : 'r'; if (arr[c][side] === null) { arr[c][side] = id; return; } c = arr[c][side]; } };
      a.vals.forEach(v => ins(full, v));
      const pos = {};
      let k = 0;
      const depthOf = {};
      (function walk(id, d) { if (id === null) return; walk(full[id].l, d + 1); pos[id] = [(k + 0.5) / full.length, d]; k++; walk(full[id].r, d + 1); })(0, 0);
      const nodes = {};
      const P = (cls, extra) => [{ t: 'tree', name: 'BST', nodes: clone(nodes), root: Object.keys(nodes).length ? 0 : null, pos, w: Math.max(300, full.length * 52), cls: cls || {} }].concat(extra || []);
      R.add('root = None', 'Start with an empty tree.', P());
      a.vals.forEach((v, id) => {
        R.add('root = insert(root, v)', 'insert(' + v + ').', P());
        if (id === 0) { nodes[0] = { v, l: null, r: null }; R.add('return Node(val)', 'The tree is empty, so ' + v + ' becomes the root.', P({ 0: 'ok' })); return; }
        let c = 0;
        const path = {};
        for (;;) {
          const left = v < nodes[c].v;
          R.add(left ? 'root.left = insert' : 'root.right = insert', v + (left ? ' < ' : ' >= ') + nodes[c].v + ': go ' + (left ? 'left' : 'right') + '.', P(Object.assign({}, path, { [c]: 'on' })));
          path[c] = 'q';
          const side = left ? 'l' : 'r';
          if (nodes[c][side] === null) {
            nodes[id] = { v, l: null, r: null }; nodes[c][side] = id;
            R.add('return Node(val)', 'Empty spot. Put ' + v + ' here.', P(Object.assign({}, path, { [id]: 'ok' })));
            return;
          }
          c = nodes[c][side];
        }
      });
      R.add('print(search', 'Search for ' + a.find + '. Each step drops one whole side.', P());
      let c = 0, looks = 0;
      const path = {};
      for (;;) {
        looks++;
        if (nodes[c].v === a.find) {
          R.add('while root and', 'At ' + nodes[c].v + ': found it.', P(Object.assign({}, path, { [c]: 'ok' })));
          R.add('return root is not None', 'True, after ' + looks + ' node' + (looks > 1 ? 's' : '') + ' out of ' + full.length + '. Cost is the height: O(log n) if the tree is balanced.', P(Object.assign({}, path, { [c]: 'ok' }), [OUT('printed', 'True')]));
          return true;
        }
        const left = a.find < nodes[c].v;
        R.add('while root and', 'At ' + nodes[c].v + '. Not ' + a.find + '.', P(Object.assign({}, path, { [c]: 'on' })));
        R.add('root = root.left if', a.find + (left ? ' < ' : ' > ') + nodes[c].v + ': go ' + (left ? 'left' : 'right') + '.', P(Object.assign({}, path, { [c]: 'on' })));
        path[c] = 'q';
        const nx = nodes[c][left ? 'l' : 'r'];
        if (nx === null) {
          R.add('return root is not None', 'No node there (None). ' + a.find + ' is not in the tree: False.', P(path, [OUT('printed', 'False')]));
          return false;
        }
        c = nx;
      }
    }
  }, {
    name: 'Validate with a range',
    inputs: [{ id: 'tree', label: 'Tree, level by level', def: '5, 3, 8, 1, 6, 7, 9' }],
    parse: v => parseTreeList(v.tree),
    code: a => [
      'class Node:',
      '    def __init__(self, val, left=None, right=None):',
      '        self.val, self.left, self.right = val, left, right',
      '',
      'def build(vals):                     # level-order list -> tree',
      '    nodes = [None if v is None else Node(v) for v in vals]',
      '    kids = iter(nodes[1:])',
      '    for node in nodes:',
      '        if node:',
      '            node.left = next(kids, None)',
      '            node.right = next(kids, None)',
      '    return nodes[0]',
      '',
      'def is_bst(node, low=float("-inf"), high=float("inf")):',
      '    if node is None:',
      '        return True                  # empty is fine',
      '    if not (low < node.val < high):',
      '        return False                 # outside its allowed range',
      '    return (is_bst(node.left, low, node.val) and     # left: below me',
      '            is_bst(node.right, node.val, high))      # right: above me',
      '',
      'root = build(' + treeListPy(a.list) + ')',
      'print(is_bst(root))'
    ].join('\n'),
    trace(a, R) {
      const nodes = a.nodes, cls = {}, tag = {};
      const n = nodes.length;
      const P = (cur, c, extra) => [{ t: 'tree', name: 'tree (allowed range under each node)', nodes, root: 0, w: Math.max(320, n * 86), cls: Object.assign({}, cls, cur != null ? { [cur]: c || 'on' } : {}), tag: Object.assign({}, tag) }].concat(extra || []);
      const rg = (lo, hi) => '(' + showInf(lo) + ', ' + showInf(hi) + ')';
      R.add('print(is_bst', 'Checking only "left child < me < right child" is not enough. Each node gets a range it must stay inside.', P(null));
      function go(id, lo, hi, where) {
        if (id === null) { R.add('# empty is fine', 'No node ' + where + '. Empty is fine: True.', P(null)); return true; }
        const v = nodes[id].v;
        tag[id] = rg(lo, hi);
        const ok = lo < v && v < hi;
        R.add('if not (low', 'Node ' + v + ' must be inside ' + rg(lo, hi) + '. ' + (ok ? 'It is.' : 'It is not!'), P(id, ok ? 'on' : 'bad'));
        if (!ok) { cls[id] = 'bad'; R.add('# outside its', v + ' breaks the rule: it sits on the wrong side of an ancestor. Return False.', P(id, 'bad')); return false; }
        cls[id] = 'ok';
        R.add('# left: below me', 'Left of ' + v + ': values must be in ' + rg(lo, v) + '.', P(id));
        const L = go(nodes[id].l, lo, v, 'left of ' + v);
        if (!L) { R.add('# left: below me', 'The left side of ' + v + ' failed, so ' + v + ' returns False (and skips its right side).', P(id, 'bad')); return false; }
        R.add('# right: above me', 'Right of ' + v + ': values must be in ' + rg(v, hi) + '.', P(id));
        const Rr = go(nodes[id].r, v, hi, 'right of ' + v);
        if (!Rr) R.add('# right: above me', 'The right side of ' + v + ' failed, so ' + v + ' returns False.', P(id, 'bad'));
        return Rr;
      }
      const res = go(0, -Infinity, Infinity, '');
      R.add('print(is_bst', res ? 'True: every node stayed inside its range. O(n) time.' : 'False: a node broke its range. O(n) time.', P(null, null, [OUT('printed', pyr(res))]));
      return res;
    }
  }],
  cost: [['Search, insert, delete', 'O(height): O(log n) if balanced, O(n) if it is a straight line (sorted input).'], ['Inorder traversal', 'gives the values in sorted order: O(n).']],
  use: 'The problem says "BST". Use the left-small / right-big rule to skip half the tree. Inorder gives sorted order (for "k-th smallest").',
  problems: ['Validate Binary Search Tree (LeetCode 98)', 'Kth Smallest Element in a BST (LeetCode 230)', 'Lowest Common Ancestor of a BST (LeetCode 235)'],
  mistakes: ['Checking only parent and child: the 6 in the example is bigger than 3 but must also be smaller than 5.',
    'Using 0 or -1 as the start of the range. Use float("-inf") and float("inf").',
    'Assuming the tree is balanced when you state the cost.']
});

lesson({
  id: 'heap', title: 'Heap (priority queue)', short: 'Heap',
  what: 'A heap always keeps the smallest item at the front. Adding and removing take about log n steps.',
  life: 'A hospital waiting room: the most urgent patient is always seen next, whoever arrived first.',
  demos: [{
    name: 'Push and pop (min-heap)',
    inputs: [
      { id: 'vals', label: 'Push these', def: '5, 3, 8, 1, 9, 2' },
      { id: 'pops', label: 'Then pop', def: '2' }
    ],
    parse(v) { const vals = parseNums(v.vals, { max: 10, lo: 0, hi: 99 }); return { vals, pops: parseNum(v.pops, 0, vals.length, 'Number of pops') }; },
    code: a => [
      'def push(heap, x):',
      '    heap.append(x)                   # add at the end',
      '    i = len(heap) - 1',
      '    while i > 0:',
      '        parent = (i - 1) // 2',
      '        if heap[parent] <= heap[i]:',
      '            break                    # parent is smaller: done',
      '        heap[i], heap[parent] = heap[parent], heap[i]   # sift up',
      '        i = parent',
      '',
      'def pop(heap):',
      '    top = heap[0]                    # smallest is always at 0',
      '    last = heap.pop()',
      '    if heap:',
      '        heap[0] = last               # move the last item to the top',
      '        i = 0',
      '        while True:',
      '            small = i',
      '            for c in (2 * i + 1, 2 * i + 2):',
      '                if c < len(heap) and heap[c] < heap[small]:',
      '                    small = c',
      '            if small == i:',
      '                break                # no child is smaller: done',
      '            heap[i], heap[small] = heap[small], heap[i]   # sift down',
      '            i = small',
      '    return top',
      '',
      'h = []',
      'for x in ' + pyc(a.vals) + ':',
      '    push(h, x)                       # heapq.heappush(h, x) does this',
      'print([pop(h) for _ in range(' + a.pops + ')])   # heapq.heappop(h) does this'
    ].join('\n'),
    trace(a, R) {
      const h = [], popped = [];
      const P = (c, extra) => {
        c = c || {};
        const nodes = h.map((v, i) => ({ v, l: 2 * i + 1 < h.length ? 2 * i + 1 : null, r: 2 * i + 2 < h.length ? 2 * i + 2 : null }));
        const pos = {};
        let D = 0;
        h.forEach((_, i) => { const d = Math.floor(Math.log2(i + 1)); D = Math.max(D, d); const kk = i + 1 - Math.pow(2, d); pos[i] = [(kk + 0.5) / Math.pow(2, d), d]; });
        return [A('heap (a list)', h, { cls: c }), { t: 'tree', name: 'the same list as a tree', nodes, root: h.length ? 0 : null, pos, w: Math.max(260, Math.pow(2, D) * 54), cls: c }, OUT('popped', pyr(popped))].concat(extra || []);
      };
      R.add('h = []', 'A heap is a plain list. Read it as a tree: the children of index i are at 2i+1 and 2i+2.', P());
      for (const x of a.vals) {
        R.add('push(h, x)', 'push(' + x + ').', P());
        h.push(x);
        let i = h.length - 1;
        R.add('# add at the end', 'Put ' + x + ' at the end, index ' + i + '. In the tree it is a new leaf.', P({ [i]: 'on' }));
        while (i > 0) {
          const p = (i - 1) >> 1;
          R.add('parent = (i - 1)', 'Parent of index ' + i + ' is index ' + p + '. Compare ' + h[p] + ' and ' + h[i] + '.', P({ [i]: 'on', [p]: 'q' }));
          if (h[p] <= h[i]) { R.add('# parent is smaller', h[p] + ' <= ' + h[i] + ': the order is fine. Stop.', P({ [i]: 'ok' })); break; }
          const t = h[i]; h[i] = h[p]; h[p] = t;
          R.add('# sift up', t + ' is smaller than its parent ' + h[i] + '. Swap: ' + t + ' moves up.', P({ [p]: 'on' }));
          i = p;
        }
        if (i === 0) R.add('while i > 0', h[0] + ' is at the top: it is the smallest so far.', P({ 0: 'ok' }));
      }
      for (let k = 0; k < a.pops; k++) {
        R.add('print([pop', 'pop() number ' + (k + 1) + '.', P());
        const top = h[0];
        R.add('# smallest is always', 'The smallest, ' + top + ', is at index 0. Keep it to return.', P({ 0: 'ok' }));
        const last = h.pop();
        R.add('last = heap.pop()', 'Take the last item, ' + last + ', off the end (cheap).', P({}, [V({ top, last })]));
        if (h.length) {
          h[0] = last;
          R.add('# move the last', 'Put ' + last + ' at the top. It is probably too big there: sift it down.', P({ 0: 'on' }, [V({ top })]));
          let i = 0;
          for (;;) {
            let small = i;
            const kids = [2 * i + 1, 2 * i + 2].filter(c => c < h.length);
            kids.forEach(c => { if (h[c] < h[small]) small = c; });
            const kc = {}; kids.forEach(c => { kc[c] = 'q'; }); kc[i] = 'on';
            R.add('for c in (2', kids.length ? 'Children of ' + h[i] + ': ' + kids.map(c => h[c]).join(' and ') + '. Smallest of these: ' + h[small] + '.' : h[i] + ' has no children.', P(kc, [V({ top })]));
            if (small === i) { R.add('# no child is smaller', kids.length ? 'No child is smaller than ' + h[i] + '. Stop.' : 'It is a leaf. Stop.', P({ [i]: 'ok' }, [V({ top })])); break; }
            const t = h[i]; h[i] = h[small]; h[small] = t;
            R.add('# sift down', 'Swap: ' + h[i] + ' goes up, ' + t + ' goes down.', P({ [small]: 'on' }, [V({ top })]));
            i = small;
          }
        }
        popped.push(top);
        R.add('return top', 'Return ' + top + '.', P({}, [V({ top })]));
      }
      R.add('print([pop', a.pops ? 'Popped ' + pyr(popped) + ': always the smallest first. Each push or pop moves along one path: O(log n).' : 'Pushed everything. The smallest, ' + h[0] + ', waits at index 0.', P());
      return { popped, heap: h.slice() };
    }
  }],
  cost: [['heappush, heappop', 'O(log n).'], ['Look at the smallest (h[0])', 'O(1).'], ['heapq.heapify(list)', 'O(n).'], ['k largest of n items', 'keep a heap of size k: O(n log k).']],
  use: '"k largest / smallest", "k most frequent", "merge k sorted lists", "always take the cheapest next" (Dijkstra, scheduling). Python heapq is a min-heap; push -x for a max-heap.',
  problems: ['Kth Largest Element in an Array (LeetCode 215)', 'Top K Frequent Elements (LeetCode 347)', 'Merge k Sorted Lists (LeetCode 23)', 'Find Median from Data Stream (LeetCode 295)'],
  mistakes: ['Expecting the heap list to be sorted. Only h[0] is guaranteed to be the smallest.',
    'Forgetting heapq is a MIN-heap. For the biggest first, push -x and negate when you pop.',
    'Pushing tuples whose second item cannot be compared (like two dicts with the same priority). Add a counter: (priority, count, item).']
});
