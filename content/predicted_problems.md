# 12 predicted problems


These are likely TYPES, drawn from questions candidates reported in 2024 to 2026 posts. They are not leaks. Your real questions will be different and usually wrapped in a story. What transfers is the pattern, the clarifying habit and the testing habit.

Reported frequency (rough, from about 45 reported rows): graph, grid and tree traversal is the most common (about 16 rows; multi-source BFS in at least 5 separate reports). Then design-a-class over a stream or time window (about 9), intervals and heaps (about 8), binary search (about 7), DP (about 6), trie and strings (about 6), prefix sums and windows (about 6), union-find (3).

How Google coding rounds differ from LeetCode (reported):
- The prompt is vague or wrapped in a story. You must scope it.
- One base problem, then 1 to 3 follow-ups that change a constraint.
- No code execution. Plain editor or Google Doc. No autocomplete. You test by hand.


## The 45-minute clock


A standard Hire-level clock for any 45-minute round (each problem below adjusts it):
- 0 to 3: hello, small talk, maybe one line about you.
- 3 to 8: restate, clarify, one example agreed.
- 8 to 12: brute force and its cost (say it, do not code it unless asked).
- 12 to 17: better idea, cost, interviewer agrees.
- 17 to 31: code.
- 31 to 37: dry run 2 or 3 tests, fix your own bug.
- 37 to 43: follow-ups.
- 43 to 45: your question to them.



<!--problem R1-1-->
### R1-1. Nearest server on a grid (multi-source BFS)


Why this type: multi-source BFS is the single most repeated pattern in reported L4 rounds (cafes, two friends sharing a cab, phone-screen BFS with follow-ups).

**Prompt (as I would say it):** "We have a data centre floor as a grid. Some cells are servers, some are walls, the rest is open floor. For every open spot, I want to know how far it is to the closest server. Walking is up, down, left, right."

**Clarifying questions a strong candidate asks:**
- What is the input format? (Assume a list of strings: `S` server, `#` wall, `.` open.)
- What do I return for walls and for cells no server can reach? (Agree: -1.)
- How big can the grid be? (Up to about 1,000 x 1,000.)
- Can there be zero servers? (Yes: all -1.)
- Is distance counted in steps, and can I walk through a server cell? (Steps; yes.)

<!--hints-->
**Hints I would give if stuck:**
1. "How would you do it for one server?" (BFS.)
2. "Do you need a separate BFS for each server?"
3. "What if all servers start at the same time, like water spreading?"

<!--solution-->
**Brute force:** BFS from every open cell until it meets any server. Cost O((R x C)^2) time, O(R x C) space. Too slow at 10^6 cells.

**Intended approach:** put every server in the queue at distance 0, then run one BFS. The first time BFS reaches a cell is the shortest distance from the nearest server. Cost O(R x C) time and space.

```python
from collections import deque


def nearest_server(grid):
    """For each open cell, steps to the nearest 'S'. Walls '#' and unreachable cells get -1."""
    rows, cols = len(grid), len(grid[0])
    dist = [[-1] * cols for _ in range(rows)]
    queue = deque()
    for r in range(rows):                      # put ALL servers in the queue first
        for c in range(cols):
            if grid[r][c] == "S":
                dist[r][c] = 0
                queue.append((r, c))
    while queue:
        r, c = queue.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if (0 <= nr < rows and 0 <= nc < cols
                    and grid[nr][nc] != "#" and dist[nr][nc] == -1):
                dist[nr][nc] = dist[r][c] + 1   # first visit = shortest distance
                queue.append((nr, nc))
    return dist


assert nearest_server(["S.."]) == [[0, 1, 2]]
assert nearest_server(["S.S"]) == [[0, 1, 0]]
assert nearest_server(["S#.", "..."]) == [[0, -1, 4], [1, 2, 3]]
assert nearest_server(["..", ".."]) == [[-1, -1], [-1, -1]]   # no server at all
assert nearest_server(["S#.", "##."]) == [[0, -1, -1], [-1, -1, -1]]  # walled off
```

**Follow-ups and short answers:**
- "Which open cell is farthest from all servers?" Take the maximum of the result. Same O(R x C).
- "A new server comes online. Update fast." Run a BFS from the new server only, and only push a cell if the new distance is smaller than the stored one. It stops early in areas that are already close to a server.
- "Diagonal moves cost the same." Add the 4 diagonal directions. Still BFS, because every step costs 1. If steps have different costs, switch to Dijkstra.

<!--after-->
**Hire-level 45 minutes:** clarify and agree -1 rules by minute 7; say brute force and why it is slow by 10; say "multi-source BFS, O(R x C)" by 13; code done by 25; dry run on a 2 x 3 grid with a wall by 31; two follow-ups by 40.
<!--end-->

<!--problem R1-2-->
### R1-2. The meeting cafe (BFS from each friend)


Why this type: a 2025 L4 onsite report describes exactly this shape (friends, cafes, minimise the worst trip; the candidate got there with the hint "how would you do it in real life?"). Similar "meeting point" and "share a cab" BFS problems appear in other reports.

**Prompt:** "A town is a network of places joined by roads, all roads the same length. Some of my friends live at some places. Some places are cafes. Pick a cafe so that the friend with the longest trip travels as little as possible. If no cafe works, tell me."

**Clarifying questions:**
- Roads two-way? Same length? (Yes and yes, so BFS.)
- Can the graph have cycles or be disconnected? (Both.)
- "No cafe works" means some friend cannot reach it? (Yes: return None.)
- Ties? (Any of them; I will return the first in the list.)
- Sizes: n places, F friends, C cafes. (n up to 10^4, F small, about 10.)

