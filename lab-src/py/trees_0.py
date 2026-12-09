class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def preorder(node, out):
    if node is None:
        return                       # empty spot: go back
    out.append(node.val)             # visit me first
    preorder(node.left, out)         # then my whole left side
    preorder(node.right, out)        # then my whole right side

def build(vals):                     # level-order list -> tree
    nodes = [None if v is None else Node(v) for v in vals]
    kids = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(kids, None)
            node.right = next(kids, None)
    return nodes[0]

root = build([1, 2, 3, 4, 5, None, 6])
out = []
preorder(root, out)
print(out)
