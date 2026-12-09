class RangeSum:
    """Prefix sums: pay O(n) once, then every range sum is O(1)."""

    def __init__(self, nums):
        self.prefix = [0]                         # prefix[i] = sum of the first i numbers
        for x in nums:
            self.prefix.append(self.prefix[-1] + x)

    def sum_range(self, left, right):             # both ends included
        return self.prefix[right + 1] - self.prefix[left]


def subarray_sum_k(nums, k):
    """How many continuous parts add up to k? Prefix sum + dict of sums seen so far."""
    seen = {0: 1}             # a running sum of 0 was seen once (before the start)
    running = count = 0
    for x in nums:
        running += x
        count += seen.get(running - k, 0)   # every earlier point with sum (running - k) ends a part here
        seen[running] = seen.get(running, 0) + 1
    return count
# --- checks ---
r = RangeSum([-2, 0, 3, -5, 2, -1])
assert r.sum_range(0, 2) == 1 and r.sum_range(2, 5) == -1 and r.sum_range(0, 5) == -3
assert subarray_sum_k([1, 1, 1], 2) == 2 and subarray_sum_k([1, 2, 3], 3) == 2 and subarray_sum_k([1, -1, 0], 0) == 3
