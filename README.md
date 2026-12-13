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

### Tools used

- OpenAI Codex
- ChatGPT

### How I used them

- I used OpenAI Codex as a pair-programming assistant while building the project. It helped me break the assessment into small TDD steps, draft tests before implementation, generate implementation candidates, review TypeScript errors, and run the backend and frontend quality checks.
- I used it to help structure the application around routes, controllers, services, and repositories; to create the React UI and component tests; and to prepare documentation such as the requirements checklist and local setup instructions.
- I used ChatGPT to discuss requirements, clarify trade-offs, and refine the user experience. The final decisions, code review, test execution, and acceptance of changes remained my responsibility.

### Reflection

AI made the iteration cycle faster, especially for repetitive test setup, TypeScript wiring, and documenting decisions. It was most useful as a collaborative starting point rather than an authority: generated code still needed review against the assessment, verification with the real MongoDB integration suite, and adjustment when the UI or tests exposed a problem. Keeping small red-green commits made it easier to understand what each generated change did and to retain control of the implementation.
