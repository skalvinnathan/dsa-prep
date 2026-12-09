from collections import deque


def oranges_rotting(grid):
    """Many starts at once: put ALL rotten oranges in the queue first, then one BFS."""
    rows, cols = len(grid), len(grid[0])
    queue = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                queue.append((r, c, 0))            # every rotten orange starts at minute 0
            elif grid[r][c] == 1:
                fresh += 1
    minutes = 0
    while queue:
        r, c, minutes = queue.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                grid[nr][nc] = 2                   # mark at once so it is not added twice
                fresh -= 1
                queue.append((nr, nc, minutes + 1))
    return minutes if fresh == 0 else -1


def can_finish(num_courses, prerequisites):
    """Topological sort (Kahn): keep taking courses that have nothing left to wait for."""
    after = [[] for _ in range(num_courses)]       # after[b] = courses that need b first
    waiting = [0] * num_courses                    # how many prerequisites each course still needs
    for course, needs in prerequisites:
        after[needs].append(course)
        waiting[course] += 1
    queue = deque(c for c in range(num_courses) if waiting[c] == 0)
    done = 0
    while queue:
        c = queue.popleft()
        done += 1
        for nxt in after[c]:
            waiting[nxt] -= 1
            if waiting[nxt] == 0:
                queue.append(nxt)
    return done == num_courses                     # if a cycle exists, some courses are never free
# --- checks ---
assert oranges_rotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]) == 4 and oranges_rotting([[2, 1, 1], [0, 1, 1], [1, 0, 1]]) == -1 and oranges_rotting([[0, 2]]) == 0
assert can_finish(2, [[1, 0]]) and not can_finish(2, [[1, 0], [0, 1]]) and can_finish(3, []) and not can_finish(3, [[0, 1], [1, 2], [2, 0]])
