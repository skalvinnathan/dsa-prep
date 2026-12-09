import heapq


def merge(intervals):
    """Sort by start. Then each interval either overlaps the last one kept, or starts a new one."""
    merged = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:            # overlaps (touching counts)
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged                                        # O(n log n) because of the sort


def min_rooms(meetings):
    """Most meetings running at the same time. Heap = end times of meetings in progress."""
    ends = []
    for start, end in sorted(meetings):
        if ends and ends[0] <= start:      # the earliest meeting to end is over: reuse its room
            heapq.heappop(ends)
        heapq.heappush(ends, end)
    return len(ends)
# --- checks ---
assert merge([[1, 3], [2, 6], [8, 10], [15, 18]]) == [[1, 6], [8, 10], [15, 18]] and merge([[1, 4], [4, 5]]) == [[1, 5]] and merge([]) == [] and merge([[1, 9], [2, 3]]) == [[1, 9]]
assert min_rooms([[0, 30], [5, 10], [15, 20]]) == 2 and min_rooms([[7, 10], [2, 4]]) == 1 and min_rooms([]) == 0 and min_rooms([[1, 5], [5, 9]]) == 1
