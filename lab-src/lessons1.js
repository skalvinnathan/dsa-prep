/* ---------- lessons part 1 ---------- */
const LESSONS = [];
const lesson = o => { LESSONS.push(o); };
const allCls = (n, c) => fill(0, n - 1, c);

lesson({
  id: 'python-basics', title: 'Python for interviews', short: 'Python basics',
  what: 'The small set of Python tools you use in almost every interview answer.',
  life: 'A toolbox: a list is a row of numbered boxes, a dict is a set of labelled drawers, a set is a bag that never holds the same thing twice.',
  demos: [{
    name: 'List, dict, set',
    inputs: [
      { id: 'nums', label: 'Numbers', def: '5, 3, 8, 3' },
      { id: 'words', label: 'Words', def: 'go is fun' }
    ],
    parse: v => ({ nums: parseNums(v.nums, { max: 8, lo: 0, hi: 99 }), words: parseWords(v.words, { max: 5, maxLen: 8 }) }),
    code: a => [
      'from collections import Counter',
      '',
      'nums = ' + pyc(a.nums),
      'nums.append(1)            # add at the end',
      'nums.sort()               # smallest first, in place',
      'first_two = nums[:2]      # slice: a new list',
      'count = Counter(nums)     # value -> how many times',
      'pos = {}',
      'for i, x in enumerate(nums):',
      '    pos[x] = i            # key -> value',
      'seen = set(nums)          # each value once',
      'has_8 = 8 in seen         # one quick check',
      'words = "' + a.words.join(' ') + '".split()',
      'lens = [len(w) for w in words]',
      'pairs = list(zip(words, lens))',
      'words.sort(key=len, reverse=True)'
    ].join('\n'),
    trace(a, R) {
      const nums = a.nums.slice();
      let first2 = null, count = null, pos = null, seen = null, words = null, lens = null, pairs = null;
      const vv = {};
      const parts = (o) => {
        o = o || {};
        const p = [A('nums', nums, { cls: o.n, ptr: o.np })];
        if (first2) p.push(A('first_two', first2, { cls: o.f }));
        if (count) p.push(M('count (Counter)', count.map(([k, c]) => [String(k), c]), o.c));
        if (pos) p.push(M('pos (dict)', pos.map(([k, i]) => [String(k), i]), o.p));
        if (seen) p.push(M('seen (set)', seen.map(k => [String(k)]), o.s));
        if (Object.keys(vv).length) p.push(V(Object.assign({}, vv)));
        if (words) p.push(A('words', words, { cls: o.w }));
        if (lens) p.push(A('lens', lens, { cls: o.l }));
        if (pairs) p.push(M('pairs', pairs.map(([w, n]) => ["('" + w + "', " + n + ')']), o.pr));
        return p;
      };
      R.add('nums = ', 'nums is a list: ' + nums.length + ' items in a row. The first item has index 0.', parts());
      nums.push(1);
      R.add('nums.append', 'append(1) puts 1 after the last item. Nothing else moves, so it is fast.', parts({ n: { [nums.length - 1]: 'on' } }));
      nums.sort((x, y) => x - y);
      R.add('nums.sort', 'sort() puts the items in order, smallest first. It changes nums itself.', parts({ n: allCls(nums.length, 'on') }));
      first2 = nums.slice(0, 2);
      R.add('first_two', 'nums[:2] copies index 0 and 1 into a new list. nums does not change.', parts({ n: { 0: 'on', 1: 'on' }, f: { 0: 'ok', 1: 'ok' } }));
      count = [];
      nums.forEach(x => { const e = count.find(c => c[0] === x); if (e) e[1]++; else count.push([x, 1]); });
      const rep = count.find(c => c[1] > 1);
      R.add('Counter(nums)', rep ? 'Counter counts each value. ' + rep[0] + ' appears ' + rep[1] + ' times.' : 'Counter counts each value. Here each value appears once.',
        parts({ c: rep ? { [String(rep[0])]: 'on' } : {} }));
      pos = [];
      R.add('pos = {}', 'pos is an empty dict. It will map a value to its index.', parts());
      nums.forEach((x, i) => {
        vv.i = i; vv.x = x;
        R.add('enumerate(nums)', 'enumerate gives the index and the item together: i = ' + i + ', x = ' + x + '.', parts({ n: { [i]: 'on' }, np: { i } }));
        const e = pos.find(p => p[0] === x);
        if (e) e[1] = i; else pos.push([x, i]);
        R.add('pos[x] = i', e ? 'pos[' + x + '] = ' + i + '. Key ' + x + ' was already there, so its old value is replaced.' : 'pos[' + x + '] = ' + i + '. New key ' + x + ', value ' + i + '.',
          parts({ n: { [i]: 'on' }, np: { i }, p: { [String(x)]: 'on' } }));
      });
      seen = Array.from(new Set(nums)).sort((x, y) => x - y);
      R.add('seen = set', seen.length < nums.length ? 'set(nums) keeps each value once. The repeated values are gone. A set has no fixed order.' : 'set(nums) keeps each value once. A set has no fixed order.', parts({ s: Object.fromEntries(seen.map(k => [String(k), 'ok'])) }));
      const has8 = seen.includes(8);
      vv.has_8 = pyr(has8);
      R.add('has_8', '"8 in seen" asks the set directly. No loop over the items. Answer: ' + pyr(has8) + '.', parts({ s: has8 ? { 8: 'ok' } : {} }));
      words = a.words.slice();
      R.add('.split()', 'split() cuts the text at the spaces into a list of words.', parts({ w: allCls(words.length, 'ok') }));
      lens = words.map(w => w.length);
      R.add('lens = [', 'A list comprehension: for each word w, add len(w) to a new list.', parts({ l: allCls(lens.length, 'ok') }));
      pairs = words.map((w, i) => [w, lens[i]]);
      R.add('zip(words', 'zip walks both lists side by side: item 0 with item 0, item 1 with item 1, and so on.', parts({ pr: Object.fromEntries(pairs.map(([w, n]) => ["('" + w + "', " + n + ')', 'ok'])) }));
      words.sort((x, y) => y.length - x.length);
      R.add('key=len', 'key=len sorts by length. reverse=True puts the longest first. Words of equal length keep their order.', parts({ w: allCls(words.length, 'on') }));
      return { nums, count, pos, words };
    }
  }],
  cost: [['list', 'a[i], append, pop() at the end: 1 step. insert, pop(0), "x in list": they walk the list, n steps.'],
    ['dict, set', 'Add, find, delete by key: about 1 step each.'],
    ['sort', 'sorted(a) and a.sort(): about n log n steps.']],
  use: 'Every problem. Know these by heart so you think about the idea, not the syntax.',
  problems: ['Contains Duplicate (LeetCode 217)', 'Valid Anagram (LeetCode 242)', 'Top K Frequent Elements (LeetCode 347)'],
  mistakes: ['a.sort() returns None. Use sorted(a) when you need the new list.',
    'Changing a list while you loop over it. Loop over a copy, or build a new list.',
    'Using a list for "have I seen this?" checks. Use a set: it is much faster.'],
  extra: { title: 'Cheat sheet', code: [
    'from collections import Counter, defaultdict, deque',
    'import heapq',
    '',
    '# slicing: a[start:stop:step], stop not included',
    'a = [10, 20, 30, 40]',
    'a[1:3]        # [20, 30]',
    'a[::-1]       # reversed copy: [40, 30, 20, 10]',
    'a[-1]         # last item: 40',
    '',
    '# loops',
    'for i, x in enumerate(a): ...       # index and item',
    'for x, y in zip(a, a[1:]): ...      # neighbours: (10, 20), (20, 30) ...',
    'for i in range(len(a) - 1, -1, -1): ...  # indexes backwards',
    '',
    '# sorting',
    'people = [("ann", 31), ("bob", 25)]',
    'people.sort(key=lambda p: p[1])     # by age',
    'words = ["hi", "abc", "ok"]',
    'sorted(words, key=lambda w: (-len(w), w))  # [\'abc\', \'hi\', \'ok\']',
    '',
    '# dict tools',
    'count = Counter("banana")           # {\'a\': 3, \'n\': 2, \'b\': 1}',
    'count.most_common(1)                # [(\'a\', 3)]',
    'groups = defaultdict(list)          # missing key starts as []',
    'groups["fruit"].append("apple")',
    'd = {}',
    'd.get("x", 0)                       # 0 when "x" is missing',
    '',
    '# strings',
    '"a,b,c".split(",")                  # [\'a\', \'b\', \'c\']',
    '"-".join(["a", "b"])                # \'a-b\'',
    '"Hi".lower(), "hi".upper()',
    '"a1".isalnum(), "7".isdigit(), "x".isalpha()',
    'ord("a"), chr(97)                   # 97, \'a\'',
    '',
    '# queue and heap',
    'q = deque([1, 2])',
    'q.append(3); q.popleft()            # 1',
    'h = []',
    'heapq.heappush(h, 5); heapq.heappop(h)  # smallest first',
    'heapq.heappush(h, -5)               # max-heap trick: push negatives'
  ].join('\n') }
});

