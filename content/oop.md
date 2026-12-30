# OOP for coding interviews

Many Google coding rounds ask you to **design a small class**: a text editor, a bank, browser history, a counter over a time window. They grade the data structure you choose, the cost of each method, and clean code. This page covers the Python you need for that, the method to follow in the room, and three worked examples you can type and run.

## A class in Python

```python
class Counter:
    def __init__(self, start=0):     # runs when you write Counter()
        self.count = start           # state lives on self

    def add(self, n=1):              # a method: always takes self first
        self.count += n
        return self.count


c = Counter()
c.add()
c.add(5)
assert c.count == 6
```

- `__init__` sets up the state. `self` is the object itself.
- Every method takes `self` first. Inside, reach state with `self.name`.
- Call it as `Counter()`, never `Counter.__init__()`.

## The trap: a mutable default argument

```python
class Basket:
    def __init__(self, items=None):  # never write items=[]
        self.items = items if items is not None else []


a, b = Basket(), Basket()
a.items.append("apple")
assert b.items == []                 # with items=[] both would share one list
```

A default like `[]` is created once and shared by every object. Use `None` and make a new list inside.

## Instance attributes and class attributes

```python
class Account:
    bank_name = "Demo Bank"          # class attribute: shared by all accounts

    def __init__(self, owner):
        self.owner = owner           # instance attribute: one per account


x, y = Account("asha"), Account("ravi")
assert x.bank_name == y.bank_name and x.owner != y.owner
```

Keep changing data on `self`. Use class attributes only for constants.

## dataclass: less typing for data holders

```python
from dataclasses import dataclass, field


@dataclass
class Order:
    order_id: int
    items: list = field(default_factory=list)   # the safe way to default to a new list
    paid: bool = False


o = Order(7)
o.items.append("pen")
assert o == Order(7, ["pen"], False)            # __init__, __eq__ and __repr__ are written for you
```

Use it for small records inside your design (an order, a meeting, a request). It writes `__init__`, `__repr__` and `__eq__` for you.

## Keep the inside private

```python
class Wallet:
    def __init__(self):
        self._balance = 0            # leading underscore: "internal, do not touch"

    @property
    def balance(self):               # read it like an attribute: w.balance
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self._balance += amount


w = Wallet()
w.deposit(50)
assert w.balance == 50
```

- Python has no true private fields. A leading `_` tells readers "internal".
- `@property` gives read access without letting callers change the value directly.
- Raise `ValueError` for bad input, but first ask the interviewer whether you should validate input at all.

## Composition first, inheritance when it really is "a kind of"

```python
from abc import ABC, abstractmethod


class Shape(ABC):                    # an interface: says what every shape must do
    @abstractmethod
    def area(self):
        ...


class Rect(Shape):                   # inheritance: a Rect IS a Shape
    def __init__(self, w, h):
        self.w, self.h = w, h

    def area(self):
        return self.w * self.h


class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side * self.side


class Canvas:                        # composition: a Canvas HAS shapes
    def __init__(self):
        self.shapes = []

    def add(self, shape):
        self.shapes.append(shape)

    def total_area(self):
        return sum(s.area() for s in self.shapes)   # polymorphism: each shape knows its own area


cv = Canvas()
cv.add(Rect(2, 3))
cv.add(Square(2))
assert cv.total_area() == 10
```

- **Inheritance** ("is a"): use it when the child really is a kind of the parent and shares its interface.
- **Composition** ("has a"): put objects inside other objects. It is usually simpler and easier to change. Prefer it.
- **Polymorphism:** `total_area` calls `area()` without knowing which shape it has.
- `ABC` with `@abstractmethod` stops anyone creating a `Shape()` that has no area.

## The design-a-class round: seven steps

1. **Agree the API.** Write the method names, inputs and return values in the doc. Ask what happens on bad input (an unknown account, more steps than history).
2. **Choose the state.** Which fields does the object hold, and which data structure is each one? Say why, and say the memory cost.
3. **State the rules that must always hold** ("cursor is between 0 and length", "balance never goes negative").
4. **Say the cost of each method** before you code. Aim for O(1) or O(log n) for the frequent ones.
5. **Write the code**, one method at a time, saying what each does.
6. **Test with a sequence of calls**, writing the expected result next to each.
7. **Follow-ups:** what if there are a million users, or many threads? Answer honestly and briefly; for threads, "I would put a lock around the methods that change state".

## Worked example 1: Design Browser History (LeetCode 1472)

**API:** `BrowserHistory(homepage)`, `visit(url)` clears the forward history, `back(steps)` and `forward(steps)` return the current page and never go past the ends.

**State:** a list of pages, the index of the current page, and the index of the last valid page. Keeping `last` means `visit` never has to delete anything.

**Cost:** every method is O(1). Memory O(number of visits).

