from collections import deque

def shortest_path(grid, start, end):
    rows, cols = len(grid), len(grid[0])
    q = deque([(start, 0)])          # (cell, distance)
    seen = {start}
    while q:
        (r, c), dist = q.popleft()
        if (r, c) == end:
            return dist              # first arrival = shortest
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if (0 <= nr < rows and 0 <= nc < cols
                    and grid[nr][nc] != "#" and (nr, nc) not in seen):
                seen.add((nr, nc))
                q.append(((nr, nc), dist + 1))
    return -1                        # end cannot be reached

grid = [
    "S..#.",
    ".#...",
    ".#.#.",
    "...#.",
    "##..E",
]
print(shortest_path(grid, (0, 0), (4, 4)))
