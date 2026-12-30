"""Build the static site into docs/ (served by GitHub Pages).

    pip install markdown2
    python build.py

Reads plan.py (the 14 days), data/topics.json (topics and video links), templates/*.py (pattern code,
run here so a broken template stops the build), content/*.md (reference pages) and lab-src/ (the visual lab).
"""
import datetime, html, json, os, re, shutil, subprocess, sys

import markdown2

import plan

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "docs")
E = html.escape
SITE = "DSA Prep"


def md(text):
    out = markdown2.markdown(text, extras=["fenced-code-blocks", "tables", "task_list", "cuddled-lists", "code-friendly", "header-ids"])
    return out.replace("<table>", '<div class="tw"><table>').replace("</table>", "</table></div>")


def inline(text):
    """Escape, then turn `code` into <code>."""
    return re.sub(r"`([^`]+)`", r"<code>\1</code>", E(text))


def read(*parts):
    return open(os.path.join(ROOT, *parts), encoding="utf-8").read()


TOPICS = {}
DATA = json.loads(read("data", "topics.json"))
for ph in DATA["phases"]:
    for t in ph["topics"]:
        TOPICS[t["id"]] = t

NAV = [("index.html", "Plan"), ("lab/", "Visual lab"), ("problems.html", "Predicted problems"), ("interview.html", "The interview"),
       ("googleyness.html", "Googleyness"), ("topics.html", "All topics"), ("ds.html", "DS & OOP"), ("python.html", "Python"), ("log.html", "Mistake log")]
INTERVIEW_SUB = [("interview.html", "How it runs"), ("scoring.html", "How you are scored"), ("mock.html", "A full mock, scripted"),
                 ("mistakes.html", "Where people fail"), ("stages.html", "Stage by stage"), ("readiness.html", "Readiness test")]


def page(fname, title, body, cur=None, desc=""):
    nav = "".join('<a href="%s"%s>%s</a>' % (h, ' class="cur" aria-current="page"' if h == (cur or fname) else "", E(t)) for h, t in NAV)
    doc = ("<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
           "<title>%s | %s</title><meta name=\"description\" content=\"%s\"><link rel=\"stylesheet\" href=\"assets/site.css\"></head>"
           "<body><header class=\"top\"><a class=\"brand\" href=\"index.html\">%s</a><nav aria-label=\"Site\">%s</nav></header>"
           "<main>%s</main><footer><p>Free study notes. Problem links go to LeetCode; videos belong to their creators. "
           "Progress is saved in this browser only.</p></footer><script src=\"assets/site.js\"></script></body></html>\n"
           ) % (E(title), SITE, E(desc or title), SITE, nav, body)
    open(os.path.join(OUT, fname), "w", encoding="utf-8").write(doc)


def day_date(n):
    return datetime.date(*plan.START) + datetime.timedelta(days=n - 1)


def day_file(n):
    return "day-%02d.html" % n


def lc(slug):
    return "https://leetcode.com/problems/%s/" % slug


LAB_NAMES = dict(re.findall(r"id: '([a-z0-9-]+)', title: '(?:[^'\\\\]|\\\\.)*', short: '([^']+)'", "".join(read("lab-src", f) for f in ("lessons1.js", "lessons2.js", "lessons3.js"))))
assert len(LAB_NAMES) == 23, len(LAB_NAMES)
for _d in plan.DAYS:
    for _i in _d["lab"]:
        assert _i in LAB_NAMES, (_d["n"], _i)


def template_html(name):
    src = read("templates", name + ".py")
    subprocess.run([sys.executable, os.path.join(ROOT, "templates", name + ".py")], check=True)  # the checks at the bottom must pass
    shown = src.split("# --- checks ---")[0].rstrip() + "\n"
    return "<pre><code>%s</code></pre>" % E(shown)


def video_li(v, first=False):
    return '<li%s><a href="%s" target="_blank" rel="noopener">%s</a> <span class="meta">%s, %s min</span><span class="why">%s</span></li>' % (
        ' class="first"' if first else "", E(v["url"]), E(v["title"]), E(v["channel"]), E(str(v.get("minutes", "?"))), E(v.get("why", "")))


