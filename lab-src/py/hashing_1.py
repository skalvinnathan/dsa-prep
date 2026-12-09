def two_sum(nums, target):
    seen = {}                    # value -> index
    for i, x in enumerate(nums):
        need = target - x        # the partner we want
        if need in seen:
            return [seen[need], i]
        seen[x] = i              # remember x for later
    return []

print(two_sum([2, 7, 11, 15], 9))