<!--hints-->
**Hints:**
1. "How would you solve it for one friend?"
2. "In real life, each friend starts walking. What does each friend need to know about each cafe?"
3. "Can you store, per place, the worst distance seen so far?"

<!--solution-->
**Brute force:** for every cafe, BFS to every friend. O(C x (n + E)), fine if C is small, bad if C is large.

**Intended approach:** BFS once from each friend (F BFS runs). Keep, for every node, the worst distance so far and how many friends reached it. Then scan the cafes. O(F x (n + E)) time, O(n + E) space. Say out loud: "if cafes are fewer than friends, BFS from the cafes instead: cost is min(F, C) BFS runs."

```python
from collections import deque


def bfs(graph, start):
    dist = {start: 0}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for nxt in graph[node]:
            if nxt not in dist:
                dist[nxt] = dist[node] + 1
                queue.append(nxt)
    return dist


def best_cafe(n, edges, friends, cafes):
    """Cafe that minimises the longest trip of any friend. None if no cafe is reachable by all."""
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    worst = [0] * n          # longest distance of any friend to this node
    reached_by = [0] * n     # how many friends can reach this node
    for f in friends:
        for node, d in bfs(graph, f).items():
            worst[node] = max(worst[node], d)
            reached_by[node] += 1
    best = None
    for c in cafes:
        if reached_by[c] == len(friends):
            if best is None or worst[c] < worst[best]:
                best = c
    return best


# path 0-1-2-3-4, friends at both ends, cafes at 1 and 2: cafe 2 has worst trip 2
assert best_cafe(5, [(0, 1), (1, 2), (2, 3), (3, 4)], [0, 4], [1, 2]) == 2
# cycle is fine (visited set stops loops)
assert best_cafe(4, [(0, 1), (1, 2), (2, 3), (3, 0)], [0, 2], [1, 3]) == 1
# cafe 3 is in another component: unreachable
assert best_cafe(4, [(0, 1), (1, 2)], [0, 2], [3]) is None
# a friend can sit in the cafe
assert best_cafe(3, [(0, 1), (1, 2)], [1], [0, 1]) == 1
```

**Follow-ups:**
- "Roads have different lengths." Dijkstra from each friend: O(F x E log n).
- "Minimise the total travel, not the worst trip." Keep a sum instead of a max. Same cost.
- "Many queries with different friend groups on the same town." If n is small, precompute all-pairs distances once (n BFS runs, O(n x (n + E)), O(n^2) memory); then each query is O(F x C).

<!--after-->
**Hire-level 45 minutes:** clarify to "BFS, unweighted, may be disconnected" by 7; brute force by 10; F BFS runs with worst/reached arrays by 15; code by 28 (helper `bfs` first); dry run on a 5-node path by 34; weighted and sum follow-ups by 42.
<!--end-->

<!--problem R1-3-->
### R1-3. Distinct clients in the last K seconds (design a class)


Why this type: "design a class over a time window" is the most Google-flavoured pattern in the reports: distinct clients in the last K seconds (a Strong Hire round in a 2025 India L4 report), show a message only if not shown in the last 10 seconds (two separate 2025 reports), rate limiter (a 2025 US phone screen). The scripted mock page uses this problem.

**Prompt:** "Build a small component for a server. It is told each time a client makes a request. At any moment someone can ask: how many different clients did we see in the last K seconds?"

**Clarifying questions:**
- API names? (`add_event(timestamp, client_id)`, `get_count(now)`.)
- Timestamps: integers in seconds? In non-decreasing order? (Yes and yes, for now.)
- Window: is an event at exactly `now - K` inside? (Agree: window is `(now - K, now]`, so no.)
- Same client many times counts once? (Yes.)
- Call volume? Read-heavy or write-heavy? (Both frequent.)

<!--hints-->
**Hints:**
1. "Which events can you throw away forever?"
2. "Events leave the window in the same order they arrived. Which data structure gives you that?"
3. "How do you know a client has no events left in the window?"

<!--solution-->
**Brute force:** store all events in a list; on `get_count` scan and build a set of clients with a recent timestamp. O(total events) per query; memory grows forever.

**Intended approach:** a deque of events in time order plus a dict `client -> events in window`. When time moves forward, pop old events from the left and decrement; delete the client when the count hits 0. The answer is `len(dict)`. Each event is added once and removed once, so cost is amortised O(1) per call. Memory O(events in window).

```python
from collections import deque


class DistinctClients:
    """Count distinct clients seen in the last k seconds: window is (now - k, now]."""

    def __init__(self, k):
        self.k = k
        self.events = deque()   # (timestamp, client_id), oldest on the left
        self.count = {}         # client_id -> number of its events inside the window

    def add_event(self, timestamp, client_id):
        # assumes timestamps arrive in non-decreasing order (ask!)
        self.events.append((timestamp, client_id))
        self.count[client_id] = self.count.get(client_id, 0) + 1
        self._evict(timestamp)

    def get_count(self, now):
        self._evict(now)
        return len(self.count)

    def _evict(self, now):
        while self.events and self.events[0][0] <= now - self.k:
            _, cid = self.events.popleft()
            self.count[cid] -= 1
            if self.count[cid] == 0:
                del self.count[cid]


d = DistinctClients(10)
d.add_event(1, "a")
d.add_event(2, "b")
d.add_event(3, "a")
assert d.get_count(3) == 2
assert d.get_count(11) == 2     # t=1 left the window, but "a" also came at t=3
assert d.get_count(12) == 1     # t=2 ("b") has left
assert d.get_count(13) == 0     # window empty
d.add_event(20, "c")
assert d.get_count(20) == 1
```

