# Event Ticket Booking System - Requirements Checklist

This checklist is the implementation definition of done. It is a faithful, testable breakdown of the assessment brief. Items remain unchecked until they are demonstrably complete.

## Product objective

- [x] Deliver a full-stack Event Ticket Booking System.
- [x] Demonstrate API development, database management, frontend implementation, testing, modern development workflows, and responsible AI-tool use.

## Backend API

### Platform and persistence

- [x] Build a robust RESTful backend API.
- [x] Use one approved backend technology: Node.js/TypeScript with Express or NestJS, Python with Django or FastAPI, or Ruby with Rails.
- [x] Connect the application to a persistent database; an in-memory database alone is insufficient.

### Authentication and authorization

- [x] Allow users to register.
- [x] Allow users to log in.
- [x] Secure applicable API endpoints with token-based authentication (for example, JWT).
- [x] Restrict admin-only operations to administrators.

### Event API

- [x] `POST /api/events` creates an event and is admin-only.
- [x] `GET /api/events` lists all upcoming events.
- [x] `GET /api/events/search` searches events by name, venue, category, date range, or price range.
- [x] `PUT /api/events/:id` updates an event and is admin-only.
- [x] `DELETE /api/events/:id` deletes an event and is admin-only.
- [x] Store a unique event ID for every event.
- [x] Store a unique event code for every event.
- [x] Store an event name, venue, category, date and time, ticket price, and seats available for every event.
- [x] Support categories such as concert, conference, sports, and theatre.
- [x] Reject event creation with a duplicate event code and return a clear error.
- [x] Reject event updates that would duplicate another event's code and return a clear error.

### Booking API

- [x] `POST /api/events/:id/book` books tickets for an event.
- [x] Accept the ticket quantity in the booking request body (for example, `{ "tickets": 2 }`).
- [x] Decrease seats available by the successfully booked quantity.
- [x] `POST /api/events/:id/add-seats` adds seats to an event and is admin-only.
- [x] Accept the seat quantity in the add-seats request body (for example, `{ "seats": 50 }`).
- [x] `GET /api/bookings/me` returns the logged-in user's bookings.
- [x] `POST /api/bookings/:id/cancel` cancels a booking only for the user who made it.

### Booking business rules

- [x] Accept only whole-number ticket quantities of at least one.
- [x] Reject a booking quantity greater than seats available.
- [x] Return a clear error for every invalid ticket request.
- [x] Leave seats available unchanged after an invalid ticket request.
- [x] Reject booking an event whose date and time have passed.
- [x] Persist every successful booking with its user, event, ticket count, total price, booking date and time, and status.
- [x] Calculate total price from the ticket price at booking time multiplied by the ticket count.
- [x] Mark a new successful booking as `confirmed`.
- [x] Permit cancellation only by the booking's owner.
- [x] Permit cancellation only before the event starts.
- [x] Mark a cancelled booking as `cancelled`.
- [x] Return a cancelled booking's tickets to the event's seats available.
- [x] Reject cancellation of a booking that has already been cancelled.

## Frontend SPA

### Technology and design

- [x] Build a modern single-page application that interacts with the backend API.
- [x] Use HTML5, CSS3, Tailwind, and React.
- [x] Make the application visually appealing, responsive, and pleasant to use.

### User features

- [x] Provide registration and login forms.
- [x] Show all upcoming events on a dashboard or homepage.
- [x] Let users search and filter events.
- [x] Provide a Book action for each event.
- [x] Let a user choose the number of tickets to book.
- [x] Disable booking when an event is sold out.
- [x] Disable booking when an event has already started.
- [x] Provide a My Bookings page for the logged-in user.
- [x] List the logged-in user's bookings on My Bookings.
- [x] Show a Cancel action only for bookings that can still be cancelled.

### Administrator features

- [x] Provide UI/forms for administrators to add events.
- [x] Provide UI/forms for administrators to update events.
- [x] Provide UI/forms for administrators to delete events.
- [x] Provide UI/forms for administrators to add seats.

## Engineering process and quality

- [ ] Follow test-driven development: write tests before the corresponding implementation.
- [ ] Preserve a clear Red-Green-Refactor pattern in Git history, especially for backend logic.
- [ ] Achieve high test coverage with meaningful test cases.
- [ ] Keep code clean, readable, and maintainable.
- [ ] Apply SOLID principles and other sound software-design practices.
- [ ] Use meaningful comments and clear naming conventions.
- [x] Use Git for version control.
- [ ] Commit frequently with clear, descriptive messages that narrate the development journey.

## AI use and repository provenance

- [x] Add an AI co-author trailer to every commit for which an AI tool was used.
- [x] Include a detailed `My AI Usage` section in `README.md`.
- [x] Document every AI tool used.
- [x] Document how each AI tool was used.
- [x] Reflect on how AI affected the workflow.
- [ ] Be ready to discuss AI usage in detail during the interview.
- [ ] Store the complete, unedited AI chat history for every assessment session in the root `prompts/` directory, in the tool's exported/saved format or as public share links.
- [ ] If a tool cannot export/store history, store a complete copy of each conversation in `prompts/` named for that tool.
- [ ] Redact only credentials, personal information, and local file paths from the stored history if needed.
- [x] Start with a fresh repository for this kata.
- [x] Ensure the repository's first commit is dated after receipt of this assessment.
- [ ] Do not reuse or adapt a previous Incubyte assessment repository.
- [ ] Do not submit code copied from other repositories or developers.

## Deliverables and submission

- [ ] Provide a public Git repository link or a Git bundle link.
- [x] Include a comprehensive `README.md` with a clear project explanation.
- [x] Include detailed local setup and run instructions for both backend and frontend in the README.
- [x] Include screenshots of the final application in the README.
- [x] Include the mandatory `My AI Usage` section in the README.
- [x] Provide a test report showing test-suite results.
- [ ] Optionally provide a link to a deployed live application (for brownie points).
- [ ] If submitting a bundle, commit all work before creating it.
- [ ] If submitting a bundle, create it from the project root with `git bundle create <your-full-name>.bundle --all`.
- [ ] If submitting a bundle, verify it with `git bundle verify <your-full-name>.bundle` before upload.

## Assessment-driven implementation decisions to track

- [x] Record any future user-provided decision that conflicts with this assessment in the README's `Assumptions` section; follow the assessment requirement in that case.