def problem_li(dn, p, optional=False):
    num, title, slug, level, hint = p
    key = "p%d" % num
    return ('<li class="prob"><label><input type="checkbox" data-key="%s"><span><a href="%s" target="_blank" rel="noopener">%d. %s</a> '
            '<span class="lvl %s">%s</span>%s</span></label><details><summary>Stuck for 20 minutes? Open the hint</summary><p>%s</p></details></li>'
            ) % (key, lc(slug), num, E(title), level.lower(), level, ' <span class="opt">if you have time</span>' if optional else "", inline(hint))


# ---------- predicted problems (content/predicted_problems.md with markers)
def build_problems():
    src = read("content", "predicted_problems.md")
    first = src.index("<!--problem ")
    intro, rest = src[:first], src[first:]
    out = [md(intro), '<p class="note">Use each problem as a mock: read only the prompt, set a 45-minute timer, and solve it aloud in a Google Doc. Open the hints one at a time, and the solution only when you are done.</p>']
    toc, titles = [], {}
    for chunk in re.split(r"(?=<!--problem )", rest):
        if not chunk.strip():
            continue
        m = re.match(r"<!--problem (R\d-\d)-->\n### (.*?)\n", chunk)
        pid, title = m.group(1), m.group(2)
        titles[pid] = re.sub(r"^R\d-\d\. ", "", title)
        body = chunk[m.end():]
        head, x = body.split("<!--hints-->")
        hints, x = x.split("<!--solution-->")
        sol, x = x.split("<!--after-->")
        after, tail = x.split("<!--end-->")
        part = ""
        if "<!--part-->" in tail:
            part = md(tail.split("<!--part-->")[1])
        toc.append('<li><a href="#%s">%s</a></li>' % (pid.lower(), E(title)))
        out.append('<section class="pp" id="%s"><h2>%s</h2>%s<details><summary>Hints (open only when stuck)</summary>%s</details>'
                   '<details><summary>Solution, cost and follow-ups</summary>%s</details>%s'
                   '<label class="done"><input type="checkbox" data-key="pp-%s"> I solved this from a blank page</label></section>%s'
                   % (pid.lower(), E(title), md(head), md(hints), md(sol), md(after), pid, part))
    out.insert(2, '<nav class="toc" aria-label="Problems"><ol>%s</ol></nav>' % "".join(toc))
    page("problems.html", "12 predicted problems", "".join(out), desc="Twelve Google-style coding problems with hints, tested Python solutions and follow-ups.")
    return titles


def build_md_page(fname, src_name, cur, sub=None, desc=""):
    text = read("content", src_name)
    title = re.match(r"# (.*)", text).group(1)
    subnav = ""
    if sub:
        subnav = '<nav class="sub" aria-label="The interview">%s</nav>' % "".join(
            '<a href="%s"%s>%s</a>' % (h, ' class="cur" aria-current="page"' if h == fname else "", E(t)) for h, t in sub)
    page(fname, title, subnav + '<article class="md" data-page="%s">%s</article>' % (fname.split(".")[0], md(text)), cur=cur, desc=desc)


# ---------- full lessons (the 14 long lessons, no dates)
def lesson_file(n):
    return "lesson-%02d.html" % n


def lesson_budget(d):
    return "full lesson: about 4 to 5 hours" if d["kind"] == "long" else "full lesson: about 2 hours"


