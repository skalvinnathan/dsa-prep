class UnionFind:
    """Groups that merge. find = which group am I in? union = join two groups."""

    def __init__(self, n):
        self.parent = list(range(n))       # everyone starts as their own group leader
        self.size = [1] * n
        self.groups = n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]    # shorten the path as you climb
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False                   # already in the same group
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra               # hang the smaller group under the bigger one
        self.size[ra] += self.size[rb]
        self.groups -= 1
        return True


def count_provinces(is_connected):
    n = len(is_connected)
    uf = UnionFind(n)
    for i in range(n):
        for j in range(i + 1, n):
            if is_connected[i][j]:
                uf.union(i, j)
    return uf.groups


class Trie:
    """A tree of letters: words that start the same share the same path."""

    def __init__(self):
        self.children = {}        # letter -> Trie
        self.is_word = False

    def insert(self, word):
        node = self
        for ch in word:
            node = node.children.setdefault(ch, Trie())
        node.is_word = True

    def _walk(self, text):
        node = self
        for ch in text:
            if ch not in node.children:
                return None
            node = node.children[ch]
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and node.is_word

    def starts_with(self, prefix):
        return self._walk(prefix) is not None
# --- checks ---
assert count_provinces([[1, 1, 0], [1, 1, 0], [0, 0, 1]]) == 2 and count_provinces([[1, 0, 0], [0, 1, 0], [0, 0, 1]]) == 3 and count_provinces([[1]]) == 1
t = Trie(); t.insert("apple")
assert t.search("apple") and not t.search("app") and t.starts_with("app") and not t.starts_with("b")
t.insert("app"); assert t.search("app")
