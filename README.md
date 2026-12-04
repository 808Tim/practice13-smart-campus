# Smart Campus Room Availability Checker

A small React + TypeScript app that checks whether a campus room can be booked for a
requested start time and duration. All bookings are fictional (`src/data.ts`).

## Acceptance criteria

| AC | Criterion |
|---|---|
| AC1 | Start time is in the future. |
| AC2 | Duration is > 0 and ≤ 120 minutes. |
| AC3 | Overlapping bookings are unavailable (touching endpoints are allowed). |
| AC4 | A blocked room is unavailable. |
| AC5 | The result is clear; existing bookings remain unchanged. |
| AC6 | Invalid inputs show understandable feedback. |

## Setup

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev        # start the app at http://localhost:5173
```

## Tests and checks

```bash
npm test           # run all unit and integration tests (Vitest)
npm run typecheck  # TypeScript type check
npm run lint       # ESLint
npm run build      # production build into dist/
```

## Project structure

- `src/App.tsx`: user interface
- `src/availability.ts`: availability decision used by the UI (blocked room, overlap)
- `src/validation.ts`: form validation (AC1, AC2, AC6)
- `src/contract.ts`: shared types, limits and user-facing messages
- `src/checkAvailability.ts`: original rule function (kept for regression tests)
- `src/data.ts`: fictional rooms and bookings
- `tests/`: Vitest test suites

## Workflow

Work happens on feature branches (for example `fix/duration-feedback`) that are linked to an issue.
Changes reach `main` only through a reviewed pull request; nobody pushes to `main` directly.