def build_lesson(d, pp_titles):
    n = d["n"]
    steps = []
    w = []
    for tid in d["topics"]:
        t = TOPICS[tid]
        vids = t["videos"]
        if not vids:
            continue
        more = ""
        if len(vids) > 1:
            more = "<details><summary>%d more on this topic</summary><ul class=\"vids\">%s</ul></details>" % (len(vids) - 1, "".join(video_li(v) for v in vids[1:]))
        w.append('<div class="topicv"><h3>%s</h3><ul class="vids">%s</ul>%s</div>' % (E(t["title"]), video_li(vids[0], True), more))
    if w:
        steps.append(("Watch", "One video per topic. Watch at 1.25x or 1.5x speed. A second video only if the first did not click.", "".join(w)))
    if d["lab"]:
        links = "".join('<a class="btn2" href="lab/#%s">&#9654; %s</a>' % (i, E(LAB_NAMES[i])) for i in d["lab"])
        steps.append(("See it move", "Open each animated lesson, press Play, then change the input and run it again. Watch which Python line is lit.", '<div class="labs">%s</div>' % links))
    u = ["<h3>%s</h3><p>%s</p>" % (E(name), inline(idea)) for name, idea in d["ideas"]]
    for tid in d["topics"]:
        t = TOPICS[tid]
        if not (t["do"] or t["dont"]):
            continue
        u.append('<div class="rule"><h4>%s</h4><p class="what">%s</p><div class="dd"><div class="do"><b>Do</b><ul>%s</ul></div><div class="dont"><b>Do not</b><ul>%s</ul></div></div>%s</div>' % (
            E(t["title"]), inline(t["what"]), "".join("<li>%s</li>" % inline(x) for x in t["do"]), "".join("<li>%s</li>" % inline(x) for x in t["dont"]),
            '<p class="cost"><b>Cost:</b> %s</p>' % inline(t["cost"]) if t["cost"] else ""))
    steps.append(("Understand", "Read this once, slowly.", "".join(u)))
    if d["templates"]:
        steps.append(("Type the pattern", "Type this code yourself in a plain editor (no paste, no autocomplete), run it, and change the inputs. These few functions are the patterns behind the problems.",
                      "".join(template_html(t) for t in d["templates"])))
    s = []
    if d["problems"]:
        s.append('<ul class="probs">%s%s</ul>' % ("".join(problem_li(n, p) for p in d["problems"]), "".join(problem_li(n, p, True) for p in d["more"])))
    if d["predicted"]:
        s.append('<h3>Google-style problem%s</h3><p>Read only the prompt, then solve it aloud as a mock. The hints and the tested solution are folded away on the page.</p><ul class="probs">%s</ul>' % (
            "s" if len(d["predicted"]) > 1 else "",
            "".join('<li class="prob"><label><input type="checkbox" data-key="pp-%s"><span><a href="problems.html#%s">%s. %s</a></span></label></li>' % (x, x.lower(), x, E(pp_titles[x])) for x in d["predicted"])))
    if d["mock"]:
        pool = "".join('<li><a href="%s" target="_blank" rel="noopener">%d. %s</a></li>' % (lc(sl), num, E(t)) for num, t, sl in plan.MOCK_POOL)
        s.append('<h3>Timed mock</h3><p>Pick one problem below that you have never seen. 45-minute timer. Talk aloud and record yourself on your phone. Google Doc, no AI, no running the code until you have tested it by hand. '
                 'Then score yourself with <a href="scoring.html">the scoring page</a>.</p><details><summary>Mock problems (do not read ahead)</summary><ol class="pool">%s</ol></details>' % pool)
    if s:
        steps.append(("Solve", "In your Google Doc, aloud, with the six steps: clarify, example, brute force and cost, better idea and cost, code, test by hand. "
                      "45 minutes at most per problem. No AI and no autocomplete.", "".join(s)))
    close = ['<li>Write every problem you could not solve cleanly in the <a href="log.html">mistake log</a>, with the rule you learned in one sentence.</li>',
             '<li>Explain one of the solutions aloud in under 2 minutes, with its time and space cost.</li>']
    close += ["<li>%s</li>" % inline(x) for x in d["extra"]]
    steps.append(("Close", "", "<ul>%s</ul>" % "".join(close)))
    body = ['<p class="crumb"><a href="index.html">Plan</a> / <a href="index.html#lessons">Full lessons</a> / Lesson %d of %d</p>' % (n, len(plan.DAYS)),
            '<h1>Lesson %d: %s</h1>' % (n, E(d["title"])),
            '<p class="daymeta"><span>%s</span><span>Open it on a day you have more than 30 minutes</span></p>' % lesson_budget(d),
            '<p class="goal"><b>After this lesson you can:</b> %s</p>' % inline(d["goal"])]
    for i, (name, how, inner) in enumerate(steps, 1):
        body.append('<section class="step"><h2><span class="num">%d</span>%s</h2>%s%s</section>' % (i, E(name), '<p class="how">%s</p>' % how if how else "", inner))
    prev = '<a href="%s">&larr; Lesson %d</a>' % (lesson_file(n - 1), n - 1) if n > 1 else "<span></span>"
    nxt = '<a href="%s">Lesson %d &rarr;</a>' % (lesson_file(n + 1), n + 1) if n < len(plan.DAYS) else '<a href="index.html">Back to the plan</a>'
    body.append('<div class="finish"><button type="button" class="btn" id="daydone" data-day="L%d" data-label="Lesson %d">Mark Lesson %d as done</button><div class="pn">%s%s</div></div>' % (n, n, n, prev, nxt))
    page(lesson_file(n), "Lesson %d: %s" % (n, d["title"]), '<article class="day">%s</article>' % "".join(body), cur="index.html", desc=d["goal"])


