# A full mock, scripted (45 minutes)

Problem: predicted problem R1-3, distinct clients in the last K seconds. "I" is the interviewer. "K" is a strong candidate. Read it aloud once, then practise it with a friend playing the interviewer.

**[0:00]** I: "Hi, I'm an engineer on a storage team. We have 45 minutes. I'll give you a problem; please code in this doc, in Python. You can't run code. Ready?"
K: "Yes, ready. Thank you."

**[0:01]** I: "Imagine a server. Each time a client makes a request, your component is told. At any moment, someone can ask: how many different clients did we see in the last K seconds? Build that component."

**[0:02]** K: "Let me repeat it. I build a class. It receives events, each with a timestamp and a client id. It answers: how many distinct clients in the last K seconds. Correct?"
I: "Yes."
K: "A few questions. First, are timestamps integers in seconds?"
I: "Yes."
K: "Do events arrive in time order?"
I: "Assume yes for now."
K: "If now is 20 and K is 10, is an event at exactly time 10 inside the window?"
I: "What would you suggest?"
K: "I suggest the window is from now minus K, not included, to now, included. So time 10 is out, time 11 is in."
I: "Fine."
K: "The same client many times counts once, right?"
I: "Right."
K: "And the query: does it pass the current time, or should I use the time of the last event?"
I: "Pass the current time."
K: "Last question: how many events per second, and how many clients?"
I: "Think thousands of events per second, and up to a million clients."

**[0:05]** K writes in the doc:
```
# add_event(timestamp, client_id)
# get_count(now) -> distinct clients with an event in (now - K, now]
# timestamps non-decreasing; ints
# example K=10: a@1, b@2, a@3 -> count(3)=2, count(11)=2, count(12)=1, count(13)=0
```
K: "Here is an example. At time 11, the event a at 1 is out, but a at 3 is still in, so the count is still 2. At 12, b leaves. At 13, all leave."
I: "Good."

**[0:07]** K: "Simple approach first. Store every event in a list. On get_count, scan the list, keep events newer than now minus K, put the client ids in a set, return its size. Time: O(n) per query, n is the number of events. Memory grows forever. With thousands of events per second, that is too slow and too big."
I: "Agreed. Can you do better?"

**[0:08]** K: "Events leave the window in the same order they arrive, because time only goes forward. So I can use a queue, a deque. New events go on the right. Old events come off the left. But a client can have many events in the window. So I also keep a dictionary: client id to how many of its events are in the window. When an event leaves, I decrease the count. When the count reaches zero, I delete the client. Then the answer is just the size of the dictionary."
I: "What's the complexity?"
K: "Each event goes into the deque once and leaves once. So over all calls, the work is O(1) per event, amortised. get_count is amortised O(1) too. Memory is the number of events in the window, plus the clients."
I: "OK, go ahead and code it."

**[0:11]** K: "I will write the class with three methods. A private helper `_evict` removes old events. I will call it from both add and get."
K types the class (the R1-3 code on the predicted problems page), talking at each block:
- "Constructor: K, a deque of (timestamp, client), and a dict of counts."
- "add_event: append, increase the count, then evict up to this timestamp."
- "get_count: evict up to now, return len of the dict."
- "evict: while the oldest event is at or before now minus K, pop it, decrease, delete if zero."

**[0:20]** K: "Done with the first version. Now I will test by hand before I say it works."

**[0:21]** K walks the example with a small table:
```
K=10
add a@1   events=[(1,a)]               count={a:1}
add b@2   events=[(1,a),(2,b)]         count={a:1,b:1}
add a@3   events=[(1,a),(2,b),(3,a)]   count={a:2,b:1}
get(3)    evict ts<=-7: none            -> 2  ok
get(11)   evict ts<=1: pop (1,a), a:1   -> 2  ok
get(12)   evict ts<=2: pop (2,b), del b -> 1  ok
get(13)   evict ts<=3: pop (3,a), del a -> 0  ok
```
K: "At get(11), the condition is timestamp less than or equal to 11 minus 10, which is 1. So the event at 1 leaves. That matches my window rule: time 1 is out at time 11. If I had written 'less than', time 1 would stay in, which is wrong. So the boundary is correct."
I: "What about edge cases?"
K: "Empty: get_count on a new object returns 0, the while loop does nothing. K equal to 1: only events at exactly now count. Same client only: the dict has one key and the count goes up and down correctly."

**[0:26]** I: "You said O(1). Is it really O(1) for every call?"
K: "Not every call. One get_count after a long quiet time may pop many events. So the worst case for a single call is O(n). But each event is popped only once, so over many calls it is O(1) on average, amortised."
I: "Good. Now, a few clients send millions of events each. Memory?"

**[0:28]** K: "Right, the deque stores every event. But for a distinct count, I only need each client's last time. So I can keep an ordered dictionary: client to last time, ordered from oldest to newest. On each event, I update the time and move the client to the end. To evict, I look at the front: if its last time is out of the window, remove it. Memory becomes the number of distinct clients in the window, not the number of events. Time stays amortised O(1)."
I: "Can you write it?"
K writes `DistinctClientsSmall` (on the predicted problems page) in about 4 minutes, and runs the same example through it aloud.

**[0:34]** I: "Now, events can arrive out of order, a few seconds late."
K: "Then the oldest event is not always at the left. Two options. If late events are at most D seconds late, I could keep a buffer, but that is fragile. A cleaner way: keep last_seen per client as the maximum time seen, and a min-heap of (timestamp, client). To evict, pop from the heap while the top is out of the window; only delete the client if that timestamp equals its last_seen; otherwise it is an old copy and I skip it. This is a lazy delete. Each event is O(log n) now."
I: "And if the query time itself can go backwards?"
K: "Then I cannot throw anything away, because an old event might be needed again. I would need to keep all events, for example sorted per client, and answer by checking each client's events. That is much more expensive, so I would ask if we really need it."

**[0:39]** I: "Last one. This runs on 100 machines behind a load balancer. How do you get the global count?"
K: "If the load balancer sends each client always to the same machine, by hashing the client id, then each client is counted on one machine only, and the global count is the sum of the 100 counts. If clients can go to any machine, the sum double-counts. Then each machine would need to send its client sets, which is heavy. For a big system an approximate answer may be fine: a HyperLogLog sketch per second per machine, merged. I would ask how exact it must be."
I: "Great. Let's stop there."

**[0:42]** K summarises: "To sum up: deque plus count map, amortised O(1) time, memory O(events in window). Ordered dict version for memory O(clients). Heap with lazy delete for out-of-order events. Sharding by client for many machines."

**[0:43]** I: "What questions do you have for me?"
K: "What does your team own, and what does a normal week look like for a new L4 engineer?"

Where the interviewer pushed, and why:
- "What would you suggest?" at the window boundary: I test whether you can decide, not only ask.
- "Is it really O(1)?": a 2025 report failed on exactly this (answered O(1) for a windowed structure; feedback negative).
- Memory, out-of-order and scale follow-ups: the problem is a chain; Hire needs at least 2 of them handled clearly.
