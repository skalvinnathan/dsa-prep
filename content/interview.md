# How the Google interview runs

This page is the whole process in order, so nothing on the day is a surprise. Details come from Google's own candidate guidance and from candidate reports between 2024 and 2026. Your recruiter tells you your exact loop: when in doubt, ask them.

## The loop for a software engineer at L3 or L4

| Step | What it is | Length |
|---|---|---|
| Hiring assessment | A short online questionnaire about how you work. No code. | About 30 minutes |
| Round 1 (video call) | 1 coding interview, and 1 Googleyness and Leadership interview | 45 minutes each |
| Round 2 (video call or in an office) | 2 more coding interviews | 45 minutes each |
| Hiring committee | People who did not meet you read the interviewers' written feedback | No meeting for you |
| Team match | Calls with managers who have an open place | 30 to 45 minutes each |
| Offer | Level, location and pay | |

- **No system design round at L4.** It becomes standard at L5.
- The whole process often takes 6 to 8 weeks.
- You choose the programming language. This site uses Python.
- **Do not use AI during an interview.** Google says this leads to disqualification.

## What a coding interview looks like

- A video call with one engineer. They share a **Google Doc** or a very simple editor.
- You cannot run the code. There is no autocomplete and no error highlighting. You test by reading your own code line by line.
- The interviewer describes one problem, often as a short story ("we have a data centre floor..."). It is vague on purpose. You are expected to ask questions.
- After you solve it they change one rule ("what if the timestamps are not in order?"). These follow-ups are part of the score.
- In an office, it is the same thing on a laptop or a whiteboard.
- The interviewer writes notes while you talk. What they can write down is what the committee sees. So say your decisions in short, finished sentences.

## The 45-minute clock

| Minutes | What you do |
|---|---|
| 0 to 3 | Hello. One line about you if they ask. |
| 3 to 8 | Repeat the problem in your own words. Ask 3 to 5 questions. Agree one small example. |
| 8 to 12 | Say the simple, slow solution and its cost. Do not code it unless asked. |
| 12 to 17 | Say the better idea and its cost. Wait for the interviewer to agree. |
| 17 to 31 | Write the code, saying each block before you type it. |
| 31 to 37 | Test by hand with 2 or 3 cases. Find and fix your own bug. |
| 37 to 43 | Follow-up questions. |
| 43 to 45 | Your question for them. |

## The six steps (use them on every practice problem)

1. **Repeat and clarify.** "So I get a list of numbers and a target, and I return two indexes. Can the list be empty? Can numbers repeat? How big can it be?"
2. **Work an example.** Write a small input and its answer. Add one tricky case.
3. **Brute force, with its cost.** "Check every pair: O(n^2) time, O(1) space." A correct slow answer is better than silence.
4. **Better idea, with its cost.** "If I remember each number in a dict, I find the partner in one step: O(n) time, O(n) space."
5. **Code while talking.** Real Python, clear names, small helper functions.
6. **Test by hand.** Walk your example through the code line by line with a small table of variable values. Then the edges: empty input, one item, duplicates, very large.

## What Google says it expects in coding rounds

- Real code, not pseudo-code, with correct syntax.
- The right data structure for the job, and the time and space cost of your solution in Big-O.
- You think aloud and state your assumptions.
- You find edge cases and test your own code.
- You take hints. The interviewer is there to help, and using a hint well is a good sign.
- Topics named in the guidance: hash tables, heaps, trees (including binary search trees and tries), graphs, sorting, recursion, and shortest-path algorithms such as Dijkstra.

## Set up your practice the same way

1. Make a Google Doc called "Practice". Set the font to Courier New or Roboto Mono.
2. In Tools > Preferences, turn off automatic capitalisation, smart quotes, autocorrect and link detection.
3. Indent with 4 spaces.
4. Solve every practice problem in that doc first. Paste it into LeetCode only after you have tested it by hand. Count the bugs the run finds: the goal is 0 or 1.
5. No AI tools and no autocomplete while you practise.

## The Googleyness and Leadership interview

One 45-minute conversation with no code. You tell short true stories from your work and answer "what would you do if..." questions. See the Googleyness page for the questions and the shape of a good answer.
