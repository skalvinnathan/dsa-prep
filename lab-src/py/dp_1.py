def climb(n):                        # 1 or 2 stairs per step
    ways = [0] * (n + 1)
    ways[0] = 1                      # one way to stand still
    for i in range(1, n + 1):
        ways[i] = ways[i - 1]        # last step was 1 stair
        if i >= 2:
            ways[i] += ways[i - 2]   # or last step was 2 stairs
    return ways[n]

print(climb(6))
