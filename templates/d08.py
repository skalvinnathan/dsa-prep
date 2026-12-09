from collections import deque


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def level_order(root):
    """BFS on a tree: a queue gives the nodes level by level."""
    if root is None:
        return []
    levels = []
    queue = deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):        # exactly the nodes of this level
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        levels.append(level)
    return levels


def is_valid_bst(root, low=float("-inf"), high=float("inf")):
    """Every node must sit between the limits passed down from above."""
    if root is None:
        return True
    if not (low < root.val < high):
        return False
    return (is_valid_bst(root.left, low, root.val)           # left side: everything smaller than me
            and is_valid_bst(root.right, root.val, high))    # right side: everything bigger than me
# --- checks ---
t = TreeNode(3, TreeNode(9), TreeNode(20, TreeNode(15), TreeNode(7)))
assert level_order(t) == [[3], [9, 20], [15, 7]] and level_order(None) == []
assert is_valid_bst(TreeNode(2, TreeNode(1), TreeNode(3))) and is_valid_bst(None)
assert not is_valid_bst(TreeNode(5, TreeNode(1), TreeNode(4, TreeNode(3), TreeNode(6))))
assert not is_valid_bst(TreeNode(5, TreeNode(4), TreeNode(6, TreeNode(3), TreeNode(7))))   # 3 is deep on the right but smaller than 5
assert not is_valid_bst(TreeNode(1, TreeNode(1)))
