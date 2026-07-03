# CampusVote NG

A modern civic-tech digital voting platform for Nigerian higher institutions. Built as a portfolio-grade React frontend demonstrating secure election flows, real-time results, admin dashboards, and mobile-first UX.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 19 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS 4 |
| Routing | React Router 7 |
| State | Zustand (auth) + TanStack Query (server state) |
| UI | shadcn/ui-style Radix primitives |
| Charts | Recharts |
| Animation | Framer Motion |
| Mock API | MSW (Mock Service Worker) |
| Forms | React Hook Form + Zod |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). MSW intercepts `/api/*` requests in development and production (Vercel demo).

Set `VITE_ENABLE_MOCKS=false` to disable mocks when connecting to a real backend.

```bash
npm run build    # Production build
npm run preview  # Preview production build
```

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Student | `student@unilag.edu.ng` | `demo1234` |
| Candidate | `candidate@unilag.edu.ng` | `demo1234` |
| Admin | `admin@campusvote.ng` | `admin1234` |

Use **Show demo accounts** on the login page to auto-fill credentials.

## Features

- **Authentication** — Login, register, matric verification, password recovery (mock)
- **Election Discovery** — Search, filter by institution/category, status tabs
- **Voting Flow** — Single-select candidates, confirmation dialog, duplicate-vote prevention
- **Live Results** — Bar/pie charts, animated counters, 5s polling refresh
- **Admin Dashboard** — Election CRUD, candidate approval, analytics
- **Responsive** — Mobile bottom nav for students, admin sidebar for desktop
- **Dark mode** — System-aware theme with toggle in all layouts; preference persisted in localStorage

## Architecture

```
src/
├── components/   # UI primitives, elections, voting, charts
├── pages/        # Route-level pages (public, student, admin)
├── layouts/      # Public, Student, Admin shells
├── services/     # Typed API client (fetch → MSW)
├── store/        # Zustand auth persistence
├── mocks/        # MSW handlers + in-memory fixture store
└── types/        # Shared TypeScript interfaces
```

React Query owns async server state; Zustand owns auth session. Pages never import fixtures directly — all data flows through `services/api.ts` and MSW handlers.

## Future Enhancements (Phase 2)

- Facial / QR voter verification
- Push notifications
- Offline voting
- Multi-school tenancy
- Supabase backend with RLS

## License

MIT — Portfolio project.
