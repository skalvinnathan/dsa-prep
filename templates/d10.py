from collections import deque

DIRECTIONS = ((1, 0), (-1, 0), (0, 1), (0, -1))     # down, up, right, left


def num_islands(grid):
    """Count groups of connected '1' cells. Each cell is visited once: O(rows x cols)."""
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])
    seen = set()
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and (r, c) not in seen:
                count += 1                        # a new island: flood all of it
                queue = deque([(r, c)])
                seen.add((r, c))
                while queue:
                    cr, cc = queue.popleft()
                    for dr, dc in DIRECTIONS:
                        nr, nc = cr + dr, cc + dc
                        if (0 <= nr < rows and 0 <= nc < cols
                                and grid[nr][nc] == "1" and (nr, nc) not in seen):
                            seen.add((nr, nc))    # mark when you ADD to the queue, not when you pop
                            queue.append((nr, nc))
    return count


def shortest_steps(grid, start, end):
    """BFS = shortest path when every step costs the same. '#' is a wall."""
    rows, cols = len(grid), len(grid[0])
    queue = deque([(start[0], start[1], 0)])       # row, col, steps so far
    seen = {start}
    while queue:
        r, c, steps = queue.popleft()
        if (r, c) == end:
            return steps
        for dr, dc in DIRECTIONS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != "#" and (nr, nc) not in seen:
                seen.add((nr, nc))
                queue.append((nr, nc, steps + 1))
    return -1                                      # the end cannot be reached
# --- checks ---
assert num_islands([list("11000"), list("11000"), list("00100"), list("00011")]) == 3 and num_islands([]) == 0 and num_islands([list("0")]) == 0
assert shortest_steps(["..#", "..#", "..."], (0, 0), (2, 2)) == 4 and shortest_steps([".#.", "###", "..."], (0, 0), (2, 2)) == -1 and shortest_steps(["."], (0, 0), (0, 0)) == 0
