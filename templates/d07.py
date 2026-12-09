class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_depth(root):
    """Recursion on a tree: answer for me = 1 + the best answer of my children."""
    if root is None:              # base case: an empty tree has depth 0
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))


def invert(root):
    """Swap left and right at every node."""
    if root is None:
        return None
    root.left, root.right = invert(root.right), invert(root.left)
    return root
# --- checks ---
t = TreeNode(3, TreeNode(9), TreeNode(20, TreeNode(15), TreeNode(7)))
assert max_depth(t) == 3 and max_depth(None) == 0 and max_depth(TreeNode(1)) == 1
i = invert(t); assert i.left.val == 20 and i.right.val == 9 and i.left.left.val == 7
