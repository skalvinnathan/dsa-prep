from collections import deque

line = [1, 2, 3, 4, 5]
line.pop(0)          # slow: every item shifts left
q = deque([1, 2, 3, 4, 5])
q.popleft()          # fast: take the front, no shifting
q.append(6)          # join at the back
while q:
    x = q.popleft()  # serve in arrival order
    print(x)
