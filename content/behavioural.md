# Googleyness and Leadership

One 45-minute interview, no code. Expect 4 to 6 questions, each followed by 2 or 3 probes ("why?", "what exactly did you do?"). The questions below are the types candidates reported between 2021 and 2026. They are not leaks.

## Rules for every answer

- 60 to 90 seconds first, then stop and let the interviewer probe. Under 2 minutes even when long.
- Shape: the situation in 2 sentences, then what YOU did (most of the time), then the result with one number, then one lesson.
- Say "we" for the team result and "I" for your part.
- Only true facts. Interviewers probe for invented stories, and details must stay the same at the third "why".
- End on a short sentence that lands, for example "That is why I now check the real state, not the exit code." Do not let the last sentence fade out.
- Never blame a person or a past employer.

## Build your story bank first

Write 6 to 8 true stories from your own work, each with a one-line headline. One story can answer several questions. Cover these:

1. A mistake or failure that was yours, and what you changed after.
2. A disagreement with a colleague or another team, and how it ended.
3. A time you led without being the manager.
4. A hard bug or problem, and how you found the root cause.
5. A time the requirements were unclear.
6. Feedback you received that was hard to hear.
7. Something you learned fast.
8. A time you helped a colleague or put the user first.

Keep your written answers in your own private notes. Say each one aloud on a 90-second timer.

## "Tell me about yourself" (about 45 seconds)

Who you are and how many years, in one sentence. Then two or three things you built, each with a number. Then why this role. Stop.

## Behavioural questions (8)

**G1. "Tell me about a mistake you made, or a time something did not go as planned."** (Reported in several guides and the new-grad compilation.)

- **Probes:** "How did you find out? Who noticed first?" "How long was it broken?" "What did you change so it cannot happen again?" "Was any customer affected, and who did you tell?"

- **Red flag to avoid:** making it someone else's fault ("another team wrote that part"). Name your own part.

**G2. "Tell me about a time you strongly disagreed with other engineers or a lead. / How did you persuade people without authority?"** (Reported in 2026 guides.)

- **Probes:** "What exactly were their objections?" "What did you change because of their feedback?" "Did anyone still disagree? What did you do?" "What would you have done if they had not been convinced?"

- **Red flag:** "they were resistant to change" as the whole explanation, or winning by asking a manager to force it.

**G3. "Tell me about a project that needed many teams. What made it hard?"** (Cross-team collaboration, reported in the compilation.)

- **Probes:** "Which team was hardest, and why?" "How did you keep everyone aligned?" "How did you know the work was really finished everywhere?" "What would you do differently?"

- **Red flag:** only talking about the code. The question is about people and coordination.

**G4. "Tell me about a time you had to make progress with unclear requirements."** (Ambiguity, reported in 2026 guides and the compilation.)

- **Probes:** "What assumptions turned out wrong?" "Who made the final decision?" "What did you choose not to build, and why?"

- **Red flag:** "the requirements were bad" with no action. Or technical depth with no decisions.

**G5. "Tell me about a process you improved, or a time you challenged how things were done."** (Reported in 2026 guides; probe "what if it had failed?" is reported.)

- **Probes:** "What if your change had failed?" "How did you measure before and after?" "Who did you need to convince?"

- **Red flag:** taking credit for team work. If others built parts, say "I designed and built X; my teammates did Y."

**G6. "Tell me about a time you had to learn something new quickly."** (Reported in guides and the compilation.)

- **Probes:** "How did you learn it: docs, code, people?" "What did you get wrong at first?" "How long did it take?"

- **Red flag:** listing technologies with no learning method or result.

**G7. "Tell me about a time you stepped up when nobody owned something."** (Leadership and "emergent leadership", reported in guides.)

- **Probes:** "How did you get others to follow it?" "What did teams push back on?" "How do you know it helped?"

- **Red flag:** "my manager asked me to" (that is not stepping up), or no adoption evidence.

**G8. "Tell me about working under heavy pressure, or when priorities changed suddenly."** (Reported in the compilation.)

- **Probes:** "What did you decide NOT to do during the incident?" "Who did you tell, and how?" "What changed afterwards?"

- **Red flag:** hero story ("I stayed up 36 hours alone"). Google likes calm process and team care.

## Hypothetical questions (4)

There is no story here. Say how you would think: find the facts, name who is affected, give options, say who decides.

**G9. "The release is today. You find a bug that could harm some users. You cannot fix everything in time. What do you do?"** (Reported in the compilation.)

- **A good answer sounds like:** "First I find out how bad it is: which users, how many, and what harm. Data loss or security is different from a cosmetic bug. Then I tell the release owner and my lead right away, with facts, not panic. Options I would bring: delay the release, ship with the risky part turned off by a feature flag, or ship a smaller fix for the harmful part. If users can be hurt, I would not ship it quietly. For example, when we found a vulnerable JWT library, we replaced it across every service even though it was extra work for many teams. I would also write a test so the bug cannot come back."

- **Probes:** "Your manager says ship anyway. Now what?" "How do you decide 'harm is small enough'?"

- **Red flag:** deciding alone in either direction, or hiding it.

**G10. "Two teams are building the same thing and neither wants to give up theirs. What do you do?"** (Reported in the compilation.)

- **A good answer sounds like:** "I would first meet each team and understand why they built their own: different needs, different deadlines, or just not knowing about each other. I would write down where the two really differ. Often most of it is the same. Then I would suggest one shared core with room for the real differences, and prove it with something working, not a slide. I did this once: teams refused a shared platform, and a working demo on their own use case changed their minds. If they still disagree, I would bring a short written comparison to the leads who own both teams and let them decide."

- **Probes:** "What if your team's version is the worse one?" (Answer: say so, and move to theirs.) "Who should decide?"

- **Red flag:** assuming your own team's version must win.

**G11. "A colleague takes credit for work the team did. What do you do?"** (Reported in the compilation and a 2021 thread.)

- **A good answer sounds like:** "I would not react in public. First I would check my facts; maybe it was a mistake in how it was said. Then I would talk to the colleague privately and kindly: 'In the demo it sounded like you built all of it. Can we mention the others next time?' Going forward I would make work visible for everyone, for example design docs with names and demos where each person shows their part. If it happened again, I would raise it with our manager, focused on fairness for the team, not on blame."

- **Probes:** "What if it was your work?" "What if the colleague is senior to you?"

- **Red flag:** revenge, public confrontation, or doing nothing because "it does not matter".

**G12. "Your whole team is overloaded and people are tired. What do you do?"** (Reported in the compilation.)

- **A good answer sounds like:** "First I would find where the time goes: planned work, support, incidents, repetitive manual tasks. Then two actions. One: talk to our manager with that data, and agree what to drop or delay. Two: remove repeated manual work. If I have a real example of removing repeated manual work, I give it here in one sentence. I would also check that on-call load is shared fairly. And I would watch for teammates who are struggling quietly."

- **Probes:** "Your manager says nothing can be dropped. Now what?" "How do you notice someone is burning out?"

- **Red flag:** "I would just work longer hours" (not sustainable, not team care).

## Also be ready for

"Why Google?", "Tell me about mentoring someone" (only if you really have), "Hard feedback you gave", "A goal you did not reach", "What would you do in your first 90 days?".
