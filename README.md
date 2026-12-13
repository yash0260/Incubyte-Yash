# Event Ticket Booking System

An Event Ticket Booking System built as an Incubyte TDD kata. The project is being developed in small red-green-refactor increments with a separate backend and frontend.

## Architecture

```mermaid
flowchart LR
  UI[React + Vite] -->|JWT /api| API[Express controllers]
  API --> Services[Business services]
  Services --> Repositories[Repository interfaces]
  Repositories --> Mongo[(Mongo replica set)]
```

Key decisions: Mongo runs as a single-node replica set so booking and cancellation can use transactions; money is stored as integer paise; conditional Mongo updates prevent overselling; controllers, services, and repositories remain layered and independently testable.

## Running locally

1. Copy `backend/.env.example` to `backend/.env` and set a long random `JWT_SECRET` plus the six `SEED_ADMIN_*` and `SEED_USER_*` values. The backend loads this file automatically in development; it remains ignored by Git.
2. Start MongoDB and its replica-set initializer from the repository root: `docker compose up -d`.
3. In `backend`, run `npm install`, `npm run seed`, then `npm run dev`.
4. In a second terminal in `frontend`, run `npm install` then `npm run dev`.

The frontend's `/api` proxy targets `http://localhost:3000`, matching the backend's default `PORT=3000`.

## Environment

Backend: `NODE_ENV`, `PORT`, `MONGODB_URI`, `TEST_MONGODB_URI`, `JWT_SECRET`, `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_USER_NAME`, `SEED_USER_EMAIL`, and `SEED_USER_PASSWORD`. Frontend: `VITE_API_BASE_URL` (defaults to `/api`).

