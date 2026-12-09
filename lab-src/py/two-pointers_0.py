def pair_sum(nums, target):     # nums must be sorted
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        s = nums[lo] + nums[hi]
        if s == target:
            return [lo, hi]
        if s < target:
            lo += 1             # need bigger: move lo right
        else:
            hi -= 1             # need smaller: move hi left
    return []

print(pair_sum([1, 3, 4, 6, 8, 11], 10))
