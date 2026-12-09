def merge(intervals):
    intervals.sort(key=lambda iv: iv[0])     # sort by start
    merged = []
    for start, end in intervals:
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)   # overlap: stretch
        else:
            merged.append([start, end])               # gap: new block
    return merged

print(merge([[8, 10], [1, 3], [2, 6], [15, 18], [17, 20]]))
