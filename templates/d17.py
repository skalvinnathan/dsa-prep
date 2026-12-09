def subsets(nums):
    """Backtracking: at each number choose 'take it' or 'skip it', then undo the choice."""
    result = []
    current = []

    def explore(i):
        if i == len(nums):
            result.append(current[:])      # copy! current keeps changing
            return
        current.append(nums[i])            # choice 1: take nums[i]
        explore(i + 1)
        current.pop()                      # undo
        explore(i + 1)                     # choice 2: skip nums[i]

    explore(0)
    return result


def climb_stairs(n):
    """DP: ways(n) = ways(n - 1) + ways(n - 2). Only the last two answers are needed."""
    one_back, two_back = 1, 1
    for _ in range(n - 1):
        one_back, two_back = one_back + two_back, one_back
    return one_back


def rob(houses):
    """Best money up to each house = max(skip this house, take it + best up to two houses back)."""
    best_prev = best_before_prev = 0
    for money in houses:
        best_prev, best_before_prev = max(best_prev, best_before_prev + money), best_prev
    return best_prev


def coin_change(coins, amount):
    """fewest[a] = fewest coins that make amount a. Build it from 0 upwards."""
    fewest = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a:
                fewest[a] = min(fewest[a], fewest[a - coin] + 1)
    return fewest[amount] if fewest[amount] != float("inf") else -1
# --- checks ---
assert sorted(subsets([1, 2, 3])) == sorted([[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]) and subsets([]) == [[]]
assert [climb_stairs(n) for n in (1, 2, 3, 4, 5)] == [1, 2, 3, 5, 8]
assert rob([1, 2, 3, 1]) == 4 and rob([2, 7, 9, 3, 1]) == 12 and rob([]) == 0 and rob([5]) == 5
assert coin_change([1, 2, 5], 11) == 3 and coin_change([2], 3) == -1 and coin_change([1], 0) == 0
