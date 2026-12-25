# JobPulse — Job Market Intelligence Platform

The React frontend for the existing Spring Boot backend. It does not contain a duplicate backend, credentials, or embedded listing data.

## Run locally (Windows)

Install Node.js 22 LTS or a newer supported release. Extract this ZIP into the project root so the path is `E:\Job_Pulse_AI\frontend\package.json`.

1. Start PostgreSQL and Redis from the project root as usual: `docker compose up -d`.
2. Start the Spring Boot backend in its own terminal: `cd backend` then `.\mvnw.cmd spring-boot:run`.
3. Open another terminal and run:

```powershell
cd E:\Job_Pulse_AI\frontend
npm ci
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` and `/actuator` to http://localhost:8080; no CORS changes are needed for local development. If the backend uses a different port, copy `.env.example` to `.env.local` and adjust BACKEND_URL.

## Features

- Market analytics: overview, role filtering, demand, cities, work mode, disclosed-salary summary.
- Explore jobs: search, city, work mode and experience filtering, pagination, detail view and original listing.
- Role comparison using the backend comparison endpoint.
- Register, sign in, sign out and protected career pages.
- Career profile, skills editor and personalized skill-gap report.
- Saved-job tracker with status, notes and deletion.
- Admin permission check only. Automated scraping and scheduling are out of scope.

## Project structure

```
src/
  components/ui/       # Local shadcn-style primitives (Radix + Tailwind + CVA)
  components/          # Layout and reusable state/visual components
  features/            # Feature-specific pages and logic
  lib/                 # Typed API client, Java DTO mappings, helpers
  App.tsx              # Routes and access guards
  main.tsx             # Query and auth providers
  index.css            # Theme and responsive layout
```

Uses React, TypeScript, Vite, Tailwind CSS, Radix, Lucide, TanStack Query/Table, Recharts, React Router, React Hook Form, Zod and Sonner. `components.json` supports adding shadcn components later. Existing local primitives follow shadcn's architecture rather than importing a closed design system.

## Verification

```powershell
npm test
npm run build
```

The API types are mapped from the supplied Java DTOs; request paths/parameters are based on the previously shared controller information. Live Spring Boot integration must be verified on your own machine, including authentication, protected APIs and query parameters. The historical data is not represented as current job availability. No sample data fallback is included.

JWT is held in memory and sessionStorage for local development; it is not a production-grade authentication design. The backend remains responsible for authorization. A deployed version should serve the frontend and API under the same HTTPS origin, route unknown frontend paths to index.html and handle authentication securely; Vite dev/preview proxy is not a production server.

Do not commit environment secrets or node_modules. Commit the frontend only once it runs against your backend.
