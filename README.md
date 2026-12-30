# DSA Prep: zero to interview-ready in 14 days

**Open the site: https://skalvinnathan.github.io/dsa-prep/**

A one-page-a-day path to learn data structures and algorithms in Python, written for a working engineer who has never studied DSA and is aiming at Google-style coding rounds.

Three ways in: the **10-day sprint** to Round 1 (30 minutes a day, Sat 26 Dec 2026 to Mon 4 Jan 2027), the **19-day course** (30 minutes a day, more topics, for later), and the **14 full lessons** for days with more time.

Each full lesson has six steps: watch one video per topic, see the idea move in the visual lab, read the idea with do and do not, type the tested Python pattern, solve the named problems (with hints), and close the day.

## What is in the site

| Page | What it is |
|---|---|
| Plan | The 10-day sprint with a "continue" button, then the 19-day course and the 14 full lessons |
| Visual lab | 23 animated lessons: step through an algorithm next to its Python |
| Predicted problems | 12 Google-style problems with hints, tested solutions and follow-ups |
| The interview | How the rounds run, the 45-minute clock, scoring, a scripted mock, a readiness test |
| Googleyness | The likely behavioural questions and the shape of a good answer |
| All topics | 55 topics with do and do not, cost, practice and 192 video links |
| DS & OOP | How each Python data structure works inside (costs, memory, when to pick it), and OOP for design-a-class rounds with three tested examples; plus a 7-session 30-minute add-on |
| Python | The small part of Python that coding rounds need |
| Mistake log | Misses and re-solve ticks, saved in your browser |

Progress is saved in the browser (localStorage). The mistake log page can copy your progress to another device.

## Build

```bash
pip install markdown2
python build.py        # needs node for the lab; writes docs/
```

- `plan.py`: the 14 full lessons with their problems and hints, the 19-day 30-minute course (`TRACK`), the 10-day sprint (`SPRINT`) and the data structures and OOP add-on (`DSOOP`).
- `templates/*.py`: the Python patterns. Each file ends with checks, and the build runs them.
- `data/topics.json`: topics, do and do not, and video links.
- `content/*.md`: the reference pages.
- `lab-src/`: the visual lab (`node build.js`, tests with `node test.js`).
- `docs/`: the built site, served by GitHub Pages.

## Notes

- The predicted problems are question types drawn from public candidate reports. They are not leaked questions.
- Scoring and process details are reported by candidates and guides, not published by Google.
- Problem links go to LeetCode. Videos belong to their creators.
