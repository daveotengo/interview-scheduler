# Interview Scheduler

A recruiter-facing internal tool for scheduling interviews based on candidate and engineering team availability.

🔗 **[Live Demo](https://interview-scheduler-demo.vercel.app)** · **[Screen Recording](https://loom.com/your-link-here)**

---

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Run unit tests (CLI)
npm test

# Build for production
npm run build
```

> Tests also run **in-browser** via the "Run Tests" button in the top-right corner.

---

## Features

| Feature | Details |
|---|---|
| **Weekly calendar** | Mon–Fri, 9 AM–6 PM in 30-min slots |
| **Availability overlap** | Green slots = candidate + ≥1 engineer both free |
| **Engineer filter** | Sidebar filter narrows shown availability |
| **Duration picker** | 15, 30, or 60 min — overlap logic respects consecutive slot requirements |
| **Schedule confirmation** | Modal with full details; multi-engineer picker when >1 available |
| **Slot locking** | Booked slots are locked per-candidate for the session |
| **Scheduled tab** | Lists all confirmed interviews with engineer and time |
| **Live API data** | Candidates & engineers fetched from [DummyJSON](https://dummyjson.com); availability seeded deterministically from user IDs |
| **Toast notifications** | Confirmation toast with auto-dismiss after 6 s |

---

## Project Structure

```
src/
├── components/
│   ├── CalendarGrid.tsx     # Weekly calendar with slot rendering
│   ├── LoadingSkeleton.tsx  # Animated loading state
│   ├── ScheduleModal.tsx    # Interview confirmation modal
│   ├── ScheduledList.tsx    # List view of booked interviews
│   ├── Sidebar.tsx          # Controls: candidate, duration, filter
│   ├── StatsBar.tsx         # Overview metric cards
│   ├── TestPanel.tsx        # In-app test runner UI
│   ├── ToastStack.tsx       # Success toast notifications
│   └── Topbar.tsx           # App header
├── constants/
│   └── index.ts             # DAYS, DURATIONS, color palettes
├── hooks/
│   ├── useScheduler.ts      # All scheduling state + derived values
│   └── useSchedulerData.ts  # API fetch + loading/error state
├── services/
│   └── api.ts               # DummyJSON integration + availability seeding
├── test/
│   ├── availability.test.ts # Vitest unit tests (30 assertions)
│   ├── runTests.ts          # In-browser test runner (same logic)
│   └── setup.ts             # @testing-library/jest-dom setup
├── types/
│   └── index.ts             # All TypeScript interfaces & type aliases
├── utils/
│   └── availability.ts      # Pure logic: overlap, lock, format, keying
├── App.tsx
├── index.css
└── main.tsx
```

---

## Design Decisions

### 1. Availability logic is pure and fully tested
All scheduling logic lives in `src/utils/availability.ts` with zero React dependencies. This makes it trivially unit-testable with Vitest and reusable if a backend is added later.

**Key functions:**
- `computeOverlap(candidateSlots, engineerSlots, duration)` — returns start slots where both parties have enough consecutive free time
- `hasConsecutiveSlots(slotSet, day, hour, minute, duration)` — validates that a full duration block is available starting at a given slot
- `isSlotLockedForCandidate(interviews, candidateId, day, hour, minute)` — checks if a slot is covered by an existing booking (duration-aware)

### 2. State is managed in a single custom hook
`useScheduler` encapsulates all UI + domain state: selected candidate, filter, duration, scheduled interviews, pending slot, and toasts. This keeps `App.tsx` declarative and testable.

### 3. Real API data via DummyJSON
Candidate and engineer names/emails are fetched from `https://dummyjson.com/users`. Availability is seeded deterministically from each user's API ID, ensuring consistent data across reloads without a database.

### 4. Duration-aware overlap
The overlap algorithm checks `Math.ceil(duration / 30)` consecutive 30-min slots. A 60-min overlap at 14:00 only appears if **both** the candidate and engineer have 14:00 **and** 14:30 free.

### 5. Slot locking is duration-aware
A 60-min interview at 10:00 locks both 10:00 and 10:30 in the calendar, preventing double-booking.

### 6. Two test surfaces
- **`npm test`** — Vitest runs `availability.test.ts` with 30 assertions across 7 `describe` blocks
- **In-browser** — clicking "Run Tests" runs the same logic via `runTests.ts` and renders a pass/fail panel inline

---

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** — dev server and build
- **Tailwind CSS** — utility-first styling
- **Vitest** + **@testing-library/react** — unit testing
- **Lucide React** — icons
- **DummyJSON** — mock user API
- **clsx** — conditional class names

---

## Deployment

Deployed on Vercel. To deploy your own:

```bash
npm run build
# then push to GitHub and connect repo on vercel.com
```

Or use the Vercel CLI:

```bash
npx vercel --prod
```
