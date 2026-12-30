# Data structures in Python: how they work inside

Interviewers ask "why this structure?" and "what does it cost in memory?". This page tells you what each Python structure really is underneath, what each operation costs, and when to choose it. Read one section at a time.

## How to talk about a choice in the interview

Say three things, in this order:

1. **What I need:** "I need to look up a client by id many times."
2. **What I pick and why:** "A dict, because lookup is O(1) on average. A list would be O(n) per lookup."
3. **What it costs:** "It uses O(n) extra memory, one entry per client. If memory were tight, I could sort the ids once and binary search instead: O(log n) per lookup and no extra memory."

The third sentence is the one most candidates forget. It shows you know the trade-off.

## list: a dynamic array

**Inside:** one block of memory holding pointers to your items, side by side. Python keeps some spare room at the end. When the room runs out, it allocates a bigger block and copies everything over. Because the block grows by a share of its size each time, copies are rare, so `append` is O(1) on average ("amortised").

| Operation | Cost | Why |
|---|---|---|
| `a[i]`, `a[i] = x` | O(1) | The address is start + i |
| `a.append(x)`, `a.pop()` | O(1) amortised | Works at the end, nothing moves |
| `a.insert(0, x)`, `a.pop(0)` | O(n) | Every other item shifts one place |
| `x in a`, `a.index(x)` | O(n) | Looks at items one by one |
| `a[i:j]` | O(j - i) | Makes a new list |
| `a.sort()` | O(n log n) | Timsort, stable |

**Memory:** about 8 bytes per slot for the pointer, plus each item's own object.

**Choose it when** you need order, index access, or a stack (append and pop at the end).
**Avoid it when** you remove from the front (use `deque`) or test membership many times (use a `set`).

<details><summary>Check yourself: why is a BFS with list.pop(0) slow?</summary><p>pop(0) shifts every remaining item, so it is O(n) per pop and O(n squared) for the whole BFS. A deque's popleft is O(1).</p></details>

## str and tuple: arrays that cannot change

**Inside:** like a list, but fixed once created ("immutable").

- `s += "x"` builds a new string each time, so a loop of `+=` can cost O(n squared). Collect pieces in a list and call `"".join(parts)` once: O(n).
- `s[i]` is O(1). `s[a:b]` copies, O(b - a).
- A tuple is a fixed list. It uses a little less memory, and because it cannot change it is **hashable**, so it can be a dict key or go in a set: `seen.add((row, col))`.

<details><summary>Check yourself: can a list be a dict key?</summary><p>No. A list can change, so its hash could change. Use a tuple, for example tuple(sorted(word)) as the key in Group Anagrams.</p></details>

## dict: a hash table

**Inside:** Python turns each key into a number with `hash(key)`, and uses that number to choose a slot in a table. To find a key, it computes the hash and jumps straight to the slot. When two keys want the same slot (a "collision"), Python probes other slots. The table is kept at most about two-thirds full, and grows (and re-inserts everything) when it fills, so inserts are O(1) on average. Since Python 3.7 a dict also remembers insertion order.

| Operation | Cost |
|---|---|
| `d[k]`, `d[k] = v`, `k in d`, `del d[k]` | O(1) on average, O(n) in the worst case (many collisions) |
| `d.get(k, default)` | O(1) average |
| Loop over keys or items | O(n) |

**Memory:** several times more than a list with the same items, because of the empty slots and the stored hashes.

**Keys must be hashable:** numbers, strings, tuples of hashable things. Not lists, sets or dicts.

**Choose it when** you hear "count", "seen before", "group by", "find the partner", "map id to something".

<details><summary>Check yourself: what is the worst case of a dict lookup, and when does it happen?</summary><p>O(n), when many keys collide into the same slots. With normal keys it does not happen in practice, so say "O(1) on average".</p></details>

## set: a hash table without values

Same as a dict, but it only stores keys. `x in s`, `s.add(x)`, `s.discard(x)` are O(1) on average. No order, no duplicates. Set operations: `a & b` (both), `a | b` (either), `a - b` (in a, not in b).

**Choose it when** you only need "have I seen this?", for example the visited set in BFS and DFS.

## collections.deque: a double-ended queue

**Inside:** a chain of small fixed-size blocks linked in both directions. Adding or removing at either end only touches the end block.