```python
class BrowserHistory:
    def __init__(self, homepage):
        self.pages = [homepage]
        self.cur = 0                 # index of the page we are on
        self.last = 0                # last valid index; pages after it are stale

    def visit(self, url):
        self.cur += 1
        if self.cur < len(self.pages):
            self.pages[self.cur] = url       # overwrite instead of deleting the forward pages
        else:
            self.pages.append(url)
        self.last = self.cur

    def back(self, steps):
        self.cur = max(0, self.cur - steps)
        return self.pages[self.cur]

    def forward(self, steps):
        self.cur = min(self.last, self.cur + steps)
        return self.pages[self.cur]


bh = BrowserHistory("leetcode.com")
bh.visit("google.com")
bh.visit("facebook.com")
bh.visit("youtube.com")
assert bh.back(1) == "facebook.com"
assert bh.back(1) == "google.com"
assert bh.forward(1) == "facebook.com"
bh.visit("linkedin.com")
assert bh.forward(2) == "linkedin.com"   # nothing ahead after a visit
assert bh.back(2) == "google.com"
assert bh.back(7) == "leetcode.com"      # cannot go before the homepage
```

## Worked example 2: a bookkeeping system (Simple Bank System, LeetCode 2043)

**API:** `Bank(balance)` where account i (starting at 1) has `balance[i - 1]`. `transfer(a, b, money)`, `deposit(a, money)`, `withdraw(a, money)` return `True` if done and `False` if an account does not exist or the money is not there.

**State:** a list of balances. Account numbers start at 1, so a helper checks and converts them in one place.

**Cost:** every method O(1). Memory O(number of accounts).

```python
class Bank:
    def __init__(self, balance):
        self.balance = list(balance)          # copy, so the caller's list is not changed

    def _valid(self, account):
        return 1 <= account <= len(self.balance)

    def transfer(self, account1, account2, money):
        if not (self._valid(account1) and self._valid(account2)):
            return False
        if self.balance[account1 - 1] < money:
            return False
        self.balance[account1 - 1] -= money
        self.balance[account2 - 1] += money
        return True

    def deposit(self, account, money):
        if not self._valid(account):
            return False
        self.balance[account - 1] += money
        return True

    def withdraw(self, account, money):
        if not self._valid(account) or self.balance[account - 1] < money:
            return False
        self.balance[account - 1] -= money
        return True


bank = Bank([10, 100, 20, 50, 30])
assert bank.withdraw(3, 10) is True        # account 3: 20 -> 10
assert bank.transfer(5, 1, 20) is True     # account 5: 30 -> 10, account 1: 10 -> 30
assert bank.deposit(5, 20) is True         # account 5: 10 -> 30
assert bank.transfer(3, 4, 15) is False    # account 3 only has 10
assert bank.withdraw(10, 50) is False      # account 10 does not exist
```

Follow-ups to be ready for: "keep a history of transactions" (append a small dataclass record to a list on every change), "many threads" (one lock around each method that changes balances).

## Worked example 3: Design a Text Editor (LeetCode 2296)

**API:** `addText(text)` types at the cursor. `deleteText(k)` deletes up to k characters to the left of the cursor and returns how many it deleted. `cursorLeft(k)` and `cursorRight(k)` move the cursor and return the last up to 10 characters to its left.

**State:** two stacks. `left` holds the characters before the cursor; `right` holds the characters after it, in reverse, so the character next to the cursor is on top of each stack. Moving the cursor moves characters from one stack to the other.

**Cost:** `addText` is O(length of text); the others are O(k). A single string would make every edit in the middle O(n).

```python
class TextEditor:
    def __init__(self):
        self.left = []                # characters before the cursor
        self.right = []               # characters after the cursor, reversed

    def addText(self, text):
        self.left.extend(text)

    def deleteText(self, k):
        deleted = min(k, len(self.left))
        for _ in range(deleted):
            self.left.pop()
        return deleted

    def cursorLeft(self, k):
        for _ in range(min(k, len(self.left))):
            self.right.append(self.left.pop())
        return "".join(self.left[-10:])

    def cursorRight(self, k):
        for _ in range(min(k, len(self.right))):
            self.left.append(self.right.pop())
        return "".join(self.left[-10:])


te = TextEditor()
te.addText("leetcode")                     # leetcode|
assert te.deleteText(4) == 4               # leet|
te.addText("practice")                     # leetpractice|
assert te.cursorRight(3) == "etpractice"   # already at the end; last 10 chars on the left
assert te.cursorLeft(8) == "leet"          # leet|practice
assert te.deleteText(10) == 4              # |practice
assert te.cursorLeft(2) == ""              # nothing on the left
assert te.cursorRight(6) == "practi"       # practi|ce
```

## What to say about your design

- "I hold X in a dict because the frequent call looks it up by id: O(1). The cost is O(n) memory."
- "I keep a `last` index instead of deleting forward pages, so `visit` stays O(1)."
- "Two stacks keep the characters on each side of the cursor, so moving the cursor only touches k characters."
- "If this had to be safe with many threads, I would add a lock around the methods that change state."