# ---------- the 30-minute pages: the 10-day sprint and the 19-day course
PROBS = {p[0]: p for d in plan.DAYS for p in d["problems"] + d["more"]}
PROBS.update(plan.EXTRA_PROBS)
TRACKS = {
    "sprint": dict(items=plan.SPRINT, file="sprint-%02d.html", name="10-day sprint", key="S%d", label="Sprint day %d", start=plan.SPRINT_START),
    "course": dict(items=plan.TRACK, file="day-%02d.html", name="19-day course", key="%d", label="Day %d", start=None),
    "dsoop": dict(items=plan.DSOOP, file="ds-oop-%02d.html", name="Data structures and OOP add-on", key="A%d", label="Add-on %d", start=None),
}


def tfile(kind, n):
    return TRACKS[kind]["file"] % n


SCHED_POS = {kn: i for i, kn in enumerate(plan.SCHEDULE, 1)}


def sched_date(i):
    return datetime.date(*plan.SCHEDULE_START) + datetime.timedelta(days=i - 1)


def sprint_date(n):
    return datetime.date(*plan.SPRINT_START) + datetime.timedelta(days=n - 1)


def shortest(tid):
    vids = sorted(TOPICS[tid]["videos"], key=lambda v: v.get("minutes", 99))
    return vids[0] if vids else None


def track_videos(t):
    return [shortest(x) for x in t["watch"]] + ([t["video"]] if t.get("video") else [])


def track_watch_minutes(t):
    return sum(v.get("minutes", 0) for v in track_videos(t))


def build_track(kind, t, pp_titles):
    tr = TRACKS[kind]
    total = len(tr["items"])
    n = t["n"]
    steps = []
    wm = track_watch_minutes(t)
    if track_videos(t):
        vids = track_videos(t)
        steps.append(("Watch (%d min)" % wm, "At normal speed. If you are short of time, 1.5x.", '<ul class="vids">%s</ul>' % "".join(video_li(v, True) for v in vids)))
    do = []
    for task in t.get("tasks", []):
        do.append('<p class="addon">%s</p>' % inline(task))
    if t["problems"]:
        do.append('<ul class="probs">%s</ul>' % "".join(problem_li(n, PROBS[x]) for x in t["problems"]))
    for x in t.get("predicted", []) + t.get("predicted_read", []):
        do.append('<ul class="probs"><li class="prob"><label><input type="checkbox" data-key="pp-%s"><span><a href="problems.html#%s">%s. %s</a></span></label></li></ul>' % (x, x.lower(), x, E(pp_titles[x])))
    if t.get("mock_problem"):
        num, title, slug = t["mock_problem"]
        do.append('<details><summary>The mock problem (open only when you start the timer)</summary><ul class="probs"><li class="prob"><a href="%s" target="_blank" rel="noopener">%d. %s</a></li></ul></details>' % (lc(slug), num, E(title)))
    if t.get("template"):
        do.append('<details><summary>Pattern code for today (open if you are stuck, then type it yourself)</summary>%s</details>' % template_html(t["template"]))
    how = "In a Google Doc, aloud: clarify, example, brute force and its cost, better idea and its cost, code, test by hand. No AI, no autocomplete." if t["problems"] else ""
    steps.append(("Do (%d min)" % (30 - wm) if wm else "Do (30 min)", how, "".join(do)))
    more = ""
    if t.get("lesson"):
        more = '<p class="more">More time today? Open <a href="%s">Lesson %d: %s</a> for the full version: the animated lab, do and do not, and more problems.</p>' % (
            lesson_file(t["lesson"]), t["lesson"], E(plan.DAYS[t["lesson"] - 1]["title"]))
    pos = SCHED_POS.get((kind, n))
    meta = ['<span>Plan day %d of %d &middot; %s</span>' % (pos, len(plan.SCHEDULE), sched_date(pos).strftime("%a %-d %b"))] if pos else []
    meta.append("<span>30 minutes</span>")
    label = tr["label"] % n
    body = ['<p class="crumb"><a href="index.html">Plan</a> / %s / Day %d of %d</p>' % (tr["name"], n, total),
            '<h1>%s: %s</h1>' % (E(label), E(t["title"])),
            '<p class="daymeta">%s</p>' % "".join(meta),
            '<p class="goal"><b>After today you can:</b> %s</p>' % inline(t["goal"])]
    for i, (name, how2, inner) in enumerate(steps, 1):
        body.append('<section class="step"><h2><span class="num">%d</span>%s</h2>%s%s</section>' % (i, E(name), '<p class="how">%s</p>' % how2 if how2 else "", inner))
    body.append('<p class="close">Stuck or wrong? One line in the <a href="log.html">mistake log</a>.</p>' + more)
    if pos:
        pk = plan.SCHEDULE[pos - 2] if pos > 1 else None
        nk = plan.SCHEDULE[pos] if pos < len(plan.SCHEDULE) else None
        prev = '<a href="%s">&larr; Plan day %d</a>' % (tfile(*pk), pos - 1) if pk else "<span></span>"
        nxt = '<a href="%s">Plan day %d &rarr;</a>' % (tfile(*nk), pos + 1) if nk else '<a href="index.html#interview">Interview day &rarr;</a>'
    else:
        prev = '<a href="%s">&larr; Day %d</a>' % (tfile(kind, n - 1), n - 1) if n > 1 else "<span></span>"
        nxt = '<a href="%s">Day %d &rarr;</a>' % (tfile(kind, n + 1), n + 1) if n < total else '<a href="index.html">Back to the plan</a>'
    key = tr["key"] % n
    body.append('<div class="finish"><button type="button" class="btn" id="daydone" data-day="%s" data-label="%s">Mark %s as done</button><div class="pn">%s%s</div></div>' % (key, label, label, prev, nxt))
    page(tfile(kind, n), "%s: %s" % (label, t["title"]), '<article class="day">%s</article>' % "".join(body), cur="index.html", desc=t["goal"])


