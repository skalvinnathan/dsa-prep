# Python cheat sheet for interviews

This is all the Python you need for coding rounds. Type each block yourself once. You do not need classes with inheritance, decorators, async or type hints.

## The cost of common operations

| Operation | Cost | Note |
|---|---|---|
| `a[i]`, `a.append(x)`, `a.pop()` | O(1) | List: fast at the END only |
| `a.insert(0, x)`, `a.pop(0)`, `x in a` | O(n) | Slow. Use a deque or a set |
| `a[i:j]`, `a[::-1]`, `a + b` | O(length) | Makes a copy |
| `sorted(a)`, `a.sort()` | O(n log n) | |
| `d[k]`, `d[k] = v`, `k in d`, `k in s`, `s.add(k)` | O(1) on average | dict and set |
| `q.append(x)`, `q.popleft()` | O(1) | `collections.deque` |
| `heapq.heappush`, `heapq.heappop` | O(log n) | `heap[0]` is the smallest, O(1) |
| `bisect_left(a, x)` | O(log n) | `a` must be sorted |
| `s += ch` in a loop | O(n) each time | Build a list and `"".join(parts)` |

## Lists and strings

```python
a = [3, 1, 2]
a.append(5)            # [3, 1, 2, 5]
a.pop()                # removes and returns 5
a[-1]                  # last item: 2
a[1:3]                 # items 1 and 2: [1, 2]
a[::-1]                # reversed copy
len(a), min(a), max(a), sum(a)
a.sort()               # sorts in place, returns None
b = sorted(a, reverse=True)                # new sorted list
grid = [[0] * 3 for _ in range(2)]         # 2 rows, 3 columns (never [[0] * 3] * 2)

s = "Hello World"
s.lower(), s.upper(), s.split(), s.strip()
s[0], s[-1], s[::-1]
"".join(["a", "b"])    # 'ab'
ch = "a"
ch.isalnum(), ch.isdigit(), ch.isalpha()
ord("a")               # 97
chr(97)                # 'a'
```

## Loops

```python
for i in range(5):               # 0 1 2 3 4
    pass
for i in range(4, -1, -1):       # 4 3 2 1 0
    pass
for i, x in enumerate(a):        # position and value
    pass
for x, y in zip(a, b):           # two lists side by side
    pass
squares = [x * x for x in a if x > 1]      # list built in one line
```

## dict and set

```python
d = {}
d["a"] = 1
d.get("zzz", 0)                  # 0, no error
for key, value in d.items():
    pass
if "a" in d:
    del d["a"]

seen = set()
seen.add(3)
3 in seen                        # True
seen.discard(3)                  # no error if missing
```

## The three helpers: Counter, defaultdict, deque

```python
from collections import Counter, defaultdict, deque

counts = Counter("banana")       # {'a': 3, 'n': 2, 'b': 1}
counts.most_common(2)            # [('a', 3), ('n', 2)]

groups = defaultdict(list)       # a missing key starts as an empty list
groups["x"].append(1)

q = deque([1, 2])
q.append(3)                      # add on the right
q.popleft()                      # remove from the left: 1
```

## heapq (a min-heap on a plain list)

```python
import heapq

h = []
heapq.heappush(h, 5)
heapq.heappush(h, 2)
h[0]                             # 2: smallest, without removing
heapq.heappop(h)                 # removes and returns 2
tasks = []
heapq.heappush(tasks, (3, "write"))     # tuples compare by the first item
heapq.heappush(tasks, (1, "test"))
tasks[0]                         # (1, 'test')
big = []
heapq.heappush(big, -7)          # max-heap trick: push negatives
-big[0]                          # 7
```

## Sorting with a key

```python
people = [("asha", 31), ("ravi", 28)]
people.sort(key=lambda p: p[1])                  # by age
people.sort(key=lambda p: (-p[1], p[0]))         # age high to low, then name
intervals = [[5, 8], [1, 3]]
intervals.sort()                                 # lists sort by first item, then second
```

## Useful one-liners

```python
float("inf"), float("-inf")      # bigger / smaller than any number
7 // 2, 7 % 2                    # 3 and 1
(7 + 2 - 1) // 2                 # divide and round up: 4
a, b = b, a                      # swap
x = 5 if a else 0                # short if
for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):    # the 4 grid directions
    pass
```

## A class (for "design a ..." problems)

```python
class Counter3:
    def __init__(self):
        self.count = 0           # state lives on self

    def add(self):
        self.count += 1
        return self.count
```

## Recursion with memory

```python
from functools import lru_cache

@lru_cache(None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```
