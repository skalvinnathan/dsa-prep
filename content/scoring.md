# How you are scored

Written from the interviewer's side: "I" is the interviewer, "he" or "you" is the candidate. The scoring details are reported by candidates and guides, not published by Google.

## How the scoring works (reported, not confirmed)
- Each interviewer writes notes during the round and a written feedback report afterwards. Reported deadline: about 48 hours for a screen, up to about a week for later rounds (Levels.fyi 2020, old).
- Each interviewer gives one score at the level the recruiter targets (L4 for you). Reported 6-point scale: Strong No Hire, No Hire, Lean No Hire, Lean Hire, Hire, Strong Hire. interviewing.io says 7 points, with an "on the fence" middle. Not confirmed.
- No pass mark is published. Reported: Hire and Strong Hire nearly always move on; Lean Hire depends on the written evidence; one weak round is survivable if the others are clear ("consistency across rounds matters more than perfection in one", a 2026 L4 candidate post).
- A hiring committee of people who did not interview you reads the written notes, not your face. So what matters is what the interviewer can WRITE: your exact words, your code, your complexity, your tests. If you do something good silently, it does not exist in the packet.
- Coding is weighted most at L4 (Hello Interview guide, 2026). G&L is a real gate with a low bar: arrogance, blame or invented stories can sink you; a polite, specific, honest candidate usually clears it. Sources disagree on how heavy a G&L "No Hire" is.

## Coding round at L4: my rubric (6 dimensions)

This is how I would structure my feedback. It is my synthesis of the reported grading points (problem solving, code, communication, handling ambiguity, edge cases, testing), not Google's form.

**A. Understanding the problem (scoping the vague prompt)**
- Lean No Hire: starts coding in the first 2 minutes. Misses an input type, a boundary or an empty case. Builds the wrong problem and finds out at minute 25.
- Hire: restates the problem in one sentence. Asks 3 to 5 useful questions (input size, order, duplicates, empty input, what to return when there is no answer). Writes one small example and checks it with me. Done by minute 8.
- Strong Hire: also asks the question that changes the algorithm ("Are timestamps in order?", "Can the graph have cycles?"), and states assumptions out loud so I can write them down.

**B. Problem solving and algorithm choice**
- Lean No Hire: no brute force, or stuck on one idea. Needs 3 or more hints. Cannot say why the idea is correct.
- Hire: gives a brute force with its cost in under 2 minutes, then finds the better idea alone or after one small hint. Says the time and space cost before coding, and it is right.
- Strong Hire: names 2 approaches and picks one with a reason ("heap is O(n log k), quickselect is O(n) average but harder to get right; I will do the heap"). Sees the trade-off without being asked.

**C. Code (correct, clean Python)**
- Lean No Hire: code does not run in my head: undefined names, wrong indices, loops that never end. Huge functions. Single-letter names everywhere. Uses `list.pop(0)` in a BFS and does not know it is O(n).
- Hire: working code for the main idea in about 15 minutes. Small helper functions. Clear names. Uses the right standard library tools (`collections.deque`, `heapq`, `dict`, `set`). One or two small bugs are fine if he finds them himself.
- Strong Hire: code is close to production style: guard clauses for empty input, no repeated logic, comments only where the logic is not obvious. Finishes with time to spare.

**D. Testing and debugging**
- Lean No Hire: says "I think it works". No dry run. I find the bug. ("Work on testability and debugging" appears in 3 separate reported feedbacks. It is the most common written criticism.)
- Hire: picks 2 or 3 test cases (normal, edge, tricky), walks the code line by line with a small table of variable values, finds and fixes his own bug.
- Strong Hire: chooses test cases that target the risky lines on purpose ("this tests the `<=` at the window boundary"). Writes them as asserts.

**E. Communication**
- Lean No Hire: long silences (over 60 seconds with no words). Or the opposite: talks for 5 minutes without a decision. Sentences trail off so I cannot write down what he decided. Does not take a hint when I give it.
- Hire: says what he is doing before he does it ("Step one: build the adjacency list"). Short sentences that end. Checks in with me at decision points. Takes hints quickly and says what changed.
- Strong Hire: I could write my feedback from his own words. He summarises at the end: approach, cost, what he would test more.

**F. Follow-ups (adapting to a changed constraint)**
- Lean No Hire: freezes or restarts from zero when I change the problem. Gives a wrong complexity for the new version ("still O(1)" when it is not; this exact mistake is in a failed 2025 report).
- Hire: explains how the solution changes and the new cost for 1 or 2 follow-ups. May code a small part of one.
- Strong Hire: answers 2 or 3 follow-ups, including a scale one ("what if this runs on 1,000 machines?"), with honest limits.

**What I would write (examples, my words):**
- Hire: "Asked good questions about window boundaries. Gave brute force O(n) per query, then optimised to amortised O(1) with a deque and a count map without hints. Coded cleanly in 14 min. Found an off-by-one at the boundary during his own dry run. Handled the out-of-order follow-up with a heap and lazy delete; complexity correct. Communication clear, sometimes quiet while coding. Hire."
- Lean No Hire: "Started coding before agreeing the approach. Needed two hints to reach BFS. Code had an index bug I pointed out. Did not test. Could not state space complexity. Ran out of time for follow-ups. Lean No Hire."

## G&L round at L4: my rubric (6 dimensions)

Built from the reported themes (thrive in ambiguity, value feedback, challenge the status quo, put the user first, do the right thing, care about the team; "emergent leadership" for people without a title). Those lists come from prep guides, not from Google. Reported, not confirmed.

**A. Ownership and initiative ("emergent leadership")**
- Lean No Hire: stories where he waited to be told. "We" everywhere, so I cannot find his part.
- Hire: at least one story where he saw a gap nobody owned and stepped in (for example a shared standard or a platform). Clear "I did" actions.
- Strong Hire: he stepped in, brought others along, and left something that lasts (a standard others still use, a library adopted fleet-wide) with a number.

**B. Collaboration and handling conflict**
- Lean No Hire: blames the other team. Wins by authority or by escalating. Speaks badly about colleagues or a past employer.
- Hire: describes the other side's real concern fairly, changes his approach to address it, keeps the relationship.
- Strong Hire: turns opponents into users (for example by building a demo with their real case), and can say what he would do differently.

**C. Ambiguity and priorities**
- Lean No Hire: "the requirements were bad" and stops there. Or waits for full clarity.
- Hire: makes a reasonable first version, writes down assumptions, checks them early with users or owners.
- Strong Hire: explains how he decided what to do first (risk, user impact), and what he deliberately did not do.

**D. Humility, feedback and learning from failure**
- Lean No Hire: a "failure" that is really a boast. No lesson. Defensive when I probe.
- Hire: a real mistake or miss, his own part named, the fix, and a lesson he now applies.
- Strong Hire: shows the lesson changed a system or a habit (for example "we now verify real cluster state, not the tool's exit code"), and he invites feedback.

**E. User focus and doing the right thing**
- Lean No Hire: optimises for his own convenience or the deadline over user harm.
- Hire: names the user and the harm, chooses the safe option, tells the right people.
- Strong Hire: weighs options openly (delay, partial ship, feature flag), and says who decides.

**F. Evidence quality and communication**
- Lean No Hire: vague, no numbers, story over 4 minutes, trails off, or sounds rehearsed and fake. Inconsistent details under probing (interviewers probe for invented stories).
- Hire: STAR in under 2 to 3 minutes, Situation short, most time on Action, one number in the Result. Holds up under 2 or 3 follow-ups.
- Strong Hire: crisp, honest about what he did not do, details stay consistent at the third "why".
