from collections import Counter


def contains_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:          # seen before: stop at once
            return True
        seen.add(x)
    return False               # O(n) time, O(n) extra space


def is_anagram(a, b):
    return Counter(a) == Counter(b)    # same letters, same counts


def count_by_hand(text):
    """What Counter does inside: you must be able to write this too."""
    counts = {}
    for ch in text:
        counts[ch] = counts.get(ch, 0) + 1
    return counts
# --- checks ---
assert contains_duplicate([1, 2, 3, 1]) and not contains_duplicate([1, 2, 3]) and not contains_duplicate([])
assert is_anagram("listen", "silent") and not is_anagram("rat", "car")
assert count_by_hand("aab") == {"a": 2, "b": 1}