## API reference

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` |
| Events | `GET /api/events`, `GET /api/events/search`, admin `POST/PUT/DELETE /api/events` and `POST /:id/add-seats` |
| Bookings | `POST /api/events/:id/book`, `GET /api/bookings/me`, `POST /api/bookings/:id/cancel` |

## Testing

Run `npm test` in `backend` or `frontend`; backend coverage is `npm run test:coverage`, frontend coverage is `npm run test:coverage`, and browser checks are `npm run test:e2e`. Playwright starts the Vite frontend automatically; start Docker and the backend first for authenticated end-to-end journeys. The latest generated results are recorded in [docs/test-report.md](docs/test-report.md).

## Screenshots

Playwright captures live UI evidence in `docs/screenshots/`.

| Sign in | Create account |
| --- | --- |
| ![Seatwise sign-in desktop](docs/screenshots/login-desktop.png) | ![Seatwise registration desktop](docs/screenshots/register-desktop.png) |

| Sign in at 360px | Create account at 360px |
| --- | --- |
| ![Seatwise sign-in mobile](docs/screenshots/login-mobile.png) | ![Seatwise registration mobile](docs/screenshots/register-mobile.png) |

## Deployment notes

Render or Railway suits the API, MongoDB Atlas supports the required transactions, and Vercel suits the frontend. Deployments need a frontend rewrite or CORS restricted to the frontend origin because local development uses Vite’s proxy.

## Assumptions

- A password must contain at least eight characters; the assessment specifies authentication but no password-length policy.
- Email addresses are trimmed and stored in lowercase. Lowercasing is required by the brief; trimming avoids distinct accounts that differ only by accidental surrounding whitespace.
- Login intentionally returns the same `401` response for an unknown email and an incorrect password, so it does not reveal whether an account exists.
- JWTs expire after one hour. The assessment requires JWT authentication but does not prescribe a lifetime.
- Public registration creates `USER` accounts only. Administrator provisioning will be handled separately; no public route can assign itself the `ADMIN` role.
- Event codes are trimmed but otherwise case-sensitive. MongoDB's unique index enforces the exact stored code.
- `ticketPricePaise` and `seatsAvailable` accept only non-negative integers. A zero-price event and a sold-out event are both valid records.
- Event creation and replacement updates accept a valid ISO 8601 timestamp, including a past timestamp; the assessment prohibits booking past events, not creating historical records.
- `PUT /api/events/:id` is a full replacement and therefore requires every event field. Successful deletion returns `204 No Content`.
- Event browsing and search require a valid JWT, following the assessment's classification of event endpoints as protected; they do not require the `ADMIN` role.
- Search matches escaped user input as a case-insensitive substring. Search date and price boundaries are inclusive, and search can return historical events; only `GET /api/events` is restricted to upcoming events.
- A request for more tickets than remain returns `400 INSUFFICIENT_SEATS`; requests that are syntactically invalid also return 400. Concurrent reservations use a MongoDB transaction and a conditional seat decrement, so they cannot oversell.
- Events with confirmed bookings cannot be deleted. The API returns `409 EVENT_HAS_CONFIRMED_BOOKINGS` and retains the event, preserving the booking history.
- Booking history includes both confirmed and cancelled bookings, newest first, together with current event details.
- Cancellation returns `409 BOOKING_ALREADY_CANCELLED` for an already cancelled booking. The status transition and seat restoration share one MongoDB transaction, so concurrent cancellation attempts restore seats exactly once.
- `npm run seed` requires all six `SEED_ADMIN_*` and `SEED_USER_*` values in the environment. It is deliberately rerunnable: it upserts two users and twelve events by email and event code.
- `GET /api/events` intentionally returns upcoming events only. The administrator list uses the existing authenticated search endpoint without filters, which may include historical events, so the backend contract remains unchanged.

## My AI Usage

### Tools Used

- **OpenAI Codex (VS Code extension):** Used to assist with code implementation, writing tests, Docker configuration, seed scripts, README documentation, and screenshots.

### How I Used AI

**Planning and Architecture**

I analysed the assignment requirements and divided the development process into multiple phases. I chose the MERN stack with TypeScript, configured MongoDB as a replica set to support transactions, decided to store prices as integer paise to avoid floating-point precision issues, and adopted a layered architecture (routes → controllers → services → repositories).

I prepared structured prompts for each development phase and provided them to Codex individually to maintain control over the implementation process.

**Implementation with Codex**

For each phase, I instructed Codex to follow the Test-Driven Development (TDD) approach:

- Write a failing test and commit it with the `test:` prefix.
- Implement the minimum code required to pass the test.
- Commit the implementation with the `feat:` prefix.
- Provide a summary of the implementation before proceeding to the next phase.

Every AI-assisted commit includes a `Co-authored-by` trailer to maintain transparency.

**My Review and Verification**

After each phase, I:

- Re-ran the tests from a clean environment using `docker compose down -v`, restarting the containers, and executing `npm test`.
- Checked the Git commit history to ensure that `test:` commits preceded `feat:` commits.
- Verified that no `.env` file containing sensitive credentials was tracked.
- Reviewed the implementation against the assignment requirements.

### Problems I Identified and Resolved

- **MongoDB replica set configuration:** The MongoDB initialization hook could not properly initialize the replica set, and the node advertised a Docker-only hostname. I instructed Codex to resolve this using a separate initialization service and a localhost-advertised hostname.
- **Environment configuration:** The backend failed to start because the `.env` file was missing, resulting in an "Unable to register" error in the UI. I identified the configuration issue and instructed Codex to implement proper environment variable loading.
- **Empty dashboard:** I identified that the event endpoints required authentication and that seeded event dates needed to be relative to the current date. I instructed Codex to implement protected-route redirection and dynamic seed dates.

### Reflection

Using AI significantly accelerated the development process, particularly in writing boilerplate code, generating test cases, configuring Docker, preparing documentation, and improving the user interface.

However, AI assistance still required human judgement, especially when evaluating architectural decisions, atomic booking operations, transaction rollback, price snapshots, and event deletion behaviour when existing bookings were present.

One important learning was that AI-generated code cannot be assumed to work correctly without verification. The MongoDB replica set configuration and environment variable issues demonstrated the importance of testing the application in a clean environment rather than relying solely on implementation summaries.

The TDD approach helped maintain a structured development process. Keeping failing tests and successful implementations in separate commits made the development history easier to understand, review, and debug.

Going forward, I would review each phase's code changes more thoroughly, write more focused prompts, and introduce additional production-level improvements such as pagination and API rate limiting.

Overall, I used AI as a development assistant while maintaining responsibility for understanding the requirements, reviewing the implementation, validating functionality, and evaluating technical decisions.
