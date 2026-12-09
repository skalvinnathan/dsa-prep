def push(heap, x):
    heap.append(x)                   # add at the end
    i = len(heap) - 1
    while i > 0:
        parent = (i - 1) // 2
        if heap[parent] <= heap[i]:
            break                    # parent is smaller: done
        heap[i], heap[parent] = heap[parent], heap[i]   # sift up
        i = parent

def pop(heap):
    top = heap[0]                    # smallest is always at 0
    last = heap.pop()
    if heap:
        heap[0] = last               # move the last item to the top
        i = 0
        while True:
            small = i
            for c in (2 * i + 1, 2 * i + 2):
                if c < len(heap) and heap[c] < heap[small]:
                    small = c
            if small == i:
                break                # no child is smaller: done
            heap[i], heap[small] = heap[small], heap[i]   # sift down
            i = small
    return top

h = []
for x in [5, 3, 8, 1, 9, 2]:
    push(h, x)                       # heapq.heappush(h, x) does this
print([pop(h) for _ in range(2)])   # heapq.heappop(h) does this
