class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def reverse(head):
    prev = None
    curr = head
    while curr:
        nxt = curr.next      # 1. save the rest
        curr.next = prev     # 2. turn the arrow back
        prev = curr          # 3. step prev forward
        curr = nxt           # 4. step curr forward
    return prev              # the new head

head = None
for v in reversed([1, 2, 3, 4]):
    head = Node(v, head)
new_head = reverse(head)
