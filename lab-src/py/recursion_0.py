def fact(n):
    if n <= 1:
        return 1                  # base case: stop here
    return n * fact(n - 1)        # smaller problem first

print(fact(4))