**Follow-ups:**
- "Memory: a few clients send millions of events." Keep only the last time per client, in an `OrderedDict` ordered by last time. Memory O(distinct clients in window). Code below (tested).
- "Events can arrive out of order." Keep `last_seen[client] = max(...)` and a min-heap of (timestamp, client). When evicting, pop the heap top and only delete the client if that timestamp is still its `last_seen` (lazy delete). O(log n) per event.
- "Is it really O(1) at scale?" Amortised O(1) per call, but one call can evict many events (worst case O(n)). Across machines: shard by client id; the total is the sum of shards because a client lives on one shard. For huge volume, approximate counting (HyperLogLog per second, merged over K seconds).
- Related variants that were reported: "print a message only if it was not printed in the last 10 seconds", and a second version where a suppressed message also restarts its 10 seconds. Both are below.

```python
from collections import OrderedDict


class DistinctClientsSmall:
    """Follow-up: memory O(distinct clients in window), not O(events)."""

    def __init__(self, k):
        self.k = k
        self.last_seen = OrderedDict()   # client -> last time; oldest first

    def add_event(self, timestamp, client_id):
        self.last_seen[client_id] = timestamp
        self.last_seen.move_to_end(client_id)    # now the newest
        self._evict(timestamp)

    def get_count(self, now):
        self._evict(now)
        return len(self.last_seen)

    def _evict(self, now):
        while self.last_seen:
            client, ts = next(iter(self.last_seen.items()))
            if ts > now - self.k:
                break
            self.last_seen.popitem(last=False)


class MessageDedupe:
    """Follow-up: print a message only if the same text was not PRINTED in the last 10 s."""

    def __init__(self, window=10, suppressed_extends=False):
        self.window = window
        self.suppressed_extends = suppressed_extends   # variant 2 from the reports
        self.last = {}

    def should_print(self, timestamp, message):
        prev = self.last.get(message)
        ok = prev is None or timestamp - prev >= self.window
        if ok or self.suppressed_extends:
            self.last[message] = timestamp
        return ok


s = DistinctClientsSmall(10)
for t, c in [(1, "a"), (2, "b"), (3, "a")]:
    s.add_event(t, c)
assert [s.get_count(t) for t in (3, 11, 12, 13)] == [2, 2, 1, 0]

m = MessageDedupe()
assert [m.should_print(t, "x") for t in (0, 5, 10, 15, 20)] == [True, False, True, False, True]
m2 = MessageDedupe(suppressed_extends=True)
assert [m2.should_print(t, "x") for t in (0, 5, 10, 15, 26)] == [True, False, False, False, True]
```

<!--after-->
**Hire-level 45 minutes:** see the full scripted mock page.
<!--end-->

<!--problem R1-4-->
### R1-4. Smallest missing number in a stream (design a class: hash set + moving pointer)


Why this type: reported in a 2025 L4 onsite (Lean Hire, then the committee asked for an extra round on testing) and in a 2025 L3 report. The interviewer wanted several approaches with reasons, then tests, then "what if the counter overflows". This is also the hash-map-plus-pointer pattern.

**Prompt:** "Messages come in with sequence numbers starting from 1. Some come late, some twice. At any time I want to know the first sequence number we are still missing."

**Clarifying questions:**
- Numbers start at 1? Always positive? (Yes.)
- Duplicates possible? (Yes, ignore them.)
- Which call is more frequent? (`get` is called often.)
- Can numbers be removed later? (Not now. Maybe a follow-up.)
- How large can numbers be? (Up to 2^63.)

<!--hints-->
**Hints:**
1. "Every time someone calls `get`, are you redoing work you already did?"
2. "Once a number is present, can the answer ever go below it?"
3. "What could a single integer remember for you?"

<!--solution-->
**Approaches to say (the interviewer wanted several):**
- Brute force: keep a set; on `get`, count up from 1 until a number is missing. O(answer) per `get`.
- Sort on each `get`: O(n log n) per call. Worse.
- Intended: a set plus a pointer `answer`. Everything below the pointer is present. On `add`, move the pointer forward while the number is present. The pointer only moves forward, so the total pointer work is at most n over all calls: amortised O(1) per `add`, O(1) per `get`. O(n) memory.

```python
import heapq


class SmallestMissing:
    """add(y) for y >= 1; get() returns the smallest positive integer not added yet."""

    def __init__(self):
        self.present = set()
        self.answer = 1          # every number below answer is present

    def add(self, y):
        self.present.add(y)
        while self.answer in self.present:   # pointer only moves forward
            self.answer += 1

    def get(self):
        return self.answer


class SmallestMissingWithRemove(SmallestMissing):
    """Follow-up: remove(y) too. Holes below the pointer live in a min-heap (lazy delete)."""

    def __init__(self):
        super().__init__()
        self.holes = []

    def remove(self, y):
        if y in self.present:
            self.present.remove(y)
            if y < self.answer:
                heapq.heappush(self.holes, y)

    def get(self):
        while self.holes and self.holes[0] in self.present:   # hole was filled again
            heapq.heappop(self.holes)
        return self.holes[0] if self.holes else self.answer


s = SmallestMissing()
assert s.get() == 1
for y in (2, 3, 7):
    s.add(y)
assert s.get() == 1
s.add(1)
assert s.get() == 4
s.add(3)                    # duplicate is harmless
assert s.get() == 4

r = SmallestMissingWithRemove()
for y in (1, 2, 3, 4):
    r.add(y)
assert r.get() == 5
r.remove(2)
r.remove(4)
assert r.get() == 2
r.add(2)
assert r.get() == 4
```