def track_kind_text(t):
    if t["title"].startswith("Googleyness"):
        return "Googleyness"
    if t["problems"]:
        return "%d problem%s" % (len(t["problems"]), "" if len(t["problems"]) == 1 else "s")
    return "practice"


def build_home():
    items_of = {"sprint": plan.SPRINT, "dsoop": plan.DSOOP}
    schrows = []
    for i, (k, n) in enumerate(plan.SCHEDULE, 1):
        t = items_of[k][n - 1]
        schrows.append('<li><a class="dayrow" href="%s" data-day="%s" data-n="%d"><span class="tick" aria-hidden="true"></span><span class="dn">Day %d</span>'
                       '<span class="dt"><b>%s</b><span>%s &middot; 30 min &middot; %s</span></span></a></li>' % (
                           tfile(k, n), TRACKS[k]["key"] % n, i, i, E(t["title"]), sched_date(i).strftime("%a %-d %b"), track_kind_text(t)))
    extra = ", ".join('<a href="%s">%s</a>' % (tfile(k, n), E(items_of[k][n - 1]["title"])) for k, n in plan.SCHEDULE_EXTRA)
    srows = []
    for t in plan.SPRINT:
        srows.append('<li><a class="dayrow lessonrow" href="%s" data-day="S%d"><span class="tick" aria-hidden="true"></span><span class="dn">S%d</span>'
                     '<span class="dt"><b>%s</b><span>30 min &middot; %s</span></span></a></li>' % (
                         tfile("sprint", t["n"]), t["n"], t["n"], E(t["title"]), track_kind_text(t)))
    arows = []
    for t in plan.DSOOP:
        arows.append('<li><a class="dayrow lessonrow" href="%s" data-day="A%d"><span class="tick" aria-hidden="true"></span><span class="dn">A%d</span>'
                     '<span class="dt"><b>%s</b><span>30 min &middot; %s</span></span></a></li>' % (
                         tfile("dsoop", t["n"]), t["n"], t["n"], E(t["title"]), track_kind_text(t)))
    crows = []
    for t in plan.TRACK:
        crows.append('<li><a class="dayrow lessonrow" href="%s" data-day="%d"><span class="tick" aria-hidden="true"></span><span class="dn">Day %d</span>'
                     '<span class="dt"><b>%s</b><span>30 min &middot; %s</span></span></a></li>' % (
                         tfile("course", t["n"]), t["n"], t["n"], E(t["title"]), track_kind_text(t)))
    lessons = []
    for name, about, rng in plan.WEEKS:
        items = "".join('<li><a class="dayrow lessonrow" href="%s" data-day="L%d"><span class="tick" aria-hidden="true"></span><span class="dn">L%d</span><span class="dt"><b>%s</b><span>%s</span></span></a></li>' % (
            lesson_file(n), n, n, E(plan.DAYS[n - 1]["title"]), lesson_budget(plan.DAYS[n - 1])) for n in rng)
        lessons.append('<h3>%s</h3><ol class="days">%s</ol>' % (E(name), items))
    iv = datetime.date(*plan.INTERVIEW)
    stretch = ", ".join('<a href="%s">Lesson %d (%s)</a>' % (lesson_file(x), x, E(plan.DAYS[x - 1]["title"])) for x in plan.STRETCH)
    t1, t2 = plan.INTERVIEW_TIMES
    body = '''
<section class="hero">
<p class="eyebrow">Python &middot; 30 minutes a day &middot; aimed at the Google L4 coding rounds</p>
<h1>Your plan to Round 1</h1>
<p class="countdown">%d days of 30 minutes, %s to %s &middot; <a href="#interview">Round 1 on %s</a></p>
<p class="lead">One short page a day: a few minutes of video, then one or two problems, a data-structure or OOP session, or a Googleyness task. Press the button; it always opens your next day.</p>
<div class="cta"><a class="btn big" id="continue" href="%s">Start Day 1: %s</a><span id="prog" class="muted">0 of %d days done</span></div>
<div class="pbar"><span id="pbar"></span></div>
</section>
<section class="how">
<div class="facts">
<div><b>Watch</b><span>The shortest good video on the topic, usually 3 to 15 minutes.</span></div>
<div><b>Do</b><span>The rest of the 30 minutes: solve aloud in a Google Doc, with a hint if stuck.</span></div>
<div><b>More time?</b><span>Each day links to its full lesson. Also: %s.</span></div>
<div><b>Three rules</b><span>No AI and no autocomplete. Solve in a Google Doc. Test by hand before you run.</span></div>
</div>
</section>
<section class="week"><h2>Your %d days</h2><ol class="days">%s</ol></section>
<section class="honest">
<h2>What 15 days of 30 minutes can and cannot do</h2>
<p>About 7.5 hours, aimed at Round 1. It covers the most-reported Round 1 types once (hash tables, grid BFS, BFS from many starts, design-a-class, intervals with a heap, binary search), how Python's data structures work inside, OOP for design-a-class rounds with the text editor a 2026 candidate got, two Googleyness sessions, a mock at your interview time and a tech check. It skips sliding window, stacks, trees, linked lists, Dijkstra, union-find, tries and DP, and it does not build speed. If any day gives you more time, add these full lessons in order: %s.</p>
</section>
<section class="iday" id="interview">
<h2>Interview day: %s</h2>
<ul>
<li><b>%s IST: coding</b>, 45 minutes, on Google Meet with a shared interview document.</li>
<li><b>%s IST: second interview</b>, 45 minutes, no document. Round 1 is one coding and one Googleyness and Leadership interview.</li>
<li>Join no more than 5 minutes early. Laptop, headphones, a quiet room, other Google accounts logged out.</li>
<li>Up to two extra Googlers may join to shadow. That is normal.</li>
<li>Round 2 (two more coding interviews) comes later. Predicted problems R2-1 to R2-6 are for the gap.</li>
</ul>
</section>
<section class="week" id="sprint">
<h2>Sessions used by the plan</h2>
<p class="muted">The same pages as above, by set. Ticks are shared with your plan.</p>
<h3>Round 1 sprint (10 sessions)</h3>
<ol class="days">%s</ol>
<h3 id="dsoop">Data structures and OOP (7 sessions)</h3>
<p class="muted">Reference pages: <a href="ds.html">Data structures</a> and <a href="oop.html">OOP</a>.</p>
<ol class="days">%s</ol>
</section>
<section class="week" id="course">
<h2>The 19-day course (30 minutes a day, for later)</h2>
<p class="muted">The longer 30-minute course, with more topics. Use it after Round 1 or to study again.</p>
<ol class="days">%s</ol>
</section>
<section class="week" id="lessons">
<h2>Full lessons (for days with more time)</h2>
<p class="muted">The complete 14-lesson course, about 2 hours each on a working day or 4 to 5 hours on a day off.</p>
%s
</section>
<section class="ref">
<h2>Reference</h2>
<ul class="cards">
<li><a href="interview.html"><b>The interview</b><span>How the rounds run, the 45-minute clock, how you are scored, a scripted mock, the readiness test.</span></a></li>
<li><a href="problems.html"><b>12 predicted problems</b><span>Google-style prompts with hints, tested Python and follow-ups.</span></a></li>
<li><a href="lab/"><b>Visual lab</b><span>23 animated lessons: watch arrays, hash tables, trees and graphs change step by step.</span></a></li>
<li><a href="googleyness.html"><b>Googleyness and Leadership</b><span>The 12 likely questions and the shape of a good answer.</span></a></li>
<li><a href="topics.html"><b>All topics and videos</b><span>55 topics with do and do not, and 192 video links. Includes what to learn after the interviews.</span></a></li>
<li><a href="ds.html"><b>Data structures and OOP</b><span>How each Python structure works inside and what it costs; classes for design-a-class rounds, with three tested examples.</span></a></li>
<li><a href="python.html"><b>Python cheat sheet</b><span>The small part of Python that coding rounds need.</span></a></li>
<li><a href="log.html"><b>Mistake log</b><span>Your misses and re-solve ticks, and moving progress to another device.</span></a></li>
</ul>
</section>''' % (len(plan.SCHEDULE), sched_date(1).strftime("%a %-d %b"), sched_date(len(plan.SCHEDULE)).strftime("%a %-d %b"), iv.strftime("%a %-d %b"),
       tfile(*plan.SCHEDULE[0]), E(items_of[plan.SCHEDULE[0][0]][plan.SCHEDULE[0][1] - 1]["title"]), len(plan.SCHEDULE), extra,
       len(plan.SCHEDULE), "".join(schrows), stretch, iv.strftime("%a %-d %b %Y"), t1, t2, "".join(srows), "".join(arows), "".join(crows), "".join(lessons))
    page("index.html", "Plan to Round 1", body, desc="Learn data structures and algorithms in Python in 30 minutes a day, aimed at the Google L4 coding rounds.")


