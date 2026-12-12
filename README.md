# Event Ticket Booking System

An Event Ticket Booking System built as an Incubyte TDD kata. The project is being developed in small red-green-refactor increments with a separate backend and frontend.

## Running locally

1. Copy `backend/.env.example` to `backend/.env` and set a long random `JWT_SECRET` plus the six `SEED_ADMIN_*` and `SEED_USER_*` values. The backend loads this file automatically in development; it remains ignored by Git.
2. Start MongoDB and its replica-set initializer from the repository root: `docker compose up -d`.
3. In `backend`, run `npm install`, `npm run seed`, then `npm run dev`.
4. In a second terminal in `frontend`, run `npm install` then `npm run dev`.

The frontend's `/api` proxy targets `http://localhost:3000`, matching the backend's default `PORT=3000`.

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

I used OpenAI Codex to help design and implement this kata. It generated the initial project tooling, tests, implementation candidates, documentation, and Git commit messages. I reviewed the generated work, verified it with the real MongoDB integration suite, and retained the red-green history in Git. AI co-author trailers identify commits generated with Codex.

The complete, unedited export of every AI session used for the assessment will be retained in `prompts/` (with only credentials, personal information, or local paths redacted if required by the assessment).