**Follow-ups:**
- "Now numbers can be removed." A removed number below the pointer becomes a hole; keep holes in a min-heap, and skip holes that were added back (lazy delete). `get` and `remove` are O(log n) amortised. In the code above.
- "Overflow?" Python ints do not overflow. In Java or C++, use a 64-bit counter; at 2^63 the stream would have to deliver more messages than is physically possible, so say that and move on.
- "Memory grows forever." Everything below the pointer can be deleted from the set, because the pointer already proves it is present. Memory becomes O(numbers above the pointer).

<!--after-->
**Hire-level 45 minutes:** clarify by 6; say three approaches with costs by 13 (this interviewer type wants options); code by 22 (it is short); dry run with duplicates and a late `1` by 28; removal follow-up coded by 40; overflow and memory answers by 44.
<!--end-->

<!--problem R1-5-->
### R1-5. How many meeting rooms (intervals + heap)


Why this type: Meeting Rooms II as a warm-up, then Meeting Rooms III as the follow-up, is reported in a June 2025 L4 onsite; a December 2025 mock from a recruiter used Meeting Rooms III. Interval and sweep questions appear in about 8 reports.

**Prompt:** "Here is a list of meetings for tomorrow, each with a start and end time. How many rooms do we need so no two meetings share a room at the same time?"

**Clarifying questions:**
- Is a meeting ending at 10 and one starting at 10 a clash? (No: end is exclusive.)
- Input sorted? (No.)
- Empty list? (Return 0.)
- Times are integers? (Yes; any comparable numbers work.)

<!--hints-->
**Hints:**
1. "If you sort by start time, what do you need to know when the next meeting starts?"
2. "Which room becomes free first?"
3. "Which structure gives you the smallest end time quickly?"

<!--solution-->
**Brute force:** for every time point, count meetings covering it; take the max. O(n x T) where T is the time range, or O(n^2) checking each start against all meetings.

**Intended approach:** sort by start. Keep a min-heap of end times of rooms in use. For each meeting, if the earliest-ending room is free by the start, reuse it; otherwise open a new room. The heap size at the end is the answer. O(n log n) time, O(n) space. Alternative to mention: sort all starts and all ends separately and sweep with two pointers, same cost.

```python
import heapq


def min_rooms(meetings):
    """meetings: list of (start, end), end exclusive. Fewest rooms so nothing overlaps."""
    ends = []                                    # min-heap of end times of busy rooms
    for start, end in sorted(meetings):
        if ends and ends[0] <= start:            # earliest room is free again: reuse it
            heapq.heapreplace(ends, end)
        else:
            heapq.heappush(ends, end)
    return len(ends)


assert min_rooms([]) == 0
assert min_rooms([(0, 30), (5, 10), (15, 20)]) == 2
assert min_rooms([(7, 10), (2, 4)]) == 1
assert min_rooms([(1, 5), (5, 10)]) == 1          # touching is not overlapping
assert min_rooms([(1, 10), (2, 9), (3, 8), (9, 12)]) == 3
```

**Follow-ups:**
- "Tell me which room each meeting gets." Keep (end, room_id) in the heap, plus a counter for new room ids.
- "Rooms are fixed (n rooms); meetings that cannot start wait; which room is used most?" That is R2-5 below (two heaps).
- "Output the timeline: for each period, who is in a meeting." Sweep line: make (time, +1/-1, name) events, sort, and emit a segment whenever time changes. A 2025 report got Strong Hire on this version; edge cases are equal start and end times.

<!--after-->
**Hire-level 45 minutes:** clarify the 10-and-10 case by 5; brute force by 8; heap idea by 12; code by 20; tests including touching meetings by 26; room-assignment follow-up coded by 35; timeline follow-up explained by 43.
<!--end-->

<!--problem R1-6-->
### R1-6. Smallest machine capacity (binary search on the answer)


Why this type: binary search appears in about 7 reports, usually as the step after a first approach: "separate squares" (binary search on a real number) in a 2025 India L4 screen, binary search over runs and over prefix sums in other reports. "Split array largest sum" (LC 410) appears in a 2026 sighting list.

**Prompt:** "We have a queue of jobs with sizes. Each day the machine processes jobs in order until adding the next job would go over its daily capacity. We must finish everything in D days. What is the smallest capacity that works?"

**Clarifying questions:**
- Jobs must stay in order and cannot be split? (Yes.)
- Sizes positive integers? (Yes.)
- Can D be larger than the number of jobs? (Yes.)
- Sizes up to 500, n up to 5 x 10^4.

<!--hints-->
**Hints:**
1. "If I give you a capacity, can you check if it works?"
2. "If 15 works, does 16 work?"
3. "What is the smallest and largest possible answer?"

<!--solution-->
**Brute force:** try capacity = max(jobs), max+1, ... and simulate each: O(n x sum(jobs)).

**Intended approach:** if capacity c works, any bigger capacity also works. That "monotonic yes/no" means binary search on c between max(jobs) and sum(jobs). Each check is a greedy O(n) pass. Total O(n log(sum)). O(1) extra space.

```python
def min_capacity(jobs, days):
    """Jobs run in order, never split. Smallest daily capacity that finishes in `days` days."""

    def days_needed(cap):
        used, load = 1, 0
        for job in jobs:
            if load + job > cap:      # start a new day
                used += 1
                load = 0
            load += job
        return used

    lo, hi = max(jobs), sum(jobs)     # answer is always inside [lo, hi]
    while lo < hi:
        mid = (lo + hi) // 2
        if days_needed(mid) <= days:  # mid works: try smaller
            hi = mid
        else:
            lo = mid + 1
    return lo


assert min_capacity([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5) == 15
assert min_capacity([3, 2, 2, 4, 1, 4], 3) == 6
assert min_capacity([1, 2, 3, 1, 1], 4) == 3
assert min_capacity([5], 1) == 5
assert min_capacity([2, 2, 2], 10) == 2       # more days than jobs
```

