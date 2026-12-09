# The Python you need in every problem. Type each line yourself and print the result.
nums = [5, 2, 9]
nums.append(7)                 # add at the end: fast, O(1)
last = nums.pop()              # remove from the end: fast, O(1)
first_two = nums[0:2]          # slice: a new list with items 0 and 1
for i, x in enumerate(nums):   # i = position, x = value
    pass

ages = {"asha": 31}            # dict: key -> value, lookup is O(1)
ages["ravi"] = 28
count = ages.get("nobody", 0)  # .get gives a default instead of an error

seen = set()                   # set: "have I seen this?" in O(1)
seen.add(5)
found = 5 in seen              # True

word = "hello"
letters = list(word)           # ['h', 'e', 'l', 'l', 'o']
back = word[::-1]              # reversed copy: 'olleh'
joined = "-".join(["a", "b"])  # 'a-b'

pairs = [("asha", 31), ("ravi", 28)]
by_age = sorted(pairs, key=lambda p: p[1])   # sort by the second item


def two_sum(nums, target):
    """Return the indexes of the two numbers that add up to target."""
    seen = {}                          # value -> index of numbers already passed
    for i, x in enumerate(nums):
        need = target - x              # the partner that would complete the sum
        if need in seen:               # O(1) lookup instead of a second loop
            return [seen[need], i]
        seen[x] = i
    return []
# --- checks ---
assert nums == [5, 2, 9] and last == 7 and first_two == [5, 2]
assert count == 0 and found and back == "olleh" and joined == "a-b"
assert by_age[0][0] == "ravi"
assert two_sum([2, 7, 11, 15], 9) == [0, 1]
assert two_sum([3, 3], 6) == [0, 1]
assert two_sum([1, 2], 9) == []
