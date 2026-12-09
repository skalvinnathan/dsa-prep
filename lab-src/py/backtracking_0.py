def subsets(nums):
    result = []
    path = []

    def go(i):
        if i == len(nums):
            result.append(path[:])   # a full set of choices: save a copy
            return
        path.append(nums[i])         # choose: take nums[i]
        go(i + 1)                    # go deeper
        path.pop()                   # undo the choice
        go(i + 1)                    # skip nums[i], go deeper

    go(0)
    return result

print(subsets([1, 2, 3]))
