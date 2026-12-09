from collections import Counter, defaultdict, deque
import heapq

# slicing: a[start:stop:step], stop not included
a = [10, 20, 30, 40]
a[1:3]        # [20, 30]
a[::-1]       # reversed copy: [40, 30, 20, 10]
a[-1]         # last item: 40

# loops
for i, x in enumerate(a): ...       # index and item
for x, y in zip(a, a[1:]): ...      # neighbours: (10, 20), (20, 30) ...
for i in range(len(a) - 1, -1, -1): ...  # indexes backwards

# sorting
people = [("ann", 31), ("bob", 25)]
people.sort(key=lambda p: p[1])     # by age
words = ["hi", "abc", "ok"]
sorted(words, key=lambda w: (-len(w), w))  # ['abc', 'hi', 'ok']

# dict tools
count = Counter("banana")           # {'a': 3, 'n': 2, 'b': 1}
count.most_common(1)                # [('a', 3)]
groups = defaultdict(list)          # missing key starts as []
groups["fruit"].append("apple")
d = {}
d.get("x", 0)                       # 0 when "x" is missing

# strings
"a,b,c".split(",")                  # ['a', 'b', 'c']
"-".join(["a", "b"])                # 'a-b'
"Hi".lower(), "hi".upper()
"a1".isalnum(), "7".isdigit(), "x".isalpha()
ord("a"), chr(97)                   # 97, 'a'

# queue and heap
q = deque([1, 2])
q.append(3); q.popleft()            # 1
h = []
heapq.heappush(h, 5); heapq.heappop(h)  # smallest first
heapq.heappush(h, -5)               # max-heap trick: push negatives