lesson({
  id: 'big-o', title: 'Big O: how work grows', short: 'Big O',
  what: 'Big O says how the number of steps grows when the input gets bigger.',
  life: 'Finding a name: asking one known person is O(1); checking every desk is O(n); asking every person about every other person is O(n²).',
  demos: [{
    name: 'Watch the work grow',
    inputs: [{ id: 'n', label: 'Largest n', def: '16', type: 'range', min: 4, max: 40 }],
    parse: v => ({ n: parseNum(v.n, 4, 40, 'n') }),
    code: () => [
      'def first(a):               # O(1): one step, any size',
      '    return a[0]',
      '',
      'def halve(n):               # O(log n): cut in half each time',
      '    steps = 0',
      '    while n > 1:',
      '        n //= 2',
      '        steps += 1',
      '    return steps',
      '',
      'def total(a):               # O(n): touch each item once',
      '    s = 0',
      '    for x in a:',
      '        s += x',
      '    return s',
      '',
      'def sort_it(a):             # O(n log n): a good sort',
      '    return sorted(a)',
      '',
      'def pairs(a):               # O(n^2): every item with every item',
      '    count = 0',
      '    for x in a:',
      '        for y in a:',
      '            count += 1',
      '    return count'
    ].join('\n'),
    trace(a, R) {
      const N = a.n;
      const lg = n => Math.log2(Math.max(n, 1));
      const f = n => [1, lg(n), n, n * lg(n), n * n];
      const names = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'];
      const max = N * N;
      const bars = (n, focus) => ({ t: 'bars', name: 'steps when n = ' + n, rows: f(n).map((v, i) => ({ label: names[i], v: Math.round(v), w: v / max, cls: i === focus ? 'on' : (i === 4 ? 'bad' : '') })) });
      const halveSteps = Math.floor(lg(N));
      R.add('# O(1)', 'first(a) does 1 step. It does not matter if a has ' + N + ' items or a million.', [bars(N, 0)]);
      R.add('# O(log n)', 'halve(' + N + ') cuts in half until 1 is left: ' + halveSteps + ' steps. Doubling n adds only 1 step.', [bars(N, 1)]);
      R.add('# O(n):', 'total(a) looks at each of the ' + N + ' items once: ' + N + ' steps.', [bars(N, 2)]);
      R.add('# O(n log n)', 'A good sort of ' + N + ' items takes about ' + N + ' × ' + lg(N).toFixed(1) + ' ≈ ' + Math.round(N * lg(N)) + ' steps.', [bars(N, 3)]);
      R.add('# O(n^2)', 'pairs(a) matches every item with every item: ' + N + ' × ' + N + ' = ' + N * N + ' steps.', [bars(N, 4)]);
      for (let n = 1; n <= N; n++) {
        R.add(null, 'n = ' + n + ': O(n²) needs ' + n * n + ' steps, O(n) needs ' + n + ', O(log n) about ' + Math.round(lg(n)) + '.', [bars(n, -1)]);
      }
      R.add(null, 'Double n and O(n) doubles, but O(n²) grows 4 times. With n = 100,000, n² is 10 billion steps: far too slow.', [bars(N, 4)]);
      return f(N).map(Math.round);
    }
  }],
  cost: [['Rule of thumb', 'Python does roughly 10 million simple steps per second.'],
    ['n up to 1,000,000', 'you need O(n) or O(n log n).'],
    ['n up to about 3,000', 'O(n²) is still fine.']],
  use: 'Say the cost of every idea out loud: "this is O(n) time and O(n) extra space". Interviewers expect it after each solution.',
  problems: ['Two Sum (LeetCode 1): O(n²) pairs vs O(n) with a dict', 'Contains Duplicate (LeetCode 217): O(n²), O(n log n), O(n)', 'Best Time to Buy and Sell Stock (LeetCode 121)'],
  mistakes: ['Forgetting hidden loops: "x in list", list.index, s[a:b] and list.pop(0) each walk the data.',
    'Counting only time. Also say the extra space you use (a dict of n items is O(n) space).',
    'Keeping constants: O(2n) is just O(n).']
});

