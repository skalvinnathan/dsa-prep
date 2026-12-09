def num_islands(grid):
    rows, cols = len(grid), len(grid[0])

    def sink(r, c):
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != "1":
            return                   # water or outside: stop
        grid[r][c] = "0"             # mark as visited
        sink(r + 1, c)               # down
        sink(r - 1, c)               # up
        sink(r, c + 1)               # right
        sink(r, c - 1)               # left

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1           # a new island
                sink(r, c)           # sink all of it
    return count

grid = [list(row) for row in ["11000", "11010", "00100", "00011"]]
print(num_islands(grid))
