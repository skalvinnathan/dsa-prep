def is_palindrome(s):
    lo, hi = 0, len(s) - 1
    while lo < hi:
        if s[lo] != s[hi]:
            return False        # mismatch: not a palindrome
        lo += 1
        hi -= 1
    return True

print(is_palindrome("racecar"))
