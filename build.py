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
       ("googleyness.html", "Googleyness"), ("topics.html", "All topics"), ("python.html", "Python"), ("log.html", "Mistake log")]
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


def budget(d):
    if d.get("hours"):
        return d["hours"]
    return ("about 4 to 5 hours" if d["kind"] == "long" else "about 2 hours") + " + 30 min extra"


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


# ---------- day pages
def build_day(d, pp_titles):
    n = d["n"]
    date = day_date(n)
    steps = []
    # 1 watch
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
    # 2 see it move
    if d["lab"]:
        links = "".join('<a class="btn2" href="lab/#%s">&#9654; %s</a>' % (i, E(LAB_NAMES[i])) for i in d["lab"])
        steps.append(("See it move", "Open each animated lesson, press Play, then change the input and run it again. Watch which Python line is lit.", '<div class="labs">%s</div>' % links))
    # 3 understand
    u = []
    for name, idea in ([] if d.get("rehearsal") else d["ideas"]):
        u.append("<h3>%s</h3><p>%s</p>" % (E(name), inline(idea)))
    rules = []
    for tid in d["topics"]:
        t = TOPICS[tid]
        if not (t["do"] or t["dont"]):
            continue
        rules.append('<div class="rule"><h4>%s</h4><p class="what">%s</p><div class="dd"><div class="do"><b>Do</b><ul>%s</ul></div><div class="dont"><b>Do not</b><ul>%s</ul></div></div>%s</div>' % (
            E(t["title"]), inline(t["what"]), "".join("<li>%s</li>" % inline(x) for x in t["do"]), "".join("<li>%s</li>" % inline(x) for x in t["dont"]),
            '<p class="cost"><b>Cost:</b> %s</p>' % inline(t["cost"]) if t["cost"] else ""))
    u.append("".join(rules))
    if d.get("rehearsal"):
        steps.append(("Why today", "", "<p>%s</p>" % inline(d["ideas"][0][1])))
    else:
        steps.append(("Understand", "Read this once, slowly.", "".join(u)))
    # 4 pattern code
    if d["templates"]:
        steps.append(("Type the pattern", "Type this code yourself in a plain editor (no paste, no autocomplete), run it, and change the inputs. These few functions are the patterns behind today's problems.",
                      "".join(template_html(t) for t in d["templates"])))
    # 5 solve
    s = []
    if d["problems"]:
        s.append('<ul class="probs">%s%s</ul>' % ("".join(problem_li(n, p) for p in d["problems"]), "".join(problem_li(n, p, True) for p in d["more"])))
    if d["predicted"]:
        s.append('<h3>Google-style problem%s</h3><p>Read only the prompt, then solve it aloud as a mock. The hints and the tested solution are folded away on the page.</p><ul class="probs">%s</ul>' % (
            "s" if len(d["predicted"]) > 1 else "",
            "".join('<li class="prob"><label><input type="checkbox" data-key="pp-%s"><span><a href="problems.html#%s">%s. %s</a></span></label></li>' % (x, x.lower(), x, E(pp_titles[x])) for x in d["predicted"])))
    if d["mock"]:
        pool = "".join('<li><a href="%s" target="_blank" rel="noopener">%d. %s</a></li>' % (lc(sl), num, E(t)) for num, t, sl in plan.MOCK_POOL)
        s.append('<h3>Timed mock %d</h3><p>Pick one problem below that you have never seen. 45-minute timer. Talk aloud and record yourself on your phone. Google Doc, no AI, no running the code until you have tested it by hand. '
                 'Then score yourself with <a href="scoring.html">the scoring page</a>.</p><details><summary>Mock problems (do not read ahead)</summary><ol class="pool">%s</ol></details>'
                 '<label class="done"><input type="checkbox" data-key="mock-%d"> Mock %d done</label>' % (d["mock"], pool, d["mock"], d["mock"]))
    if s:
        steps.append(("Solve", "In your Google Doc, aloud, with the six steps: clarify, example, brute force and cost, better idea and cost, code, test by hand. "
                      "45 minutes at most per problem. No AI and no autocomplete.", "".join(s)))
    # extra 30 minutes (add-on)
    add = plan.ADDON.get(n, [])
    if add:
        items = []
        for a in add:
            if isinstance(a, tuple):
                items.append('<ul class="probs">%s</ul>' % problem_li(n, a))
            else:
                items.append('<p class="addon">%s</p>' % inline(a))
        steps.append(("Extra 30 minutes", "On top of the plan above. Do it the same day, or first thing next morning if the evening ran out.", "".join(items) +
                      '<label class="done"><input type="checkbox" data-key="addon-%d"> Extra 30 minutes done</label>' % n))
    # close
    close = [] if d.get("rehearsal") else ['<li>Write every problem you could not solve cleanly in the <a href="log.html">mistake log</a>, with the rule you learned in one sentence.</li>',
             '<li>Re-solve from a blank page one problem you failed yesterday and one from three days ago.</li>',
             '<li>Explain one of today\'s solutions aloud in under 2 minutes, with its time and space cost.</li>']
    close += ["<li>%s</li>" % inline(x) for x in d["extra"]]
    if d.get("rehearsal"):
        steps.insert(len(steps) - (1 if add else 0), ("Today's plan", "", "<ul>%s</ul>" % "".join(close)))
    else:
        steps.append(("Close the day", "", "<ul>%s</ul>" % "".join(close)))
    body = ['<p class="crumb"><a href="index.html">Plan</a> / Day %d of %d</p>' % (n, len(plan.DAYS)),
            '<h1>Day %d: %s</h1>' % (n, E(d["title"])),
            '<p class="daymeta"><span>%s</span><span>%s</span><span>%s</span></p>' % (date.strftime("%a %-d %b"), "Day off: long session" if d["kind"] == "long" else "Working day: short session", budget(d)),
            '<p class="goal"><b>After today you can:</b> %s</p>' % inline(d["goal"])]
    for i, (name, how, inner) in enumerate(steps, 1):
        body.append('<section class="step"><h2><span class="num">%d</span>%s</h2>%s%s</section>' % (i, E(name), '<p class="how">%s</p>' % how if how else "", inner))
    prev = '<a href="%s">&larr; Day %d</a>' % (day_file(n - 1), n - 1) if n > 1 else "<span></span>"
    nxt = '<a href="%s">Day %d &rarr;</a>' % (day_file(n + 1), n + 1) if n < len(plan.DAYS) else '<a href="index.html#interview">Interview day &rarr;</a>'
    body.append('<div class="finish"><button type="button" class="btn" id="daydone" data-day="%d">Mark Day %d as done</button><div class="pn">%s%s</div></div>' % (n, n, prev, nxt))
    page(day_file(n), "Day %d: %s" % (n, d["title"]), '<article class="day" data-day="%d">%s</article>' % (n, "".join(body)), cur="index.html", desc=d["goal"])


