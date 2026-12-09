from collections import Counter

nums = [5, 3, 8, 3]
nums.append(1)            # add at the end
nums.sort()               # smallest first, in place
first_two = nums[:2]      # slice: a new list
count = Counter(nums)     # value -> how many times
pos = {}
for i, x in enumerate(nums):
    pos[x] = i            # key -> value
seen = set(nums)          # each value once
has_8 = 8 in seen         # one quick check
words = "go is fun".split()
lens = [len(w) for w in words]
pairs = list(zip(words, lens))
words.sort(key=len, reverse=True)