lesson({
  id: 'arrays', title: 'Arrays (Python lists)', short: 'Arrays',
  what: 'A list keeps items in a row. You can jump to any position by its index.',
  life: 'Numbered seats in a cinema row: you go straight to seat 7, but fitting a new person in the middle means everyone after them moves one seat.',
  demos: [{
    name: 'Index, append, insert',
    inputs: [
      { id: 'nums', label: 'List', def: '10, 20, 30, 40' },
      { id: 'at', label: 'Insert at index', def: '1' },
      { id: 'val', label: 'Value', def: '15' }
    ],
    parse(v) {
      const nums = parseNums(v.nums, { max: 9, lo: 0, hi: 99 });
      return { nums, at: parseNum(v.at, 0, nums.length, 'Insert index'), val: parseNum(v.val, 0, 99, 'Value') };
    },
    code: a => [
      'a = ' + pyc(a.nums),
      'x = a[' + Math.min(2, a.nums.length - 1) + ']                  # jump straight to the index',
      'a.append(50)              # add at the end',
      'a.insert(' + a.at + ', ' + a.val + ')' + ' '.repeat(Math.max(1, 12 - String(a.at).length - String(a.val).length)) + '# make room, then place',
      'a.pop(' + a.at + ')                  # take out, then close the gap'
    ].join('\n'),
    trace(a, R) {
      const arr = a.nums.slice();
      const k = Math.min(2, arr.length - 1);
      R.add('a = [', 'A list of ' + arr.length + ' items. The number above each box is its index.', [A('a', arr)]);
      R.add('x = a[', 'a[' + k + '] jumps straight to box ' + k + '. No searching: 1 step, O(1).', [A('a', arr, { cls: { [k]: 'on' } }), V({ x: arr[k] })]);
      arr.push(50);
      R.add('a.append', 'append puts 50 after the last item. Nothing else moves: O(1).', [A('a', arr, { cls: { [arr.length - 1]: 'ok' } })]);
      arr.push('');
      R.add('a.insert', 'To insert at index ' + a.at + ', Python first adds an empty box at the end.', [A('a', arr, { cls: { [arr.length - 1]: 'ghost' } })]);
      let moves = 0;
      for (let j = arr.length - 1; j > a.at; j--) {
        arr[j] = arr[j - 1]; arr[j - 1] = ''; moves++;
        R.add('a.insert', 'Move ' + arr[j] + ' from index ' + (j - 1) + ' to ' + j + '. (' + moves + ' move' + (moves > 1 ? 's' : '') + ' so far)', [A('a', arr, { cls: { [j]: 'on', [j - 1]: 'ghost' } })]);
      }
      arr[a.at] = a.val;
      R.add('a.insert', 'Now index ' + a.at + ' is free. Put ' + a.val + ' there. It took ' + moves + ' moves: inserting is O(n).', [A('a', arr, { cls: { [a.at]: 'ok' } })]);
      const removed = arr[a.at];
      R.add('a.pop(', 'pop(' + a.at + ') takes out ' + removed + '.', [A('a', arr, { cls: { [a.at]: 'bad' } })]);
      arr[a.at] = '';
      moves = 0;
      for (let j = a.at; j < arr.length - 1; j++) {
        arr[j] = arr[j + 1]; arr[j + 1] = ''; moves++;
        R.add('a.pop(', 'Close the gap: move ' + arr[j] + ' from index ' + (j + 1) + ' to ' + j + '.', [A('a', arr, { cls: { [j]: 'on', [j + 1]: 'ghost' } }), V({ removed })]);
      }
      arr.pop();
      R.add('a.pop(', 'The list is one shorter. ' + moves + ' items moved. Removing from the middle is O(n); pop() from the end is O(1).', [A('a', arr), V({ removed })]);
      return arr;
    }
  }],
  cost: [['a[i], a[i] = x', '1 step: O(1).'], ['append, pop()', 'at the end: O(1).'], ['insert, pop(i), remove(x)', 'items shift: O(n).'], ['x in a', 'looks at each item: O(n).']],
  use: 'Most problems give you a list. Think about the index: can you solve it in one pass from left to right, keeping a few variables?',
  problems: ['Best Time to Buy and Sell Stock (LeetCode 121)', 'Move Zeroes (LeetCode 283)', 'Product of Array Except Self (LeetCode 238)'],
  mistakes: ['Off by one: the last index is len(a) - 1, and range(n) stops before n.',
    'Inserting or popping at the front inside a loop: that makes the whole thing O(n²).',
    'Using a[i + 1] on the last item: IndexError. Check the edge first.']
});