def build_home():
    days = {d["n"]: d for d in plan.DAYS}
    weeks = []
    for name, about, rng in plan.WEEKS:
        items = []
        for n in rng:
            d = days[n]
            items.append('<li><a class="dayrow" href="%s" data-day="%d"><span class="tick" aria-hidden="true"></span><span class="dn">Day %d</span>'
                         '<span class="dt"><b>%s</b><span>%s &middot; %s%s%s</span></span></a></li>' % (
                             day_file(n), n, n, E(d["title"]), day_date(n).strftime("%a %-d %b"), budget(d),
                             (" &middot; %d problem%s" % (len(d["problems"]) + len(d["predicted"]), "" if len(d["problems"]) + len(d["predicted"]) == 1 else "s")) if (d["problems"] or d["predicted"]) else "",
                             " &middot; mock" if d["mock"] else ""))
        weeks.append('<section class="week"><h2>%s</h2><p class="muted">%s</p><ol class="days">%s</ol></section>' % (E(name), E(about), "".join(items)))
    total = sum(len(d["problems"]) + len(d["predicted"]) for d in plan.DAYS)
    first = plan.DAYS[0]
    body = '''
<section class="hero">
<p class="eyebrow">Python &middot; for a working engineer &middot; aimed at the Google L4 coding rounds</p>
<h1>Data structures and algorithms, from zero to interview-ready in 14 days</h1>
<p class="countdown">Starts %s &middot; 14 learning days, 5 rehearsal days &middot; <a href="#interview">Round 1 on %s</a></p>
<p class="lead">You have never studied DSA and you have a job. This is one page a day. Each page tells you what to watch, shows the idea moving, explains it in plain words, gives you the Python pattern, and names the problems to solve. You never have to decide what to open next.</p>
<div class="cta"><a class="btn big" id="continue" href="%s">Start Day 1: %s</a><span id="prog" class="muted">0 of %d days done</span></div>
<div class="pbar"><span id="pbar"></span></div>
</section>
<section class="how">
<h2>How each day works</h2>
<ol class="flow">
<li><b>Watch</b><span>One short video per topic.</span></li>
<li><b>See it move</b><span>The animated lesson in the visual lab.</span></li>
<li><b>Understand</b><span>The idea, what to do and what not to do.</span></li>
<li><b>Type the pattern</b><span>Tested Python you type yourself.</span></li>
<li><b>Solve</b><span>Named problems, with a hint if you are stuck.</span></li>
<li><b>Close the day</b><span>Log mistakes, re-solve old ones, tick the day.</span></li>
</ol>
<div class="facts">
<div><b>Working days</b><span>About 2 hours. Watch on the way to work or at lunch; solve in the evening.</span></div>
<div><b>Days off</b><span>About 4 to 5 hours, in two sittings.</span></div>
<div><b>Extra 30 minutes</b><span>Every day ends with one more problem or a Googleyness answer, on top of the plan.</span></div>
<div><b>Three rules</b><span>No AI and no autocomplete. Solve in a Google Doc. Test by hand before you run.</span></div>
</div>
</section>
%s
<section class="honest">
<h2>What 14 days does and does not do</h2>
<p>The path covers every core pattern once: %d problems, including Google-style ones with follow-ups, and 4 timed mocks, plus 9 extra problems in the daily 30 minutes. People who pass usually report months of practice, so two weeks makes you able, not fast. Day 14 is a readiness test with clear bars; Days 15 to 19 are mocks, a dress rehearsal and repairs aimed at whatever it shows.</p>
</section>
<section class="iday" id="interview">
<h2>Interview day: %s</h2>
<ul>
<li><b>3:15 PM IST: coding</b>, 45 minutes, on Google Meet with a shared interview document.</li>
<li><b>4:15 PM IST: second interview</b>, 45 minutes. Round 1 is one coding and one Googleyness and Leadership interview.</li>
<li>Join no more than 5 minutes early. Laptop, headphones, a quiet room, other Google accounts logged out.</li>
<li>Up to two extra Googlers may join to shadow. That is normal.</li>
<li>Round 2 (two more coding interviews) comes later. Predicted problems R2-1 to R2-6 are for the gap.</li>
</ul>
</section>
<section class="ref">
<h2>Reference (open when a day sends you there)</h2>
<ul class="cards">
<li><a href="interview.html"><b>The interview</b><span>How the rounds run, the 45-minute clock, how you are scored, a scripted mock, the readiness test.</span></a></li>
<li><a href="problems.html"><b>12 predicted problems</b><span>Google-style prompts with hints, tested Python and follow-ups.</span></a></li>
<li><a href="lab/"><b>Visual lab</b><span>23 animated lessons: watch arrays, hash tables, trees and graphs change step by step.</span></a></li>
<li><a href="googleyness.html"><b>Googleyness and Leadership</b><span>The 12 likely questions and the shape of a good answer.</span></a></li>
<li><a href="topics.html"><b>All topics and videos</b><span>55 topics with do and do not, and 192 video links. Includes what to learn after the interviews.</span></a></li>
<li><a href="python.html"><b>Python cheat sheet</b><span>The small part of Python that coding rounds need.</span></a></li>
<li><a href="log.html"><b>Mistake log</b><span>Your misses and re-solve ticks, and moving progress to another device.</span></a></li>
</ul>
</section>''' % (day_date(1).strftime("%a %-d %b"), datetime.date(*plan.INTERVIEW).strftime("%a %-d %b"),
       day_file(1), E(first["title"]), len(plan.DAYS), "".join(weeks), total, datetime.date(*plan.INTERVIEW).strftime("%a %-d %b %Y"))
    page("index.html", "14-day plan", body, desc="A 14-day, one-page-a-day path from zero to interview-ready in data structures and algorithms, in Python.")


def build_topics():
    out = ['<h1>All topics and videos</h1><p class="lead">The complete map: every topic with what it is, what to do and not do, its cost, practice problems and videos. '
           'The 14-day plan uses Phases 0 to 2. Phase 3 is for after the interviews.</p>']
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
        build_day(d, pp_titles)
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