| Operation | Cost |
|---|---|
| `append`, `appendleft`, `pop`, `popleft` | O(1) |
| `q[0]`, `q[-1]` | O(1) |
| `q[i]` in the middle | O(n) |

**Choose it when** you need a queue (BFS) or a sliding window where old items leave from the left.

## heapq: a binary heap inside a list

**Inside:** a normal list arranged as a tree: the children of position i sit at 2i + 1 and 2i + 2. The rule is that every parent is smaller than or equal to its children, so the smallest item is always `heap[0]`. Push adds at the end and swaps it up; pop takes the top, moves the last item to the top and swaps it down. Each swap path is the height of the tree, which is log n.

| Operation | Cost |
|---|---|
| `heap[0]` (look at the smallest) | O(1) |
| `heappush`, `heappop` | O(log n) |
| `heapify(list)` | O(n) |
| Find or remove an item that is not on top | O(n) |

- Python's heap is a **min-heap** only. For a max-heap, push negative numbers.
- Push tuples to sort by a priority: `(distance, node)`.
- There is no "decrease key". Push the new, better entry and skip old entries when they come out (this is what Dijkstra does).

**Choose it when** you repeatedly need the smallest (or largest) item: the k largest, merging sorted lists, meeting rooms, Dijkstra.

## OrderedDict: a dict that tracks order of use

**Inside:** a dict plus a doubly linked list of keys. `move_to_end(k)` and `popitem(last=False)` are O(1), which is exactly what an LRU cache needs. Be ready to explain that you could build the same thing yourself with a dict and your own doubly linked list.

## bisect: binary search on a sorted list

`bisect_left(a, x)` and `bisect_right(a, x)` find the position in O(log n). `insort(a, x)` finds the position in O(log n) but then shifts items, so the insert is O(n).

**Choose it when** the data is sorted and changes rarely, for example timestamps that only grow (Time Based Key-Value Store).

## There is no balanced binary search tree in Python's standard library

Java has `TreeMap` and C++ has `std::map`. Python does not. If a problem needs "sorted, and changes often" (for example the k-th smallest of a changing set), say so, and use one of:

- a heap, with lazy deletion of stale entries
- `bisect` on a sorted list, if the number of changes is small
- ask the interviewer whether you may assume a sorted container exists (the third-party `sortedcontainers` library is not built in)

## Linked list: nodes and pointers you write yourself

**Inside:** separate node objects, each holding a value and a pointer to the next node. Insert or delete next to a node you already hold is O(1); reaching position i is O(n). In Python each node is a full object, so a linked list uses far more memory than a list. You build one mainly because the problem gives you one, or for an LRU cache.

## Graphs: two ways to store them

| | Adjacency list (`dict` of lists) | Adjacency matrix (list of lists) |
|---|---|---|
| Memory | O(V + E) | O(V squared) |
| "Is there an edge u to v?" | O(degree of u) | O(1) |
| Loop over neighbours | O(degree) | O(V) |
| Use when | Most problems: sparse graphs | Small, dense graphs |

A grid is already a graph: the neighbours of `(r, c)` are the four cells around it, so you do not need to build anything.

## Recursion has a limit

Python stops at about 1,000 nested calls by default (`RecursionError`). A DFS on a 1,000 by 1,000 grid can go far deeper than that. Say it out loud and either use an explicit stack (iterative DFS) or BFS. `sys.setrecursionlimit` exists, but a very deep recursion can still crash the interpreter.

## Integers do not overflow

Python integers grow as big as needed, so you never get overflow. If the interviewer asks about Java or C++, mention that there you would use a 64-bit type or take a modulo.

## Which structure? A quick table

| You hear | Reach for |
|---|---|
| "seen before", "count", "group", "partner" | dict or set |
| "in order of arrival", "level by level", "shortest steps" | deque (BFS) |
| "most recent unfinished", "matching brackets", "undo" | list as a stack |
| "smallest / largest right now", "top k", "next to finish" | heapq |
| "sorted", "first time that works" | binary search (bisect) |
| "least recently used" | OrderedDict, or dict plus doubly linked list |
| "groups that merge", "connected?" | union-find, or BFS/DFS |
| "words with this prefix" | trie (dict of dicts) |
