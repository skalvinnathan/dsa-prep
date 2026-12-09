from collections import OrderedDict


def min_eating_speed(piles, hours):
    """Binary search on the ANSWER: if speed s works, every faster speed works too."""
    def hours_needed(speed):
        return sum((p + speed - 1) // speed for p in piles)    # round up without floats

    lo, hi = 1, max(piles)             # the answer is somewhere in this range
    while lo < hi:
        mid = (lo + hi) // 2
        if hours_needed(mid) <= hours:
            hi = mid                   # mid works: try slower, but keep mid as a candidate
        else:
            lo = mid + 1               # mid is too slow
    return lo


class LRUCache:
    """Keep the most recently used keys. OrderedDict remembers the order of use."""

    def __init__(self, capacity):
        self.capacity = capacity
        self.items = OrderedDict()

    def get(self, key):
        if key not in self.items:
            return -1
        self.items.move_to_end(key)            # used just now: move to the "newest" end
        return self.items[key]

    def put(self, key, value):
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)     # drop the oldest
# --- checks ---
assert min_eating_speed([3, 6, 7, 11], 8) == 4 and min_eating_speed([30, 11, 23, 4, 20], 5) == 30 and min_eating_speed([30, 11, 23, 4, 20], 6) == 23 and min_eating_speed([1], 1) == 1
c = LRUCache(2); c.put(1, 1); c.put(2, 2); assert c.get(1) == 1
c.put(3, 3); assert c.get(2) == -1
c.put(4, 4); assert c.get(1) == -1 and c.get(3) == 3 and c.get(4) == 4