def build_topics():
    out = ['<h1>All topics and videos</h1><p class="lead">The complete map: every topic with what it is, what to do and not do, its cost, practice problems and videos. '
           'The lessons use Phases 0 to 2. Phase 3 is for after the interviews.</p>']
    toc = []
    for i, ph in enumerate(DATA["phases"]):
        toc.append('<li><a href="#phase-%d">%s</a></li>' % (i, E(ph["name"].split(" (")[0])))
    out.append('<nav class="toc"><ol>%s</ol></nav>' % "".join(toc))
    for i, ph in enumerate(DATA["phases"]):
        out.append('<h2 id="phase-%d">%s</h2><p class="muted">%s</p>' % (i, E(ph["name"].split(" (")[0]), inline(ph["goal"])))
        for t in ph["topics"]:
            lab = ' <a class="btn2 sm" href="lab/#%s">Animated lesson</a>' % t["id"] if t["id"] in LAB_NAMES else ""
            dd = ""
            if t["do"] or t["dont"]:
                dd = '<div class="dd"><div class="do"><b>Do</b><ul>%s</ul></div><div class="dont"><b>Do not</b><ul>%s</ul></div></div>' % (
                    "".join("<li>%s</li>" % inline(x) for x in t["do"]), "".join("<li>%s</li>" % inline(x) for x in t["dont"]))
            out.append('<details class="topic" id="%s"><summary>%s</summary><p class="what">%s</p>%s%s%s<ul class="vids">%s</ul>%s</details>' % (
                t["id"], E(t["title"]), inline(t["what"]), dd,
                '<p class="cost"><b>Cost:</b> %s</p>' % inline(t["cost"]) if t["cost"] else "",
                '<p class="cost"><b>Practise:</b> %s</p>' % " &middot; ".join(inline(x) for x in t["practice"]) if t["practice"] else "",
                "".join(video_li(v, k == 0) for k, v in enumerate(t["videos"])), lab))
    res = DATA.get("resources") or []
    if res:
        out.append('<h2 id="resources">Problem lists, references and books</h2><ul class="vids">%s</ul>' % "".join(
            '<li><a href="%s" target="_blank" rel="noopener">%s</a><span class="why">%s</span></li>' % (E(r["url"]), E(r["name"]), E(r.get("why", ""))) for r in res))
    sites = DATA.get("sites") or []
    if sites:
        out.append('<h2 id="visual">Other visual tools</h2><ul class="vids">%s</ul>' % "".join(
            '<li><a href="%s" target="_blank" rel="noopener">%s</a><span class="why">%s</span></li>' % (E(r["url"]), E(r["name"]), E(r.get("why", ""))) for r in sites))
    page("topics.html", "All topics and videos", "".join(out), desc="55 DSA topics with do and do not, cost, practice problems and 192 video links.")


