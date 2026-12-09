def coin_change(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount        # dp[a] = fewest coins to make a
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1        # use coin c last
    return dp[amount] if dp[amount] != INF else -1

print(coin_change([1, 2, 5], 11))
