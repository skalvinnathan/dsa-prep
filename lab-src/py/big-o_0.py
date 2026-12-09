def first(a):               # O(1): one step, any size
    return a[0]

def halve(n):               # O(log n): cut in half each time
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps

def total(a):               # O(n): touch each item once
    s = 0
    for x in a:
        s += x
    return s

def sort_it(a):             # O(n log n): a good sort
    return sorted(a)

def pairs(a):               # O(n^2): every item with every item
    count = 0
    for x in a:
        for y in a:
            count += 1
    return count