lesson({
  id: 'strings', title: 'Strings', short: 'Strings',
  what: 'A string is a row of characters that can never change after it is made.',
  life: 'A printed label: to fix a letter you print a new label. You do not paint over the old one.',
  demos: [{
    name: 'Immutable, then build with join',
    inputs: [{ id: 's', label: 'Word', def: 'cat' }],
    parse: v => ({ s: parseText(v.s, { max: 10, what: 'Word' }) }),
    code: a => [
      's = "' + a.s + '"',
      'try:',
      '    s[0] = "b"              # try to change one letter',
      'except TypeError:',
      '    print("strings cannot change")',
      't = "b" + s[1:]             # build a NEW string',
      'parts = []',
      'for ch in reversed(s):',
      '    parts.append(ch)        # cheap: add to a list',
      'rev = "".join(parts)        # join once at the end',
      'print(rev)'
    ].join('\n'),
    trace(a, R) {
      const s = a.s.split('');
      R.add('s = "', 'A string is a row of characters with indexes, like a list.', [A('s', s)]);
      R.add('s[0] = ', 'But you cannot change a character. Strings are immutable (cannot change).', [A('s', s, { cls: { 0: 'bad' } })]);
      R.add('except TypeError', 'Python stops with TypeError. s is still "' + a.s + '".', [A('s', s, { cls: { 0: 'bad' } }), OUT('printed', 'strings cannot change')]);
      const t = ('b' + a.s.slice(1)).split('');
      R.add('t = "b"', 's[1:] copies "' + a.s.slice(1) + '". Then + makes a brand-new string. s itself is untouched.', [A('s', s, { cls: fill(1, s.length - 1, 'on') }), A('t (new)', t, { cls: allCls(t.length, 'ok') })]);
      const parts = [];
      R.add('parts = []', 'To build a string step by step, collect pieces in a list first.', [A('s', s), A('parts', parts)]);
      for (let i = s.length - 1; i >= 0; i--) {
        R.add('for ch in reversed', 'reversed(s) gives the characters from the end: ch = "' + s[i] + '".', [A('s', s, { cls: { [i]: 'on' }, ptr: { ch: i } }), A('parts', parts)]);
        parts.push(s[i]);
        R.add('parts.append', 'Add "' + s[i] + '" to the list. Adding to a list is cheap.', [A('s', s, { cls: { [i]: 'on' }, ptr: { ch: i } }), A('parts', parts, { cls: { [parts.length - 1]: 'ok' } })]);
      }
      const rev = parts.join('');
      R.add('"".join', 'join glues all pieces once: O(n). Doing rev = rev + ch in a loop copies the whole string every time.', [A('parts', parts), A('rev', rev.split(''), { cls: allCls(rev.length, 'ok') })]);
      R.add('print(rev)', 'Prints "' + rev + '". (Shortcut: s[::-1] gives the same.)', [A('rev', rev.split('')), OUT('printed', rev)]);
      return rev;
    }
  }],
  cost: [['s[i], len(s)', 'O(1).'], ['s + t, s[a:b], s.replace', 'make a new string: O(length).'], ['"".join(parts)', 'O(total length), once.']],
  use: 'Anagrams, palindromes, parsing, counting letters. Turn the string into a list or a Counter when you need to change or count things.',
  problems: ['Valid Anagram (LeetCode 242)', 'Valid Palindrome (LeetCode 125)', 'Longest Common Prefix (LeetCode 14)'],
  mistakes: ['s[0] = "x" raises TypeError. Use list(s), change it, then "".join(...).',
    'Building with result += ch in a big loop. Collect in a list and join once.',
    'Forgetting case and spaces: "Race car" needs .lower() and a filter before you compare.']
});

