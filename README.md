# Studyflow

Studyflow is a student coursework planner. It helps students keep deadlines, effort estimates, and priorities in one place, then turns their open work into a manageable study plan.

## Problem and users

Students often track assignments across separate course pages, notes, and calendars. Deadlines become easy to miss, and a long to-do list can be hard to turn into a plan. Studyflow gives students one lightweight task list and prioritizes upcoming work into focused sessions.

## Product Hunt reference

The idea was informed by [Duegooder on Product Hunt](https://www.producthunt.com/products/duegooder). Its listing describes extracting assignment dates from syllabuses into a calendar and suggesting when to start.

Studyflow focuses on a different workflow. Students enter and estimate their own tasks, then allocate a weekly study time budget across deadlines and priorities. The planner explains each suggested session. Studyflow does not implement syllabus import or calendar synchronization.

## Features

- Welcome screen with a local student profile, sign out, and separate workspaces by email.
- Light and dark themes with a saved preference, a responsive dashboard, and original abstract study illustrations.
- Responsive coursework dashboard with upcoming deadlines and completion progress.
- Create and edit tasks with course, due date, priority, and estimated time; mark them complete or delete them.
- Search tasks and filter the list by status.
- Context API shares task state and CRUD actions across components. The app fetches and saves through REST endpoints and keeps a browser-local fallback.
- Study planner creates a time-bounded plan, prioritizing open work by deadline and urgency.
- OpenAI or local Ollama can generate study plans with a language model. Without a configured provider, the planner produces rule-based suggestions and labels them as such.

## Run locally

Requires Node.js 18.17 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. On Windows PowerShell, create the environment file with `Copy-Item .env.example .env.local`.

To enable OpenAI planning, set `OPENAI_API_KEY` in `.env.local`. Optionally set `OPENAI_MODEL` (defaults to `gpt-4o-mini`). The key is read only by the server route and must not use a `NEXT_PUBLIC_` prefix. Restart the app after editing the file.

For local AI, install [Ollama](https://ollama.com/download), start it, and run `ollama pull llama3.2`. Set `AI_PROVIDER=ollama` in `.env.local` and restart Studyflow. The default server address is `http://localhost:11434` and the default model is `llama3.2`. Set `OLLAMA_BASE_URL` and `OLLAMA_MODEL` to change them. Ollama must be reachable from the Next.js server.

With `AI_PROVIDER` empty, Studyflow uses OpenAI when a key is configured and otherwise uses built-in suggestions. The plan dialog shows which mode is selected. A configured provider can still fail if the model or service is unavailable.

## Structure

- `app/page.tsx` — dashboard and plan dialog.
- `components/TaskForm.tsx` and `components/TaskRow.tsx` — reusable task form and task actions.
- `context/TaskContext.tsx` — shared task state, loading/error states, and CRUD actions.
- `app/api/tasks/route.ts` — task list REST endpoint.
- `app/api/plan/route.ts` — AI study plan endpoint and no-key fallback.
- `lib/` — task types and example starter tasks.

The task API supplies example tasks and validates task collections. Each browser saves its own tasks in local storage, including across reloads. The welcome screen creates a local profile using a name and email. It does not verify identity or sync between devices. Clearing browser data removes those tasks. A shared deployment with accounts would need an identity service and persistent database.

## Deployment

Deploy as a Next.js app on Vercel or another Node-compatible host. Configure `OPENAI_API_KEY` and (optionally) `OPENAI_MODEL` as server environment variables in the host dashboard before enabling AI planning. Never commit `.env.local` or provider keys.
