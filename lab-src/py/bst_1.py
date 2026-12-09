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

def is_bst(node, low=float("-inf"), high=float("inf")):
    if node is None:
        return True                  # empty is fine
    if not (low < node.val < high):
        return False                 # outside its allowed range
    return (is_bst(node.left, low, node.val) and     # left: below me
            is_bst(node.right, node.val, high))      # right: above me

root = build([5, 3, 8, 1, 6, 7, 9])
print(is_bst(root))
