from bisect import bisect_right
from collections import deque


class RecentCounter:
    """Count calls in the last 3000 ms. New items enter on the right, old ones leave on the left."""

    def __init__(self):
        self.calls = deque()

    def ping(self, t):                         # t always grows
        self.calls.append(t)
        while self.calls[0] < t - 3000:        # too old: outside the window
            self.calls.popleft()               # O(1) with a deque (a list.pop(0) would be O(n))
        return len(self.calls)


class TimeMap:
    """set(key, value, time) and get(key, time) = the value at or before that time."""

    def __init__(self):
        self.times = {}      # key -> list of times (they arrive in growing order)
        self.values = {}     # key -> list of values, same positions

    def set(self, key, value, timestamp):
        self.times.setdefault(key, []).append(timestamp)
        self.values.setdefault(key, []).append(value)

    def get(self, key, timestamp):
        if key not in self.times:
            return ""
        i = bisect_right(self.times[key], timestamp)    # binary search: how many times are <= timestamp
        return self.values[key][i - 1] if i else ""
# --- checks ---
rc = RecentCounter(); assert [rc.ping(t) for t in (1, 100, 3001, 3002)] == [1, 2, 3, 3]
tm = TimeMap(); tm.set("foo", "bar", 1)
assert tm.get("foo", 1) == "bar" and tm.get("foo", 3) == "bar" and tm.get("foo", 0) == "" and tm.get("zzz", 5) == ""
tm.set("foo", "bar2", 4); assert tm.get("foo", 4) == "bar2" and tm.get("foo", 3) == "bar"
