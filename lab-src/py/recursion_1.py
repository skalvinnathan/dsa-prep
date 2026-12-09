def fib(n, memo):
    if n <= 1:
        return n                         # base case
    if n in memo:
        return memo[n]                   # already known: reuse
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)   # solve once
    return memo[n]                       # hand the answer back

print(fib(6, {}))
