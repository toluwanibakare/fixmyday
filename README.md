# FixMyDay

**Dump your head. Get your day.**

A literal brain dump for Netlify Unwrapped Track 2 (Work Tools). You talk or type everything on your mind into a trash can. Crumpled paper balls fly in as you dump. The lid slams, the can spins, and a clean paper slip prints out: your top 3 priorities, a realistic timeline with checkboxes, tasks you can do together, people to talk to with ready draft messages, what to drop for today, and one kind line based on your actual day.

## Why it helps

Everyone wakes up with a scattered head. FixMyDay turns mental noise into a calm, realistic plan in under a minute, in any language you dump in. Checking tasks off and snoozing honestly teaches it your work mode: when you are sharp, what you avoid, how fast you finish. Plans adapt from there.

## Netlify primitives

- **Netlify AI Gateway**: the planning call runs in a Netlify Function (`netlify/functions/plan.mjs`) using the official OpenAI SDK with no keys managed by the app. Netlify injects `OPENAI_API_KEY` and `OPENAI_BASE_URL` at runtime. The gateway activates after the first production deploy, so the function has an honest local fallback planner that reports `source: "fallback"` until then. Live plans report `source: "netlify-ai-gateway"`.
- **Netlify Database**: dumps and plans persist in managed Postgres via `@netlify/database` (`netlify/functions/dumps.mjs`). Schema ships as a migration in `netlify/database/migrations/` and is applied by Netlify on deploy. The client also keeps a local copy so history works offline.

## Features

- Splash trash can mascot, tap to talk (Web Speech API) or type, paper balls fly in per word
- Receipt style slip with perforated edges, progress bar, DAY FIXED stamp
- Checkboxes, snooze ("Later"), progress tracking
- Evening dump: "Dump how today went" closes the loop
- History and work mode insights
- Mobile first PWA: installable, offline shell, reminders before time blocks
- Sample dump built in for a 30 second judge demo, no mic permission needed
- Chrome extension in `extension/`: side panel dump while browsing, notifications and alarms APIs for reminders

## Run and deploy

```bash
npm install
npm run build
npx netlify dev        # local, functions included
npx netlify deploy --prod --build   # after netlify login / link
```

Or import this repo in the Netlify dashboard. Build command `npm run build`, publish `dist`, Node 24, all set in `netlify.toml`. No environment variables needed. Enable AI on the site in the Netlify UI if prompted, then redeploy once so AI Gateway activates.

## Submission notes

- Theme: Work Tools
- Primitives: Netlify AI Gateway and Netlify Database
- Demo: open the site, tap "Try a sample dump", watch the slip print, check tasks off.
