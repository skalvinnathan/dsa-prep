def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)         # opener: push it
        elif not stack or stack.pop() != pairs[ch]:
            return False             # wrong or missing opener
    return not stack                 # everything closed?

print(is_valid("{[()]}("))