def build_log():
    body = '''<h1>Mistake log</h1>
<p class="lead">Write one line for every problem you could not solve cleanly, on the same day. Re-solve it from a blank page after 1 day, 3 days and 7 days, and tick each time. You learn from this list, not from the problems you got right.</p>
<form id="logform" class="logform">
<label>Problem<input name="problem" required placeholder="Two Sum"></label>
<label>Pattern<input name="pattern" placeholder="Hash table"></label>
<label>What went wrong<select name="kind"><option>Did not know the pattern</option><option>Knew it, could not code it</option><option>Bug (index, off by one)</option><option>Wrong or missing cost</option><option>Did not test</option><option>Ran out of time</option><option>Went silent</option></select></label>
<label class="wide">The rule I learned, in one sentence<input name="rule" required placeholder="&quot;Have I seen what I need?&quot; means use a dict"></label>
<button class="btn" type="submit">Add to the log</button>
</form>
<div class="tw"><table id="logtable"><thead><tr><th>Date</th><th>Problem</th><th>Pattern</th><th>What went wrong</th><th>Rule</th><th>+1 day</th><th>+3 days</th><th>+7 days</th><th></th></tr></thead><tbody></tbody></table></div>
<p id="logempty" class="muted">Nothing logged yet.</p>
<h2>Use another device</h2>
<p>Your ticks and this log are saved in this browser only. To continue on your phone or another computer, copy the code here and paste it there.</p>
<div class="xfer"><button class="btn2" type="button" id="exportbtn">Copy my progress code</button><textarea id="xferbox" rows="3" aria-label="Progress code" placeholder="Paste a progress code here"></textarea><button class="btn2" type="button" id="importbtn">Load this code</button><span id="xfermsg" class="muted" role="status"></span></div>'''
    page("log.html", "Mistake log", body, desc="A mistake log with spaced re-solve ticks, saved in your browser.")


