def is_palindrome(s):
    """Two pointers from both ends, skipping anything that is not a letter or digit."""
    left, right = 0, len(s) - 1
    while left < right:
        if not s[left].isalnum():
            left += 1
        elif not s[right].isalnum():
            right -= 1
        elif s[left].lower() != s[right].lower():
            return False
        else:
            left += 1
            right -= 1
    return True


def two_sum_sorted(nums, target):
    """Sorted input: move the pointer that fixes the sum. O(n) time, O(1) space."""
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return [left + 1, right + 1]     # the problem wants 1-based indexes
        if total < target:
            left += 1                        # need a bigger sum
        else:
            right -= 1                       # need a smaller sum
    return []


def longest_unique(s):
    """Sliding window: grow on the right, shrink on the left when a rule breaks."""
    last_seen = {}                 # char -> index where it was last seen
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1          # jump past the repeat
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best
# --- checks ---
assert is_palindrome("A man, a plan, a canal: Panama") and not is_palindrome("race a car") and is_palindrome("")
assert two_sum_sorted([2, 7, 11, 15], 9) == [1, 2] and two_sum_sorted([1, 2], 7) == []
assert longest_unique("abcabcbb") == 3 and longest_unique("bbbbb") == 1 and longest_unique("") == 0 and longest_unique("abba") == 2
