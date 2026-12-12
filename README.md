# Event Ticket Booking System

An Event Ticket Booking System built as an Incubyte TDD kata. The project is being developed in small red-green-refactor increments with a separate backend and frontend.

## Assumptions

- A password must contain at least eight characters; the assessment specifies authentication but no password-length policy.
- Email addresses are trimmed and stored in lowercase. Lowercasing is required by the brief; trimming avoids distinct accounts that differ only by accidental surrounding whitespace.
- Login intentionally returns the same `401` response for an unknown email and an incorrect password, so it does not reveal whether an account exists.
- JWTs expire after one hour. The assessment requires JWT authentication but does not prescribe a lifetime.
- Public registration creates `USER` accounts only. Administrator provisioning will be handled separately; no public route can assign itself the `ADMIN` role.

## My AI Usage

I used OpenAI Codex to help design and implement this kata. It generated the initial project tooling, tests, implementation candidates, documentation, and Git commit messages. I reviewed the generated work, verified it with the real MongoDB integration suite, and retained the red-green history in Git. AI co-author trailers identify commits generated with Codex.

The complete, unedited export of every AI session used for the assessment will be retained in `prompts/` (with only credentials, personal information, or local paths redacted if required by the assessment).
