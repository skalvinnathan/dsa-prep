s = "cat"
try:
    s[0] = "b"              # try to change one letter
except TypeError:
    print("strings cannot change")
t = "b" + s[1:]             # build a NEW string
parts = []
for ch in reversed(s):
    parts.append(ch)        # cheap: add to a list
rev = "".join(parts)        # join once at the end
print(rev)
