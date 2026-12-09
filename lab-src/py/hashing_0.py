SIZE = 8
buckets = [[] for _ in range(SIZE)]

def toy_hash(key):         # real Python uses a better hash()
    return sum(ord(ch) for ch in key) % SIZE

def add(key):
    i = toy_hash(key)
    if key not in buckets[i]:
        buckets[i].append(key)    # same bucket = collision

def contains(key):
    i = toy_hash(key)
    return key in buckets[i]      # look in one bucket only

for word in ["cat", "dog", "act", "bird", "fish"]:
    add(word)
print(contains("act"))
