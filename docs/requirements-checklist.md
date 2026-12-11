# Event Ticket Booking System - Requirements Checklist

This checklist is the implementation definition of done. It is a faithful, testable breakdown of the assessment brief. Items remain unchecked until they are demonstrably complete.

## Product objective

- [ ] Deliver a full-stack Event Ticket Booking System.
- [ ] Demonstrate API development, database management, frontend implementation, testing, modern development workflows, and responsible AI-tool use.

## Backend API

### Platform and persistence

- [ ] Build a robust RESTful backend API.
- [ ] Use one approved backend technology: Node.js/TypeScript with Express or NestJS, Python with Django or FastAPI, or Ruby with Rails.
- [ ] Connect the application to a persistent database; an in-memory database alone is insufficient.

### Authentication and authorization

- [ ] Allow users to register.
- [ ] Allow users to log in.
- [ ] Secure applicable API endpoints with token-based authentication (for example, JWT).
- [ ] Restrict admin-only operations to administrators.

### Event API

- [ ] `POST /api/events` creates an event and is admin-only.
- [ ] `GET /api/events` lists all upcoming events.
- [ ] `GET /api/events/search` searches events by name, venue, category, date range, or price range.
- [ ] `PUT /api/events/:id` updates an event and is admin-only.
- [ ] `DELETE /api/events/:id` deletes an event and is admin-only.
- [ ] Store a unique event ID for every event.
- [ ] Store a unique event code for every event.
- [ ] Store an event name, venue, category, date and time, ticket price, and seats available for every event.
- [ ] Support categories such as concert, conference, sports, and theatre.
- [ ] Reject event creation with a duplicate event code and return a clear error.
- [ ] Reject event updates that would duplicate another event's code and return a clear error.

### Booking API

- [ ] `POST /api/events/:id/book` books tickets for an event.
- [ ] Accept the ticket quantity in the booking request body (for example, `{ "tickets": 2 }`).
- [ ] Decrease seats available by the successfully booked quantity.
- [ ] `POST /api/events/:id/add-seats` adds seats to an event and is admin-only.
- [ ] Accept the seat quantity in the add-seats request body (for example, `{ "seats": 50 }`).
- [ ] `GET /api/bookings/me` returns the logged-in user's bookings.
- [ ] `POST /api/bookings/:id/cancel` cancels a booking only for the user who made it.

### Booking business rules

- [ ] Accept only whole-number ticket quantities of at least one.
- [ ] Reject a booking quantity greater than seats available.
- [ ] Return a clear error for every invalid ticket request.
- [ ] Leave seats available unchanged after an invalid ticket request.
- [ ] Reject booking an event whose date and time have passed.
- [ ] Persist every successful booking with its user, event, ticket count, total price, booking date and time, and status.
- [ ] Calculate total price from the ticket price at booking time multiplied by the ticket count.
- [ ] Mark a new successful booking as `confirmed`.
- [ ] Permit cancellation only by the booking's owner.
- [ ] Permit cancellation only before the event starts.
- [ ] Mark a cancelled booking as `cancelled`.
- [ ] Return a cancelled booking's tickets to the event's seats available.
- [ ] Reject cancellation of a booking that has already been cancelled.

## Frontend SPA

### Technology and design

- [ ] Build a modern single-page application that interacts with the backend API.
- [ ] Use HTML5, CSS3, Tailwind, and React.
- [ ] Make the application visually appealing, responsive, and pleasant to use.

### User features

- [ ] Provide registration and login forms.
- [ ] Show all upcoming events on a dashboard or homepage.
- [ ] Let users search and filter events.
- [ ] Provide a Book action for each event.
- [ ] Let a user choose the number of tickets to book.
- [ ] Disable booking when an event is sold out.
- [ ] Disable booking when an event has already started.
- [ ] Provide a My Bookings page for the logged-in user.
- [ ] List the logged-in user's bookings on My Bookings.
- [ ] Show a Cancel action only for bookings that can still be cancelled.

### Administrator features

- [ ] Provide UI/forms for administrators to add events.
- [ ] Provide UI/forms for administrators to update events.
- [ ] Provide UI/forms for administrators to delete events.
- [ ] Provide UI/forms for administrators to add seats.

## Engineering process and quality

- [ ] Follow test-driven development: write tests before the corresponding implementation.
- [ ] Preserve a clear Red-Green-Refactor pattern in Git history, especially for backend logic.
- [ ] Achieve high test coverage with meaningful test cases.
- [ ] Keep code clean, readable, and maintainable.
- [ ] Apply SOLID principles and other sound software-design practices.
- [ ] Use meaningful comments and clear naming conventions.
- [ ] Use Git for version control.
- [ ] Commit frequently with clear, descriptive messages that narrate the development journey.

## AI use and repository provenance

- [ ] Add an AI co-author trailer to every commit for which an AI tool was used.
- [ ] Include a detailed `My AI Usage` section in `README.md`.
- [ ] Document every AI tool used.
- [ ] Document how each AI tool was used.
- [ ] Reflect on how AI affected the workflow.
- [ ] Be ready to discuss AI usage in detail during the interview.
- [ ] Store the complete, unedited AI chat history for every assessment session in the root `prompts/` directory, in the tool's exported/saved format or as public share links.
- [ ] If a tool cannot export/store history, store a complete copy of each conversation in `prompts/` named for that tool.
- [ ] Redact only credentials, personal information, and local file paths from the stored history if needed.
- [ ] Start with a fresh repository for this kata.
- [ ] Ensure the repository's first commit is dated after receipt of this assessment.
- [ ] Do not reuse or adapt a previous Incubyte assessment repository.
- [ ] Do not submit code copied from other repositories or developers.

## Deliverables and submission

- [ ] Provide a public Git repository link or a Git bundle link.
- [ ] Include a comprehensive `README.md` with a clear project explanation.
- [ ] Include detailed local setup and run instructions for both backend and frontend in the README.
- [ ] Include screenshots of the final application in the README.
- [ ] Include the mandatory `My AI Usage` section in the README.
- [ ] Provide a test report showing test-suite results.
- [ ] Optionally provide a link to a deployed live application (for brownie points).
- [ ] If submitting a bundle, commit all work before creating it.
- [ ] If submitting a bundle, create it from the project root with `git bundle create <your-full-name>.bundle --all`.
- [ ] If submitting a bundle, verify it with `git bundle verify <your-full-name>.bundle` before upload.

## Assessment-driven implementation decisions to track

- [ ] Record any future user-provided decision that conflicts with this assessment in the README's `Assumptions` section; follow the assessment requirement in that case.
