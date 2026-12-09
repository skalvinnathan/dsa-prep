import heapq
from collections import Counter


def kth_largest(nums, k):
    """Keep a min-heap of the k biggest numbers seen. The smallest of them is the answer."""
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)        # throw away the smallest: it cannot be in the top k
    return heap[0]                     # O(n log k) time, O(k) space


def top_k_frequent(nums, k):
    counts = Counter(nums)                             # value -> how many times
    heap = []
    for value, freq in counts.items():
        heapq.heappush(heap, (freq, value))            # tuples compare by the first item
        if len(heap) > k:
            heapq.heappop(heap)
    return [value for freq, value in heap]
# --- checks ---
assert kth_largest([3, 2, 1, 5, 6, 4], 2) == 5 and kth_largest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4) == 4 and kth_largest([1], 1) == 1
assert sorted(top_k_frequent([1, 1, 1, 2, 2, 3], 2)) == [1, 2] and top_k_frequent([1], 1) == [1]
