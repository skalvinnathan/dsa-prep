class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def reverse_list(head):
    """Walk once and turn each arrow around. O(n) time, O(1) space."""
    prev = None
    node = head
    while node:
        following = node.next     # save the rest before breaking the link
        node.next = prev          # turn the arrow around
        prev = node
        node = following
    return prev                   # prev is the new head


def has_cycle(head):
    """Fast and slow pointers: if there is a loop, the fast one catches the slow one."""
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False
# --- checks ---
def build(vals):
    head = None
    for v in reversed(vals):
        head = ListNode(v, head)
    return head
def to_list(head):
    out = []
    while head:
        out.append(head.val); head = head.next
    return out
assert to_list(reverse_list(build([1, 2, 3]))) == [3, 2, 1] and reverse_list(None) is None and to_list(reverse_list(build([7]))) == [7]
a = build([1, 2, 3]); assert not has_cycle(a) and not has_cycle(None)
a.next.next.next = a.next; assert has_cycle(a)