def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, "assets"))
    open(os.path.join(OUT, ".nojekyll"), "w").write("")
    subprocess.run(["node", "build.js"], cwd=os.path.join(ROOT, "lab-src"), check=True)
    os.makedirs(os.path.join(OUT, "lab"))
    for f in ("index.html", "videos.js"):
        shutil.copy(os.path.join(ROOT, "lab", f), os.path.join(OUT, "lab", f))
    for f in ("site.css", "site.js"):
        shutil.copy(os.path.join(ROOT, "assets", f), os.path.join(OUT, "assets", f))
    pp_titles = build_problems()
    for d in plan.DAYS:
        build_lesson(d, pp_titles)
    for t in plan.TRACK:
        build_track("course", t, pp_titles)
    for t in plan.SPRINT:
        build_track("sprint", t, pp_titles)
    for t in plan.DSOOP:
        build_track("dsoop", t, pp_titles)
    DSOOP_SUB = [("ds.html", "Data structures"), ("oop.html", "OOP")]
    build_md_page("ds.html", "ds.md", "ds.html", DSOOP_SUB, desc="How each Python data structure works inside, its costs and memory, and when to choose it.")
    build_md_page("oop.html", "oop.md", "ds.html", DSOOP_SUB, desc="OOP in Python for design-a-class interview rounds, with tested worked examples.")
    build_home()
    build_topics()
    build_log()
    build_md_page("interview.html", "interview.md", "interview.html", INTERVIEW_SUB)
    build_md_page("scoring.html", "scoring.md", "interview.html", INTERVIEW_SUB)
    build_md_page("mock.html", "mock.md", "interview.html", INTERVIEW_SUB)
    build_md_page("mistakes.html", "mistakes.md", "interview.html", INTERVIEW_SUB)
    build_md_page("stages.html", "stages.md", "interview.html", INTERVIEW_SUB)
    build_md_page("readiness.html", "readiness.md", "interview.html", INTERVIEW_SUB)
    build_md_page("googleyness.html", "behavioural.md", "googleyness.html")
    build_md_page("python.html", "python.md", "python.html")
    print("built", len(os.listdir(OUT)), "files in docs/")


if __name__ == "__main__":
    main()
