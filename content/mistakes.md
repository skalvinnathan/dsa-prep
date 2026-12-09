# Where first-time candidates fail, and the fix

These 8 are the most common ways to fail for someone who is new to DSA, uses AI tools and autocomplete at work, and has not done a live coding interview recently. Each comes with a drill.

**1. No DSA foundation: you do not recognise the pattern.**
How it shows: you understand the problem but do not see "this is multi-source BFS" or "this is binary search on the answer". You need 2 or 3 hints, which reads as Lean No Hire.
Drill: learn 10 templates until you can write each from a blank page in under 5 minutes, from memory: BFS (grid and graph), multi-source BFS, DFS with visited, Dijkstra, topological sort (Kahn), union-find, binary search on the answer, sliding window, heap top-k and interval heap, 1-D and grid DP. Each morning, write 3 of them from blank. Then do 2 or 3 problems a day by pattern, in this order: graphs and grids, design-a-class with time windows, intervals and heaps, binary search, DP, trie and prefix sums. After each problem, write one line: "Signal I should have seen: ...".

**2. AI dependence: you freeze without autocomplete.**
How it shows: you know the idea but cannot write `heapq` calls or deque syntax quickly. You hesitate on Python details.
Drill: from today, turn off Copilot and every AI tool for ALL interview practice. Practise in a Google Doc or a plain text editor with no plugins, no run button. Run the code only after you have declared it finished and tested it by hand. Count how many bugs the run finds; the goal is zero. Learn these by heart: `deque`, `popleft`, `heapq.heappush/heappop/heapreplace`, `dict.get(k, 0)`, `defaultdict(list)`, `sorted(key=...)`, `enumerate`, `zip`, `bisect_left`. Note: using AI in the real interview means disqualification per your recruiter.

**3. Trailing off: the interviewer cannot write down your decision.**
How it shows: "so maybe we can, like, use a ..." and the sentence fades. The interviewer is typing notes; an unfinished sentence is lost.
Drill: speak in short sentences that end with a full stop. Use signposts: "Step one." "My decision is: ..." "The cost is: ...". Record yourself solving one problem a day on your phone. Listen to 2 minutes of it. Count sentences that did not finish. Goal: fewer than 3 per 10 minutes by week 3. Practise saying the 6 key sentences of any problem out loud: "The input is...", "The brute force is... It costs...", "The better idea is...", "It costs ... time and ... space.", "Now I test with...", "I found a bug: ... I fix it by...".

**4. Not testing.**
How it shows: "I think it works." Interviewer finds the bug. This is the most common written criticism in reports ("work on testability and debugging", 3 separate reports; one committee asked for an extra round just for testing).
Drill: for every practice problem, before you run anything, write 3 tests as asserts (normal, edge, tricky) and trace one by hand with a table of variable values, line by line. Keep 5 to 6 minutes for this in every mock. If you have no time to test, you coded too slowly; that is information for the next drill.

**5. Slow start.**
How it shows: 12 minutes of questions, or freezing at the start because the prompt is vague. Then no time for follow-ups.
Drill: use one fixed opening routine. (1) Restate in one sentence. (2) Ask about input format and size, order, duplicates and empties, and what to return if no answer. (3) Write one small example and agree on the output. Stop by minute 8. Then say a brute force by minute 10, even a bad one. Time this part with a stopwatch on every practice problem.

**6. Silence.**
How it shows: you think quietly for 2 minutes. The interviewer cannot see your thoughts or help.
Drill: never go more than 30 seconds without a sentence. If you are stuck, say what you are trying: "I am checking if sorting helps. ... It does not, because order matters." When coding, say each block before you write it: "Now the loop that pops old events." Practise with a 30-second interval beep on your phone.

**7. Wrong complexity.**
How it shows: saying O(1) when a window can force O(n); not knowing that `list.pop(0)`, `x in list`, slicing and string `+=` in a loop are O(n); forgetting the space cost.
Drill: after every problem, write time AND space, and the worst single call vs amortised. Learn the cost table of Python operations above. For design-a-class problems, always answer three questions aloud: cost per call, amortised or worst case, and memory as the stream grows.

**8. Over-explaining.**
How it shows: G&L answers of 4 or 5 minutes with long background; coding explanations that repeat. The interviewer runs out of time for the probes they need for their feedback.
Drill: every G&L story in 60 to 90 seconds on a timer, first sentence = the headline ("I cut release time from two days to two hours by automating the checks."). In coding, explain the idea in 3 sentences, then ask "Shall I code this?".