lesson({
  id: 'hashing', title: 'Hashing: dict and set', short: 'Hashing',
  what: 'A hash function turns a key into a bucket number, so a dict can find a key in about one step.',
  life: 'A coat check: your coat goes on hook 42 and you get ticket 42. You never search all the hooks.',
  demos: [{
    name: 'Keys into buckets',
    inputs: [
      { id: 'keys', label: 'Keys', def: 'cat, dog, act, bird, fish' },
      { id: 'find', label: 'Look for', def: 'act' }
    ],
    parse: v => ({ keys: parseWords(v.keys, { max: 8, maxLen: 8 }), find: parseText(v.find, { max: 8, what: 'Look for' }) }),
    code: a => [
      'SIZE = 8',
      'buckets = [[] for _ in range(SIZE)]',
      '',
      'def toy_hash(key):         # real Python uses a better hash()',
      '    return sum(ord(ch) for ch in key) % SIZE',
      '',
      'def add(key):',
      '    i = toy_hash(key)',
      '    if key not in buckets[i]:',
      '        buckets[i].append(key)    # same bucket = collision',
      '',
      'def contains(key):',
      '    i = toy_hash(key)',
      '    return key in buckets[i]      # look in one bucket only',
      '',
      'for word in ' + pyc(a.keys) + ':',
      '    add(word)',
      'print(contains("' + a.find + '"))'
    ].join('\n'),
    trace(a, R) {
      const SIZE = 8;
      const b = Array.from({ length: SIZE }, () => []);
      const calc = k => { const codes = k.split('').map(c => c.charCodeAt(0)); const s = codes.reduce((x, y) => x + y, 0); return { s, i: s % SIZE, text: k.split('').map((c, j) => c + '=' + codes[j]).join(' + ') }; };
      const P = (hl, ic) => [{ t: 'buckets', name: 'buckets', b: b.map(x => x.slice()), hl: hl || {}, icls: ic || {} }];
      R.add('buckets = [', '8 empty buckets (lists). A dict works like this inside.', P());
      for (const k of a.keys) {
        R.add('add(word)', 'add("' + k + '").', P());
        const h = calc(k);
        R.add(['def add', 1], 'Hash: ' + h.text + ' = ' + h.s + '. ' + h.s + ' % 8 = ' + h.i + '. Bucket ' + h.i + '.', P({ [h.i]: 'on' }));
        if (b[h.i].includes(k)) {
          R.add('if key not in', '"' + k + '" is already in bucket ' + h.i + '. Keys are unique, so nothing is added.', P({ [h.i]: 'on' }, { [h.i + ',' + b[h.i].indexOf(k)]: 'on' }));
          continue;
        }
        const others = b[h.i].slice();
        b[h.i].push(k);
        R.add('buckets[i].append', others.length ? 'Collision: bucket ' + h.i + ' already holds ' + others.map(x => '"' + x + '"').join(', ') + '. "' + k + '" joins the same small list.' : 'Bucket ' + h.i + ' was empty. "' + k + '" goes in.',
          P({ [h.i]: others.length ? 'bad' : 'on' }, { [h.i + ',' + (b[h.i].length - 1)]: 'ok' }));
      }
      R.add('print(contains', 'Now look for "' + a.find + '".', P());
      const h = calc(a.find);
      R.add(['def contains', 1], 'Same hash: ' + h.text + ' = ' + h.s + ', % 8 = ' + h.i + '. Only bucket ' + h.i + ' can hold it.', P({ [h.i]: 'on' }));
      let found = false;
      for (let j = 0; j < b[h.i].length; j++) {
        const hit = b[h.i][j] === a.find;
        R.add('return key in buckets', 'Compare "' + a.find + '" with "' + b[h.i][j] + '": ' + (hit ? 'same. Found it.' : 'different.'), P({ [h.i]: 'on' }, { [h.i + ',' + j]: hit ? 'ok' : 'bad' }));
        if (hit) { found = true; break; }
      }
      if (!b[h.i].length) R.add('return key in buckets', 'Bucket ' + h.i + ' is empty, so "' + a.find + '" is not here.', P({ [h.i]: 'on' }));
      R.add('print(contains', 'Result: ' + pyr(found) + '. We checked ' + (b[h.i].length ? 'one small bucket' : 'one empty bucket') + ', not all ' + a.keys.length + ' keys. That is why dict and set lookups are O(1) on average.', P().concat([OUT('printed', pyr(found))]));
      return { buckets: b, found };
    }
  }, {
    name: 'Two Sum with a dict',
    inputs: [
      { id: 'nums', label: 'nums', def: '2, 7, 11, 15' },
      { id: 'target', label: 'target', def: '9' }
    ],
    parse: v => ({ nums: parseNums(v.nums, { min: 2, max: 10 }), target: parseNum(v.target, -198, 198, 'target') }),
    code: a => [
      'def two_sum(nums, target):',
      '    seen = {}                    # value -> index',
      '    for i, x in enumerate(nums):',
      '        need = target - x        # the partner we want',
      '        if need in seen:',
      '            return [seen[need], i]',
      '        seen[x] = i              # remember x for later',
      '    return []',
      '',
      'print(two_sum(' + pyc(a.nums) + ', ' + a.target + '))'
    ].join('\n'),
    trace(a, R) {
      const nums = a.nums, seen = [];
      const P = (o) => { o = o || {}; return [A('nums', nums, { cls: o.cls, ptr: o.ptr }), M('seen', seen.map(([k, v]) => [String(k), v]), o.m), V(o.v || {})]; };
      R.add('print(two_sum', 'Find two numbers that add up to ' + a.target + '. Return their indexes.', P());
      R.add('seen = {}', 'seen remembers numbers we passed: value -> index. Empty at the start.', P());
      for (let i = 0; i < nums.length; i++) {
        const x = nums[i], need = a.target - x;
        R.add('for i, x in', 'i = ' + i + ', x = ' + x + '.', P({ cls: { [i]: 'on' }, ptr: { i }, v: { x } }));
        R.add('need = target', 'need = ' + a.target + ' - ' + x + ' = ' + need + '. That is the partner we want.', P({ cls: { [i]: 'on' }, ptr: { i }, v: { x, need } }));
        const e = seen.find(s => s[0] === need);
        if (e) {
          R.add('if need in seen', 'Is ' + need + ' in seen? Yes, at index ' + e[1] + '. One dict lookup, no inner loop.', P({ cls: { [i]: 'on', [e[1]]: 'ok' }, ptr: { i }, m: { [String(need)]: 'ok' }, v: { x, need } }));
          R.add('return [seen', 'Return [' + e[1] + ', ' + i + ']: ' + nums[e[1]] + ' + ' + x + ' = ' + a.target + '.', P({ cls: { [i]: 'ok', [e[1]]: 'ok' }, m: { [String(need)]: 'ok' }, v: { x, need } }).concat([OUT('returns', '[' + e[1] + ', ' + i + ']')]));
          return [e[1], i];
        }
        R.add('if need in seen', 'Is ' + need + ' in seen? No.', P({ cls: { [i]: 'on' }, ptr: { i }, v: { x, need } }));
        const old = seen.find(s => s[0] === x);
        if (old) old[1] = i; else seen.push([x, i]);
        R.add('seen[x] = i', 'Remember ' + x + ' at index ' + i + ', so a later number can find it.', P({ cls: { [i]: 'on' }, ptr: { i }, m: { [String(x)]: 'on' }, v: { x, need } }));
      }
      R.add('return []', 'No pair adds up to ' + a.target + '. Return [].', P().concat([OUT('returns', '[]')]));
      return [];
    }
  }],
  cost: [['dict / set: add, find, delete', 'about 1 step each, O(1) on average.'], ['Two Sum with a dict', 'O(n) time, O(n) extra space. Two loops would be O(n²).'], ['Worst case', 'if every key collides, a lookup walks one long list: O(n). Rare in practice.']],
  use: 'When you hear "have I seen this before?", "count", "group", or "find the partner", reach for a dict or set.',
  problems: ['Two Sum (LeetCode 1)', 'Group Anagrams (LeetCode 49)', 'Longest Consecutive Sequence (LeetCode 128)'],
  mistakes: ['Storing x in seen before checking need: with target 6 and x = 3 you would match 3 with itself.',
    'Using a list as a key. Keys must not change: use a tuple, like tuple(sorted(word)).',
    'Reading d[key] for a missing key: KeyError. Use d.get(key, 0) or defaultdict.']
});

