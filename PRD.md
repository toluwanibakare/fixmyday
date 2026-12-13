# FixMyDay PRD

## 1. Product summary
FixMyDay is a mobile-first work tool that turns a messy brain dump into a calm, realistic plan for the day. The user dumps everything on their mind by voice or text into a trash can character. The app processes the dump with AI and prints a paper slip with priorities, a timeline, tasks that can be done together, people to talk to with draft messages, and what to drop for today. The slip becomes a to-do list the user checks off through the day. An evening dump closes the loop and teaches the app the user's work mode.

Tagline: Dump your head. Get your day.

Built for Netlify Unwrapped Track 2, Work Tools theme. Deadline Tuesday 15 December 2026, 08:59 WAT. Uses Netlify AI Gateway for planning and Netlify Database for saving dumps, plans, and completions.

## 2. Problem
People start the day with a scattered head: classes, work, family, money, messages owed, errands, worries. Existing to-do apps demand structure before they help, so the mess stays in the head and causes stress and missed tasks. People need a zero-structure way to empty their head and get back a plan they can trust.

## 3. Target users
- Students juggling classes, assignments, and life
- Founders and freelancers with client, product, and personal tasks mixed together
- Office workers with meetings, follow-ups, and errands
- Anyone who feels overwhelmed in the morning, globally, in any language

## 4. Core experience

### 4.1 Splash and home
- Clean screen, trash can mascot in the center
- "Fix My Day" splash, then zoom out to the can waiting
- One line: "Dump your head. Get your day."
- Bottom menu bar: Dump, Today, History, Insights
- Trash can stays accessible at all times for a new dump

### 4.2 The dump
- Press and hold the trash can, or tap to start
- Lid flips open
- User talks or types with no structure required
- As they dump, crumpled paper balls fly into the can, words becoming trash in real time
- The can shakes and fills as the dump grows
- Voice uses speech-to-text, typed fallback always available, mic denial never blocks the flow
- Sample dump button so anyone can try it in 30 seconds

### 4.3 Processing
- User releases or taps done
- Lid slams shut
- Can spins, rattles, and shakes while AI processes
- A clean paper slip prints out, receipt style, with a tear-off feel

### 4.4 The slip (the plan)
- Top 3 priorities, big and clear
- Realistic timeline with time blocks that fit the actual day
- Do together: tasks that can be combined, for example calling someone while walking somewhere
- People to talk to: names pulled from the dump, with a ready draft message for each person
- Drop for today: what can wait, said honestly
- One kind encouragement line based on the actual day
- Every task has a checkbox

### 4.5 To-do execution
- User checks tasks done through the day, check, check, check
- Progress shown on the slip
- Checking a task stamps or animates satisfyingly
- Snooze or drop a task, the app records it for work-mode learning
- Reminders before time blocks where the platform allows

### 4.6 Evening dump
- "Dump how the day went" flow in the evening
- User reflects by voice or text
- App closes the loop, summarises the day, and learns

### 4.7 Work mode learning
- Tracks completion times, snoozes, dropped tasks, time-of-day patterns
- Shows simple insights, for example "You finish deep work best in the morning"
- Adapts future plans to the user, for example moving deep work earlier for someone who never finishes it at night
- MVP starts tracking from day one with basic insights, smarter suggestions after

## 5. Platforms
- Mobile first PWA, installable, offline dump capture, reminders
- Responsive web for PC
- Browser extension as stretch goal: dump from any tab via side panel, background alarms and notifications for task blocks. Chrome extensions support notifications and alarms, so this is feasible after the core app

## 6. Features

### MVP for submission
- Splash trash can home with menu bar
- Hold to talk or type dump with paper ball animation
- Spin processing animation and printed slip
- AI plan: top 3, timeline, do together, people to talk to with drafts, drop list, encouragement
- Checkbox to-do list with progress
- New dump anytime, history of past dumps and plans
- Evening dump flow
- Basic work-mode tracking and insights
- Sample dump for judges
- PWA installable, mobile first, desktop responsive
- Deployed on Netlify, live and verified

### After submission
- Smarter work-mode adaptation
- Browser extension with side panel and notifications
- Calendar sync
- Share slip as image
- Streaks and weekly review dump

## 7. Technology
- Frontend: React and Vite, animation with CSS and Framer Motion, SVG trash can mascot
- Speech: Web Speech API with typed fallback
- AI: Netlify AI Gateway for the planning call, structured JSON output for the slip
- Data: Netlify Database for dumps, plans, task completions, and work-mode signals
- Hosting: Netlify, team tmb101tech
- PWA: manifest, service worker, offline dump queue, notifications where allowed

## 8. Design direction
- The trash can is the mascot and the memory hook. Every other work tool is a boring dashboard, FixMyDay is a trash can that fixes your life
- Paper textures, crumpled paper balls, receipt slip with perforated edge
- Calm palette that fits paper and clarity, fresh and not generic AI looking
- Smooth, playful animations with purpose: lid flip, paper flight, shake, spin, print, stamp
- Mobile first layout, large touch targets, one-thumb use

## 9. Success criteria
- A first-time user can dump and get a slip in under one minute
- Judges can demo it in 30 seconds with the sample dump
- The plan feels realistic and personal, not generic productivity advice
- Users check off tasks and return for the evening dump
- Live URL works on mobile and desktop, no sign-in wall for the core demo

## 10. Timeline
- Sunday 13 Dec evening: build core experience and AI slip
- Monday 14 Dec: polish, PWA, history, insights, deploy and verify, screenshots
- Tuesday 15 Dec before 08:59 WAT: submit
- Friday 18 Dec: winners announced

## 11. Risks and mitigations
- Mic permission denied: typed dump and sample dump always work
- AI output messy: structured JSON schema, validate and repair before rendering the slip
- Animation performance on low-end phones: CSS transforms, limited particle count
- Netlify primitive setup time: research docs first, fall back to one primitive used properly if the other blocks, and report honestly
