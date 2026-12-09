from collections import deque

class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(vals):                     # level-order list -> tree
    nodes = [None if v is None else Node(v) for v in vals]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0]

def level_order(root):
    if root is None:
        return []
    levels = []
    q = deque([root])
    while q:
        level = []
        for _ in range(len(q)):      # exactly one level
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        levels.append(level)         # this level is done
    return levels

root = build([1, 2, 3, 4, 5, None, 6])
print(level_order(root))