lesson({
  id: 'two-pointers', title: 'Two pointers', short: 'Two pointers',
  what: 'Two indexes walk the list, often from both ends toward the middle, to avoid checking every pair.',
  life: 'Two people searching a sorted bookshelf from both ends: each one steps in only when that helps.',
  demos: [{
    name: 'Pair sum in a sorted list',
    inputs: [
      { id: 'nums', label: 'Sorted nums', def: '1, 3, 4, 6, 8, 11' },
      { id: 'target', label: 'target', def: '10' }
    ],
    parse(v) {
      const raw = parseNums(v.nums, { min: 2, max: 12 });
      const nums = raw.slice().sort((x, y) => x - y);
      return { nums, sortedForYou: nums.join() !== raw.join(), target: parseNum(v.target, -198, 198, 'target') };
    },
    code: a => [
      'def pair_sum(nums, target):     # nums must be sorted',
      '    lo, hi = 0, len(nums) - 1',
      '    while lo < hi:',
      '        s = nums[lo] + nums[hi]',
      '        if s == target:',
      '            return [lo, hi]',
      '        if s < target:',
      '            lo += 1             # need bigger: move lo right',
      '        else:',
      '            hi -= 1             # need smaller: move hi left',
      '    return []',
      '',
      'print(pair_sum(' + pyc(a.nums) + ', ' + a.target + '))'
    ].join('\n'),
    trace(a, R) {
      const nums = a.nums;
      let lo = 0, hi = nums.length - 1;
      const P = (c, extra) => [A('nums', nums, { cls: Object.assign(fill(0, nums.length - 1, 'dim'), fill(lo, hi, ''), c || {}), ptr: { lo, hi } })].concat(extra || []);
      R.add('lo, hi = 0', 'lo starts at the smallest number, hi at the biggest.' + (a.sortedForYou ? ' (Your list was sorted first. This method needs sorted numbers.)' : ''), P({ [lo]: 'on', [hi]: 'on' }));
      while (lo < hi) {
        const s = nums[lo] + nums[hi];
        R.add('s = nums[lo]', nums[lo] + ' + ' + nums[hi] + ' = ' + s + '.', P({ [lo]: 'on', [hi]: 'on' }, [V({ s, target: a.target })]));
        if (s === a.target) {
          R.add('return [lo, hi]', s + ' = target. Found: index ' + lo + ' and ' + hi + '.', P({ [lo]: 'ok', [hi]: 'ok' }, [V({ s }), OUT('returns', '[' + lo + ', ' + hi + ']')]));
          return [lo, hi];
        }
        if (s < a.target) {
          const old = nums[lo]; lo++;
          R.add('lo += 1', s + ' is too small. ' + old + ' plus the biggest number is still too small, so ' + old + ' can never work. Move lo right.', P({ [lo - 1]: 'bad', [lo]: 'on', [hi]: 'on' }, [V({ s })]));
        } else {
          const old = nums[hi]; hi--;
          R.add('hi -= 1', s + ' is too big. ' + old + ' plus the smallest number is still too big, so ' + old + ' can never work. Move hi left.', P({ [hi + 1]: 'bad', [lo]: 'on', [hi]: 'on' }, [V({ s })]));
        }
      }
      R.add('return []', 'lo met hi. No pair adds up to ' + a.target + '. Each step threw away one number: O(n).', P({}, [OUT('returns', '[]')]));
      return [];
    }
  }, {
    name: 'Palindrome check',
    inputs: [{ id: 's', label: 'Word', def: 'racecar' }],
    parse: v => ({ s: parseText(v.s, { max: 14, re: /^[a-z0-9]*$/, what: 'Word', allowed: 'letters and digits' }) }),
    code: a => [
      'def is_palindrome(s):',
      '    lo, hi = 0, len(s) - 1',
      '    while lo < hi:',
      '        if s[lo] != s[hi]:',
      '            return False        # mismatch: not a palindrome',
      '        lo += 1',
      '        hi -= 1',
      '    return True',
      '',
      'print(is_palindrome("' + a.s + '"))'
    ].join('\n'),
    trace(a, R) {
      const s = a.s.split('');
      let lo = 0, hi = s.length - 1;
      const good = {};
      const P = (c, extra) => [A('s', s, { cls: Object.assign({}, good, c || {}), ptr: lo <= hi ? { lo, hi } : {} })].concat(extra || []);
      R.add('lo, hi = 0', 'A palindrome reads the same both ways. lo starts at the left end, hi at the right end.', P({ [lo]: 'on', [hi]: 'on' }));
      while (lo < hi) {
        if (s[lo] !== s[hi]) {
          R.add('if s[lo] != s[hi]', '"' + s[lo] + '" and "' + s[hi] + '" are different.', P({ [lo]: 'bad', [hi]: 'bad' }));
          R.add('return False', 'One mismatch is enough: not a palindrome.', P({ [lo]: 'bad', [hi]: 'bad' }, [OUT('returns', 'False')]));
          return false;
        }
        R.add('if s[lo] != s[hi]', '"' + s[lo] + '" and "' + s[hi] + '" match.', P({ [lo]: 'on', [hi]: 'on' }));
        good[lo] = 'ok'; good[hi] = 'ok';
        lo++;
        R.add('lo += 1', 'Move lo one step right.', P());
        hi--;
        R.add('hi -= 1', 'Move hi one step left.', P());
      }
      R.add('return True', 'The pointers met in the middle. Every pair matched: palindrome. O(n) time, O(1) space.', P({}, [OUT('returns', 'True')]));
      return true;
    }
  }],
  cost: [['Time', 'O(n): each step moves a pointer, and they meet after at most n steps.'], ['Space', 'O(1): just two indexes.'], ['If not sorted yet', 'sorting first costs O(n log n).']],
  use: 'Sorted input, pairs or triples with a target sum, reversing in place, palindromes, removing duplicates in place.',
  problems: ['Two Sum II - Input Array Is Sorted (LeetCode 167)', 'Valid Palindrome (LeetCode 125)', 'Container With Most Water (LeetCode 11)', '3Sum (LeetCode 15)'],
  mistakes: ['Using two pointers on an unsorted list for a sum problem. Sort first, or use a dict.',
    'while lo <= hi instead of lo < hi: the same item gets used twice.',
    'Moving the wrong pointer. Say why: "too small, so the left number can never work".']
});