**Follow-ups:**
- "Why is the greedy check correct?" Packing each day as full as possible can never use more days than any other packing with the same capacity.
- "The answer is a real number (like cutting a shape into two equal areas)." Binary search on floats: loop a fixed number of times (for example 100) or until `hi - lo < 1e-6`.
- "Jobs can be done in any order." Now it is bin packing, which is NP-hard; say so, and offer a heuristic (largest first) or exact search for small n.

<!--after-->
**Hire-level 45 minutes:** clarify order and splitting by 6; brute force by 9; "monotonic, so binary search" by 14; write the check first, then the search, by 26; dry run on [3,2,2,4,1,4], D=3 by 32; follow-ups by 42. Common bug to check aloud: `lo < hi` with `hi = mid` and `lo = mid + 1`.
<!--end-->

<!--part-->
## Round 2 style (a notch harder)


Round 2 problems in reports are often "medium that turns hard in the follow-up". Expect less help and higher speed.



<!--problem R2-1-->
### R2-1. Earliest arrival by train (Dijkstra on time)


Why this type: an "earliest-arrival train schedule" round is in a 2025 L4 offer report; Dijkstra is named in several 2026 L4 reports. If you get topological sort instead (course schedule, build order, "can we pin a player's rank from match results", "build a matrix with conditions"), the core is Kahn's algorithm: count incoming edges, start from nodes with 0, remove them one by one; a cycle exists if not all nodes are removed.

**Prompt:** "You get a timetable of trains: from, to, departure time, arrival time. I am at station A at time t. What is the earliest I can reach station B?"

**Clarifying questions:**
- Can I change trains instantly? (Yes, if the next train departs at or after I arrive. Follow-up may add transfer time.)
- Do trains run once, not daily? (Once.)
- Arrival always after departure? (Yes.)
- Unreachable? (Return -1.) Already at B? (Return t.)
- Size: up to 10^5 trains.

<!--hints-->
**Hints:**
1. "What is the state when you stand at a station?"
2. "Which station should you expand next?"
3. "Can arriving later ever help you?"

<!--solution-->
**Brute force:** try all paths with DFS: exponential. Or repeatedly relax all trains until nothing changes (Bellman-Ford style): O(stations x trains).

**Intended approach:** Dijkstra where the "distance" is the time you are at a station. From a station at time t, you can take any train leaving at or after t. Arrival times only get later along a path, so the greedy "pop the earliest time" is safe. O(T log T) time, O(T) space.

```python
import heapq
from collections import defaultdict


def earliest_arrival(trains, start, dest, t0):
    """trains: (from, to, depart, arrive). You are at `start` at time t0.
    You can board any train whose depart >= the time you are at that station.
    Return the earliest arrival time at dest, or -1."""
    leaving = defaultdict(list)
    for frm, to, dep, arr in trains:
        leaving[frm].append((dep, arr, to))
    best = {start: t0}                  # earliest known time at each station
    heap = [(t0, start)]
    while heap:
        t, station = heapq.heappop(heap)
        if station == dest:
            return t                    # first pop of dest is the earliest
        if t > best[station]:
            continue                    # stale heap entry
        for dep, arr, to in leaving[station]:
            if dep >= t and arr < best.get(to, float("inf")):
                best[to] = arr
                heapq.heappush(heap, (arr, to))
    return -1


T = [("A", "B", 1, 5), ("A", "C", 2, 3), ("C", "B", 3, 4), ("B", "D", 5, 9), ("B", "D", 4, 6)]
assert earliest_arrival(T, "A", "B", 0) == 4        # A->C->B beats the direct train
assert earliest_arrival(T, "A", "D", 0) == 6        # catch the 4 o'clock B->D
assert earliest_arrival(T, "B", "D", 5) == 9        # the 4 o'clock train has gone; wait for 5
assert earliest_arrival(T, "A", "D", 3) == -1       # every train out of A has left
assert earliest_arrival(T, "A", "A", 7) == 7
assert earliest_arrival(T, "D", "A", 0) == -1
```

**Follow-ups:**
- "A transfer needs m minutes." Use `dep >= t + m` except at the start station.
- "Fewest train changes instead of earliest time." BFS where one level = one train ride, or Dijkstra on (changes, time).
- "Make it faster for millions of trains." Connection scan: sort all trains by departure once, one pass, update best arrival per station. O(T) after sorting. Or sort each station's trains by departure and binary search to skip trains that left already.

<!--after-->
**Hire-level 45 minutes:** clarify transfers and "already there" by 6; say Bellman-Ford style brute force by 9; Dijkstra with "time at station" by 14; code by 28; dry run on a 4-station example including a missed train by 34; transfer-time and fewest-changes follow-ups by 43.
<!--end-->

<!--problem R2-2-->
### R2-2. Islands appear one by one (union-find)


Why this type: Number of Islands as an opener with a "dynamic" follow-up is in a 2026 sighting list; union-find was the intended answer in 3 reports, and one 2026 candidate felt he lost a round for not reaching it.

**Prompt:** "A map is all water. Land is added one cell at a time. After each addition, tell me how many islands there are. Islands connect up, down, left, right."

**Clarifying questions:**
- Can the same cell be added twice? (Yes: count does not change.)
- Grid size? (Up to 10^4 x 10^4, but only up to 10^5 additions. So the grid is sparse: use a dict, not a 2-D array.)
- Is land ever removed? (Not now.)

