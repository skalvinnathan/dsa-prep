def is_valid(s):
    """Stack: the last bracket opened must be the first one closed."""
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:                              # a closing bracket
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)                         # an opening bracket
    return not stack                                 # nothing may be left open


def daily_temperatures(temps):
    """Stack of days still waiting for a warmer day."""
    answer = [0] * len(temps)
    waiting = []                                     # indexes, temperatures going down
    for day, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            earlier = waiting.pop()
            answer[earlier] = day - earlier
        waiting.append(day)
    return answer


def binary_search(nums, target):
    """Sorted list: throw away half each step. O(log n)."""
    lo, hi = 0, len(nums) - 1
    while lo <= hi:                  # <= so a single item is still checked
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1             # target is to the right
        else:
            hi = mid - 1             # target is to the left
    return -1
# --- checks ---
assert is_valid("()[]{}") and is_valid("") and not is_valid("(]") and not is_valid("(") and not is_valid(")")
assert daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73]) == [1, 1, 4, 2, 1, 1, 0, 0]
assert binary_search([-1, 0, 3, 5, 9, 12], 9) == 4 and binary_search([1], 1) == 0 and binary_search([], 3) == -1 and binary_search([1, 3], 2) == -1