lesson({
  id: 'sliding-window', title: 'Sliding window', short: 'Sliding window',
  what: 'Keep a window [left, right] over the list. Grow the right side; shrink the left side when the window breaks a rule.',
  life: 'A train window: as the train moves, new houses come in on one side and old ones leave on the other.',
  demos: [{
    name: 'Longest substring without repeats',
    inputs: [{ id: 's', label: 'Text', def: 'abcabcbb' }],
    parse: v => ({ s: parseText(v.s, { max: 14, what: 'Text' }) }),
    code: a => [
      'def longest(s):',
      '    last = {}               # char -> last index seen',
      '    left = 0',
      '    best = 0',
      '    for right, ch in enumerate(s):',
      '        if ch in last and last[ch] >= left:',
      '            left = last[ch] + 1    # jump past the repeat',
      '        last[ch] = right',
      '        best = max(best, right - left + 1)',
      '    return best',
      '',
      'print(longest("' + a.s + '"))'
    ].join('\n'),
    trace(a, R) {
      const s = a.s.split('');
      const last = [];
      let left = 0, best = 0, bestStr = '';
      const get = ch => { const e = last.find(x => x[0] === ch); return e ? e[1] : undefined; };
      const P = (right, c, m) => {
        const cls = {};
        if (right >= left) Object.assign(cls, fill(left, right, 'on'));
        Object.assign(cls, c || {});
        const ptr = { left };
        if (right >= 0) ptr.right = right;
        return [A('s', s, { cls, ptr }), M('last', last.map(([k, v]) => ["'" + k + "'", v]), m), V({ left, best, window: right >= left ? "'" + a.s.slice(left, right + 1) + "'" : "''", 'best one': "'" + bestStr + "'" })];
      };
      R.add('last = {}', 'The window is s[left : right + 1]. It must never hold the same letter twice.', P(-1));
      if (!s.length) { R.add('return best', 'Empty text: 0.', P(-1)); return 0; }
      for (let right = 0; right < s.length; right++) {
        const ch = s[right];
        R.add('for right, ch', 'right = ' + right + ': the window takes in "' + ch + '".', P(right, { [right]: 'on' }));
        const p = get(ch);
        if (p !== undefined && p >= left) {
          R.add('if ch in last', '"' + ch + '" is already in the window at index ' + p + '. Repeat!', P(right, { [p]: 'bad', [right]: 'bad' }, { ["'" + ch + "'"]: 'bad' }));
          left = p + 1;
          R.add('left = last[ch]', 'Move left to ' + left + ', just past the old "' + ch + '". The repeat is out of the window.', P(right, { [right]: 'on' }));
        }
        const e = last.find(x => x[0] === ch);
        if (e) e[1] = right; else last.push([ch, right]);
        R.add('last[ch] = right', 'Remember: "' + ch + '" was last seen at index ' + right + '.', P(right, {}, { ["'" + ch + "'"]: 'on' }));
        const len = right - left + 1;
        if (len > best) { best = len; bestStr = a.s.slice(left, right + 1); R.add('best = max', 'Window length ' + len + ' is a new best.', P(right, fill(left, right, 'ok'))); }
        else R.add('best = max', 'Window length ' + len + '. Best stays ' + best + '.', P(right));
      }
      R.add('return best', 'Done in one pass: ' + best + ' ("' + bestStr + '"). Each letter enters and leaves the window at most once: O(n).', P(s.length - 1).concat([OUT('returns', best)]));
      return best;
    }
  }],
  cost: [['Time', 'O(n): right moves n times, left only moves forward.'], ['Space', 'O(k): k = different characters in the window.']],
  use: 'The words "substring", "subarray", "contiguous", "longest / shortest with a rule", "at most k".',
  problems: ['Longest Substring Without Repeating Characters (LeetCode 3)', 'Minimum Window Substring (LeetCode 76)', 'Longest Repeating Character Replacement (LeetCode 424)'],
  mistakes: ['Forgetting "last[ch] >= left": an old copy outside the window must not move left backwards.',
    'Moving left back: left only ever moves right.',
    'Window length is right - left + 1, not right - left.']
});