<!--hints-->
**Hints:**
1. "When a cell is added, what can happen to the count? It can go up by one, or ...?"
2. "How do you know two neighbours already belong to the same island?"
3. "Do you know a structure that merges groups and answers 'same group?' fast?"

<!--solution-->
**Brute force:** after each addition, run BFS over all land: O(k^2) for k additions.

**Intended approach:** union-find (disjoint set). Each new cell is a new island (+1). For each land neighbour in a different set, union them (-1). With path compression (and union by size if asked), each operation is nearly O(1): total O(k x α(k)). Memory O(k).

```python
def islands_after_each(rows, cols, positions):
    """Water grid; land is added cell by cell. Return the island count after each addition."""
    parent = {}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]     # path halving keeps trees flat
            x = parent[x]
        return x

    count, out = 0, []
    for r, c in positions:
        if (r, c) in parent:                  # same cell added twice
            out.append(count)
            continue
        parent[(r, c)] = (r, c)
        count += 1                            # new island of one cell...
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and (nr, nc) in parent:
                a, b = find((r, c)), find((nr, nc))
                if a != b:                    # ...that merges with each distinct neighbour island
                    parent[a] = b
                    count -= 1
        out.append(count)
    return out


assert islands_after_each(3, 3, [(0, 0), (0, 1), (1, 2), (2, 1)]) == [1, 1, 2, 3]
assert islands_after_each(3, 3, [(0, 0), (0, 2), (0, 1)]) == [1, 2, 1]   # bridge joins two
assert islands_after_each(1, 1, [(0, 0), (0, 0)]) == [1, 1]
assert islands_after_each(3, 3, [(0, 1), (1, 0), (1, 2), (2, 1), (1, 1)]) == [1, 2, 3, 4, 1]
```

**Follow-ups:**
- "Also report the size of the biggest island." Keep `size[root]`; when you union, add sizes and update a running max.
- "Land can also be removed." Union-find cannot split sets. If all operations are known up front, process them in reverse (removal becomes addition). Online: rebuild the affected island with BFS.
- "Why path compression?" Without it a chain can become O(k) long, so finds are O(k). Union by size or rank alone also bounds it to O(log k).

<!--after-->
**Hire-level 45 minutes:** clarify duplicates and sparsity by 6; BFS brute force by 9; union-find idea by 13; write `find` first, then the loop, done by 27; dry run with a "bridge" cell joining two islands by 33; size and removal follow-ups by 43.
<!--end-->

<!--problem R2-3-->
### R2-3. Count paths across a grid, then add checkpoints (DP with a follow-up)


Why this type: this exact shape (start bottom-left, end bottom-right, moves right / up-right / down-right; then checkpoints; then checkpoints in a given order) is in a Nov 2024 L4 phone screen and came back in a 2025 L4 onsite (where the candidate had an off-by-one he found only in the dry run).

**Prompt:** "A grid with n rows and m columns. Start in the bottom-left cell, finish in the bottom-right cell. Each move goes one column right: straight, diagonally up, or diagonally down. How many different paths are there?"

**Clarifying questions:**
- Row 0 is the top? (Say your convention out loud.)
- Can n or m be 1? (Yes.)
- Answer can be huge: return exact (Python) or modulo 10^9 + 7? (Ask. Python is exact; mention modulo.)
- Blocked cells? (Not now.)

<!--hints-->
**Hints:**
1. "Each move changes the column by exactly one. What does that give you?"
2. "If you know the counts for column c, can you get column c + 1?"
3. "For the checkpoint: how many times can a path visit one column?"

<!--solution-->
**Brute force:** DFS over all paths: up to 3^m paths.

**Intended approach:** every move goes one column right, so process column by column. `ways[r]` = number of paths reaching row r in the current column. New column: `new[r] = ways[r-1] + ways[r] + ways[r+1]` (inside the grid). O(n x m) time, O(n) space.

Follow-up 1, "the path must pass through these checkpoints": because each move goes exactly one column right, a path visits each column exactly once. So a checkpoint at (r, c) means "in column c, only row r is allowed". After computing column c, zero every other row. Two checkpoints in the same column: answer 0.
Follow-up 2, "checkpoints must be visited in this order": the order is forced by the columns. If the given order is not sorted by column, the answer is 0; otherwise it is the same as follow-up 1.

```python
def count_paths(n, m, checkpoints=()):
    """n rows, m columns. Start bottom-left (n-1, 0), end bottom-right (n-1, m-1).
    Moves: right, up-right, down-right. Optional checkpoints (row, col) must all be visited."""
    must = {}                                   # column -> the only row allowed there
    for r, c in checkpoints:
        if must.get(c, r) != r:
            return 0                            # two checkpoints in one column: impossible
        must[c] = r
    ways = [0] * n
    ways[n - 1] = 1
    if must.get(0, n - 1) != n - 1:
        return 0
    for c in range(1, m):
        new = [0] * n
        for r in range(n):
            new[r] = ways[r]                    # came straight right
            if r > 0:
                new[r] += ways[r - 1]           # came down-right from the row above
            if r + 1 < n:
                new[r] += ways[r + 1]           # came up-right from the row below
        if c in must:
            keep = must[c]
            new = [new[r] if r == keep else 0 for r in range(n)]
        ways = new
    return ways[n - 1]


assert count_paths(1, 5) == 1
assert count_paths(2, 3) == 2
assert count_paths(3, 4) == 4
assert count_paths(3, 5, [(1, 2)]) == 4        # must pass the middle row in column 2
assert count_paths(3, 5, [(1, 2), (2, 2)]) == 0
```

