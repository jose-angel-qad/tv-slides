# Gemini review prompt

Template the Reviewer fills and sends to Gemini through the Antigravity CLI (`agy`). Gemini is a second, independent opinion from another model family. It is advisory: the Reviewer verifies each finding against the screenshot and only blocks on what it confirms.

Gemini receives only the text below and the screenshots. Never the plan, the code or the slide's `.vue` header.

## Setup (checked in December 2026)

- Settings live in `docs/agent/pipeline-config.json` (`agyPath`, `geminiModel`, `geminiMinQuotaPercent`); read them there and change them only there.
- Binary: `agyPath` (not on the agents' PATH, call it by full path). Sign-in is done once by the user with `agy login`.
- Model: `geminiModel`. Never above `high` (`xhigh` is slower and spends more quota), never below `medium`. Models available: `agy models`.
- Images: `agy` has no attach flag. Put the screenshots in the working directory and tell it to open them with its file viewing tool.
- Safe run: `--mode plan` (no edits). Do not use `--dangerously-skip-permissions`. The prompt must say "answer directly, do not create plans or files, do not run commands"; otherwise plan mode writes a plan file instead of answering, or a shell command gets denied and nothing is returned.
- Quota: the free account has a weekly limit (`agy usage`). One call costs about 3 to 5 percent. Run `node scripts/gemini-quota.mjs` first: exit 0 means `geminiMinQuotaPercent` or more is left; on 1 (under that), 2 (`agy` unavailable) or 3 (unreadable), skip Gemini and say so in the report.
- Privacy: the screenshots leave the company to the Google account signed in on this machine. They contain sample content only. Never send real customer data or unreleased material that is not a slide screenshot.

## Who does what

- The coordinator gives the Reviewer the neutral slide context and the user's closed decisions for the slide, never the plan. Before a review loop it runs the quota check above and tells the user when the quota is low or unreadable.
- The Reviewer runs the call after its own analysis, so Gemini does not anchor it, and checks every Gemini finding against the screenshot: accepted or rejected, each with a written reason. Only a confirmed finding can be blocking, and Gemini's own verdict never decides the Reviewer's.
- If Gemini returns `QUESTION: AT RISK` or `WRONG`, the Reviewer puts it first in the "Gemini opinion" section and says so in its reply, and the coordinator relays it to the user before more rounds.
- If Gemini is unavailable, the review goes on and the report says why. Gemini never blocks a review.

## How often

At most two calls per slide: round 1, and the last round (the one that returns PASS, or round 3) when the slide changed since round 1. One call per round, with all the images of that round together (up to four: the main story and one problem story, Dark and Light). Never one call per image.

## Run

From a scratch folder `docs/agent/review/<slide>/round-<n>/gemini/` (gitignored) that holds the screenshots and the filled prompt as `prompt.txt`:

```bash
"<agyPath>" --mode plan --model "<geminiModel>" --print-timeout 240s -p "$(cat prompt.txt)"
```

Replace `<agyPath>` and `<geminiModel>` with the values from `docs/agent/pipeline-config.json` (expand `$HOME` in the path). A call takes about 40 to 80 seconds. Save the output next to the prompt as `gemini-report.md`. If the call fails, times out, the quota is low or `agy` is missing, continue the review and write "Gemini unavailable: <reason>" in the report.

## Template

Replace the `{{...}}` fields. `{{DECISIONS}}` is optional, only for sections 4 and 5; leave the blind test and the squint test without it.

```text
You are an independent design reviewer for a TV slide. You have not seen the design brief or any code. Judge only what you can see.

PROJECT CONTEXT
- Redzone is manufacturing software. This slide is one of a rotating set of full-screen slides shown on TVs on a plant floor. Viewers are operators and supervisors who glance at the screen for about 5 seconds, often from several meters away, and then act.
- Canvas is 1920 x 1080. There is a Light and a Dark version. The image files in this folder are the same slide: {{IMAGE_LIST}}. They may show different sample data (a normal case and a problem case).
- Status is always shown with color AND an icon or text, never color alone. All content is sample data.
- Do not suggest new brand colors, new fonts or new data sources. You may suggest layout, hierarchy, wording, density and encoding changes.

THIS SLIDE
- What it shows: {{SLIDE_CONTEXT}}
- Key question: "{{KEY_QUESTION}}"
- Must show: {{MUST_SHOW}}

DECISIONS ALREADY MADE BY THE OWNER (do not re-open them in sections 4 and 5; you may say if one hurts the key question) {{DECISIONS}}

HOW TO WORK
- Open the image files with your file viewing tool only. Do not run shell commands, do not create plans or files. Answer directly in this message.
- Do not invent data. If something cannot be read or verified from the images, say so.

OUTPUT, exactly this structure
1. BLIND TEST: Answer the key question in one sentence using only the images. Could a viewer answer it in 5 seconds? Is this the right question for this data and this viewer?
2. SQUINT TEST: What do you see first, second, third? Does the first thing answer the question?
3. INFORMATION CHECK: inconsistencies in numbers, units or labels; repeated text; anything shown that maps to no must-show item; anything unrealistic in the sample content; what you could not verify.
4. DESIGN OPINION: hierarchy, density, legibility at TV distance, and whether there is a more effective way to show this data (be concrete).
5. Findings list, one per line: "- <finding> | where: <place in the image> | fix: <concrete fix>".
6. Last two lines, exactly:
QUESTION: OK | AT RISK | WRONG - <one sentence reason>
GEMINI_VERDICT: PASS | RETURN | STOP
```

Fields:

- `{{IMAGE_LIST}}`: for example `dark-positive.jpg (Dark, normal case), light-negative.jpg (Light, problem case)`.
- `{{SLIDE_CONTEXT}}`: three to five neutral lines from the coordinator about what the data means (what an asset, an hour or a station is, what a target is, what the states mean). Taken from `docs/agent/kb-definitions.md` and the "How it works today" note of `docs/agent/slide-design-guide.md`. No design intent, no plan.
- `{{KEY_QUESTION}}` and `{{MUST_SHOW}}`: from `docs/agent/slide-design-guide.md`, as the coordinator passes them to the Reviewer.
- `{{DECISIONS}}`: decisions the user already made about this slide and does not want reopened (from `docs/agent/questions.md` or the user's messages), one short line each. Leave it out if there are none.

## Known noise

From the first test (Cycles): Gemini flags the shell (the navigation buttons, the version number, the repeated Redzone logo) as clutter. They belong to the TV shell, not to the slide: reject them. It also reads the sample data literally, so check any claim about "unrealistic" content against the mock before accepting it.
