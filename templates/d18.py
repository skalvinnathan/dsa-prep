def unique_paths(rows, cols):
    """Ways to reach a cell = ways from above + ways from the left."""
    ways = [[1] * cols for _ in range(rows)]         # first row and first column: only 1 way
    for r in range(1, rows):
        for c in range(1, cols):
            ways[r][c] = ways[r - 1][c] + ways[r][c - 1]
    return ways[rows - 1][cols - 1]                  # O(rows x cols) time and space


def min_path_sum(grid):
    """Cheapest path from top-left to bottom-right, moving only right or down."""
    rows, cols = len(grid), len(grid[0])
    cost = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if r == 0 and c == 0:
                best_before = 0
            elif r == 0:
                best_before = cost[r][c - 1]         # top row: can only come from the left
            elif c == 0:
                best_before = cost[r - 1][c]         # left column: can only come from above
            else:
                best_before = min(cost[r - 1][c], cost[r][c - 1])
            cost[r][c] = grid[r][c] + best_before
    return cost[rows - 1][cols - 1]
# --- checks ---
assert unique_paths(3, 7) == 28 and unique_paths(3, 2) == 3 and unique_paths(1, 1) == 1
assert min_path_sum([[1, 3, 1], [1, 5, 1], [4, 2, 1]]) == 7 and min_path_sum([[1, 2, 3], [4, 5, 6]]) == 12 and min_path_sum([[5]]) == 5