**More follow-ups:**
- "Some cells are blocked." Set `new[r] = 0` for blocked cells.
- "Must pass through at least one of the checkpoints." Count all paths minus paths that avoid every checkpoint (treat checkpoints as blocked).
- "Also allow moving straight up or down." Then it is no longer column by column; the graph can have cycles, so the count of simple paths becomes a much harder problem. Say that clearly.

<!--after-->
**Hire-level 45 minutes:** agree conventions by 5; brute force by 7; column DP by 11; code by 20; dry run 2 x 3 (answer 2) by 25; checkpoint follow-up idea and code by 36; ordered checkpoints and blocked cells by 43. This is the round where a fast, careful candidate gets Strong Hire.
<!--end-->

<!--problem R2-4-->
### R2-4. Longest shared start between files (trie)


Why this type: reported in a 2025 L4 phone screen: brute force first (10 to 15 minutes), then the trie version; feedback mentioned testability and debugging. Trie follow-ups appear in 4 reports.

**Prompt:** "I give you several files. Each file is a list of lines. Find the longest run of opening lines that at least two of the files share."

**Clarifying questions:**
- "Opening lines" means a prefix from line 1? (Yes.)
- Compare whole lines exactly? (Yes, exact string match.)
- Return the length, or the lines, or the two files? (Length now.)
- Empty files or fewer than two files? (Return 0.)
- Sizes: F files, total L lines.

<!--hints-->
**Hints:**
1. "When do two files share k opening lines?"
2. "Think of autocomplete over words, but each 'letter' is a line."
3. "While inserting, how do you know another file got here first?"

<!--solution-->
**Brute force:** compare every pair of files line by line: O(F^2 x L) line comparisons.

**Intended approach:** a trie where each edge is a whole line (a dict of dicts). Insert files one by one. If, while inserting, the next line is already a child, an earlier file shares this prefix, so update the best length. O(total lines) dict operations (each costs the line length to hash). Memory O(total lines). Alternative to mention: sort the files as lists of lines; the best pair is always adjacent after sorting.

```python
def longest_shared_prefix(files):
    """files: list of files, each a list of lines.
    Longest number of leading lines that some two files have in common."""
    root = {}
    best = 0
    for lines in files:
        node = root
        for depth, line in enumerate(lines, 1):
            if line in node:          # an earlier file already has these `depth` lines
                best = max(best, depth)
            else:
                node[line] = {}
            node = node[line]
    return best


a = ["import os", "import sys", "x = 1"]
b = ["import os", "import sys", "y = 2"]
c = ["import os", "print(1)"]
assert longest_shared_prefix([a, b, c]) == 2
assert longest_shared_prefix([a, c]) == 1
assert longest_shared_prefix([a, ["#!"], []]) == 0
assert longest_shared_prefix([a, a[:]]) == 3          # identical files
assert longest_shared_prefix([]) == 0
```

**Follow-ups:**
- "Return which two files." Store the file index that created each trie node; when you walk into an existing node, that index and the current file are a pair.
- "The shared run can start anywhere, not at line 1." Longest common substring over lines: binary search on the length plus rolling hashes of line-hashes, or a suffix structure. Say the cost: O(L log L) with hashing.
- "Files are huge and live on many machines." Hash each line to a 64-bit number first (smaller keys). Shard by the hash of the first line: files with different first lines share nothing, so each shard works alone.

<!--after-->
**Hire-level 45 minutes:** clarify by 6; brute force with cost by 10 (some interviewers want it coded first: be ready to code it in 8 minutes); trie idea by 15; code by 25; tests with identical files and empty files by 31; "which two files" and "start anywhere" follow-ups by 43.
<!--end-->

<!--problem R2-5-->
### R2-5. Fixed rooms, meetings wait (two heaps: Meeting Rooms III)


Why this type: Meeting Rooms III is reported as the follow-up to Meeting Rooms II in a June 2025 L4 onsite, and as a recruiter's mock question in December 2025 (the candidate was "clueless" and was later rejected). Prepare it fully.

**Prompt:** "We have n rooms numbered 0 to n-1. Meetings have different start times. Each meeting takes the free room with the lowest number. If no room is free, it waits for the first room to free up and keeps its length. Which room hosts the most meetings?"

**Clarifying questions:**
- Two rooms free up at the same time: lowest number wins? (Yes.)
- Start times unique? (Yes.)
- Ties for "most meetings": lowest number? (Yes.)
- End is exclusive? (Yes.)

<!--hints-->
**Hints:**
1. "You need two different 'smallest' things. What are they?"
2. "When a meeting arrives, which rooms should you release first?"
3. "If nothing is free, which room will this meeting use?"

<!--solution-->
**Brute force:** for each meeting, scan all n rooms for the lowest free one or the earliest end: O(m x n) plus sorting.

**Intended approach:** two min-heaps. `free` holds free room numbers. `busy` holds (end_time, room). For each meeting in start order, move every room with end <= start from busy to free. If a room is free, take the lowest. If not, pop the earliest (end, room) and push (end + duration, room). O(m log m + m log n) time, O(n) space.

```python
import heapq


def most_booked(n, meetings):
    """Rooms 0..n-1. Each meeting takes the free room with the lowest number.
    If none is free it waits for the room that frees first (lowest number on ties),
    keeping its length. Return the room that held the most meetings (lowest on ties)."""
    free = list(range(n))            # min-heap of free room numbers
    busy = []                        # min-heap of (end_time, room)
    used = [0] * n
    for start, end in sorted(meetings):
        while busy and busy[0][0] <= start:            # release rooms finished by now
            _, room = heapq.heappop(busy)
            heapq.heappush(free, room)
        if free:
            room = heapq.heappop(free)
            heapq.heappush(busy, (end, room))
        else:                                          # delay the meeting
            done, room = heapq.heappop(busy)
            heapq.heappush(busy, (done + end - start, room))
        used[room] += 1
    return used.index(max(used))


assert most_booked(2, [(0, 10), (1, 5), (2, 7), (3, 4)]) == 0
assert most_booked(3, [(1, 20), (2, 10), (3, 5), (4, 9), (6, 8)]) == 1
assert most_booked(1, [(0, 1), (5, 6)]) == 0
assert most_booked(4, [(0, 1)]) == 0
```