lesson({
  id: 'stack', title: 'Stack', short: 'Stack',
  what: 'A stack is last in, first out: you only add or take at the top.',
  life: 'A pile of plates: you put a plate on top, and you take the top plate first.',
  demos: [{
    name: 'Valid parentheses',
    inputs: [{ id: 's', label: 'Brackets', def: '{[()]}(' }],
    parse: v => ({ s: parseText(v.s, { max: 16, re: /^[()[\]{}]*$/, what: 'Brackets', allowed: 'the characters ( ) [ ] { }' }) }),
    code: a => [
      'def is_valid(s):',
      '    pairs = {")": "(", "]": "[", "}": "{"}',
      '    stack = []',
      '    for ch in s:',
      '        if ch in "([{":',
      '            stack.append(ch)         # opener: push it',
      '        elif not stack or stack.pop() != pairs[ch]:',
      '            return False             # wrong or missing opener',
      '    return not stack                 # everything closed?',
      '',
      'print(is_valid("' + a.s + '"))'
    ].join('\n'),
    trace(a, R) {
      const s = a.s.split('');
      const st = [];
      const pairs = { ')': '(', ']': '[', '}': '{' };
      const P = (i, c, sc, extra) => [A('s', s, { cls: Object.assign(i >= 0 ? { [i]: 'on' } : {}, c || {}), ptr: i >= 0 ? { ch: i } : {} }), ST('stack', st, sc)].concat(extra || []);
      R.add('stack = []', 'Read left to right. Openers wait on the stack until their closer comes.', P(-1));
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if ('([{'.includes(ch)) {
          st.push(ch);
          R.add('stack.append(ch)', '"' + ch + '" opens. Push it on top of the stack.', P(i, {}, { [st.length - 1]: 'on' }));
          continue;
        }
        if (!st.length) {
          R.add('elif not stack', '"' + ch + '" closes, but the stack is empty. Nothing to close.', P(i, { [i]: 'bad' }));
          R.add('return False', 'Invalid.', P(i, { [i]: 'bad' }, [OUT('returns', 'False')]));
          return false;
        }
        const top = st.pop();
        if (top !== pairs[ch]) {
          R.add('elif not stack', 'Pop "' + top + '". It does not match "' + ch + '" (needs "' + pairs[ch] + '").', P(i, { [i]: 'bad' }, {}, [V({ popped: "'" + top + "'" }, { popped: 'bad' })]));
          R.add('return False', 'Invalid: brackets cross or do not match.', P(i, { [i]: 'bad' }, {}, [OUT('returns', 'False')]));
          return false;
        }
        R.add('elif not stack', 'Pop "' + top + '". It matches "' + ch + '". Both are done.', P(i, { [i]: 'ok' }, {}, [V({ popped: "'" + top + "'" }, { popped: 'ok' })]));
      }
      const ok = st.length === 0;
      R.add('return not stack', ok ? 'The stack is empty: every opener was closed. Valid.' : 'Openers are still waiting on the stack: ' + st.join(' ') + '. Invalid.', P(-1, {}, ok ? {} : allCls(st.length, 'bad'), [OUT('returns', pyr(ok))]));
      return ok;
    }
  }],
  cost: [['push (append), pop, peek (stack[-1])', 'O(1).'], ['Valid parentheses', 'O(n) time, O(n) space.']],
  use: 'Matching pairs, "the most recent unfinished thing", undo, nested structures, "next greater element" (monotonic stack), and DFS without recursion.',
  problems: ['Valid Parentheses (LeetCode 20)', 'Min Stack (LeetCode 155)', 'Daily Temperatures (LeetCode 739)'],
  mistakes: ['Popping an empty list: IndexError. Check "not stack" first.',
    'Forgetting the final check: "((" has no wrong closer but is still invalid.',
    'Using stack[0] for the top. The top is stack[-1].']
});
