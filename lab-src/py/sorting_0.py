def merge_sort(a):
    if len(a) <= 1:
        return a                    # 0 or 1 item: already sorted
    mid = len(a) // 2
    left = merge_sort(a[:mid])      # sort the left half
    right = merge_sort(a[mid:])     # sort the right half
    return merge(left, right)

def merge(left, right):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:     # take the smaller front item
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])            # one side is used up:
    out.extend(right[j:])           # copy what is left
    return out

print(merge_sort([5, 2, 4, 6, 1, 3]))