**Follow-ups:**
- "Why does delaying keep the duration, and does the order of delayed meetings stay correct?" Meetings are handled in start order, and each delayed meeting takes the earliest room, so the original order is kept.
- "Return the full schedule." Record (meeting, room, real start, real end) as you assign.
- "Time values up to 10^18." Python is fine; in Java use long. The heap logic does not change.

<!--after-->
**Hire-level 45 minutes:** clarify ties by 6; brute force by 9; two heaps by 14; code by 26; trace example 1 by hand with both heaps by 35 (this trace is where people find their bugs); follow-ups by 43.
<!--end-->

<!--problem R2-6-->
### R2-6. Tic-tac-toe as a class (simulation and API design)


Why this type: a May 2026 Singapore L4 report had two coding rounds that were API design from a tic-tac-toe prompt (offer). A Sep 2026 Pittsburgh L4 got a hard variant and did not finish. Other reports mention a text editor class and "check game state on a board".

**Prompt:** "Design a tic-tac-toe game for an n by n board. Two players take turns. After each move, tell me if someone won."

**Clarifying questions:**
- Win means a full row, column or diagonal? (Yes for now.)
- Do I need to validate moves (out of the board, taken cell, game over)? (Yes: raise an error.)
- Who checks turn order? (Ask; I assume the caller.)
- Board size up to 1,000? (Then O(n) per move matters.)

<!--hints-->
**Hints:**
1. "Do you need to look at the whole board after a move?"
2. "Which lines can a single move change?"
3. "Can one number per line tell you if one player owns all of it?"

<!--solution-->
**Brute force:** after each move, scan the row, column and both diagonals: O(n) per move. Or scan the whole board: O(n^2).

**Intended approach:** counters. Player 1 adds +1, player 2 adds -1 to the row, the column and the diagonals the move touches. A line is won when its counter reaches +n or -n. O(1) per move, O(n) memory for counters.

Follow-up: "Now you win with K in a row on a big board (like gomoku)." Counters do not work. From the last move, walk both ways in 4 directions and count: O(K) per move.

```python
class TicTacToe:
    """n x n board, players 1 and 2. move() returns the winner (1 or 2) or 0. O(1) per move."""

    def __init__(self, n):
        self.n = n
        self.rows = [0] * n           # player 1 adds +1, player 2 adds -1
        self.cols = [0] * n
        self.diag = 0
        self.anti = 0
        self.taken = set()
        self.winner = 0

    def move(self, row, col, player):
        if self.winner:
            raise ValueError("game is over")
        if not (0 <= row < self.n and 0 <= col < self.n) or (row, col) in self.taken:
            raise ValueError("bad move")
        self.taken.add((row, col))
        step = 1 if player == 1 else -1
        self.rows[row] += step
        self.cols[col] += step
        if row == col:
            self.diag += step
        if row + col == self.n - 1:
            self.anti += step
        target = step * self.n
        if target in (self.rows[row], self.cols[col], self.diag, self.anti):
            self.winner = player
        return self.winner


def wins_k_in_row(board, row, col, k):
    """Follow-up: did the stone just placed at (row, col) make k in a row? O(k)."""
    player = board[row][col]
    n_rows, n_cols = len(board), len(board[0])
    for dr, dc in ((0, 1), (1, 0), (1, 1), (1, -1)):
        run = 1
        for sign in (1, -1):                       # walk both ways along the line
            r, c = row + sign * dr, col + sign * dc
            while 0 <= r < n_rows and 0 <= c < n_cols and board[r][c] == player:
                run += 1
                r, c = r + sign * dr, c + sign * dc
        if run >= k:
            return True
    return False


g = TicTacToe(3)
assert g.move(0, 0, 1) == 0
assert g.move(0, 2, 2) == 0
assert g.move(1, 1, 1) == 0
assert g.move(1, 2, 2) == 0
assert g.move(2, 2, 1) == 1          # main diagonal
try:
    g.move(2, 0, 2)
    assert False
except ValueError:
    pass

b = [[0] * 5 for _ in range(5)]
for c in (1, 2, 3):
    b[2][c] = 1
assert wins_k_in_row(b, 2, 2, 3) is True
assert wins_k_in_row(b, 2, 2, 4) is False
d = [[0] * 5 for _ in range(5)]
d[0][4] = d[1][3] = d[2][2] = 2           # anti-diagonal only
assert wins_k_in_row(d, 1, 3, 3) is True
assert wins_k_in_row(d, 1, 3, 4) is False
```

**More follow-ups:**
- "Undo a move." Subtract the same step from the counters and remove the cell; keep a stack of moves.
- "Add an AI player." Minimax for 3 x 3; for large boards, say it is too big and offer a heuristic.
- "Many games at once on a server." One object per game id in a dict; state is small; if games move between machines, store the move list and replay.

<!--after-->
**Hire-level 45 minutes:** clarify validation and win rule by 6; O(n) scan by 9; counters by 13; class written with validation by 25; test a diagonal win and an invalid move by 31; K-in-a-row follow-up coded by 42.
<!--end-->
