# Seatwise design schema

## Purpose

Create a confident, calm event-discovery experience that makes three questions instantly answerable:

1. What can I do next?
2. Can I still get tickets?
3. What happens after I book?

This is an original Seatwise direction. It uses publicly observable patterns from District and BookMyShow as product research, not as visual material to copy.

## Reference audit

### District

District frames itself around going out rather than around a single ticket type. Its public flow is: select a vertical, browse nearby or upcoming choices, open a detail page, choose a date or slot when applicable, choose quantity, pay, then retrieve tickets from the profile area. This makes discovery feel broad and lifestyle-led.

Useful ideas for Seatwise:

- Start with intent and discovery rather than a dense filter form.
- Make categories quick, visual, and easy to scan.
- Preserve a clear post-booking home for tickets and event instructions.
- Use a progressive flow: browse -> inspect -> choose quantity -> confirm.

Avoid:

- Overloading the home screen with unrelated business verticals.
- Making an app download a prerequisite for ordinary ticket tasks.

### BookMyShow

BookMyShow leads with search, city context, a clear entertainment taxonomy, content rails, and an established browse-to-book workflow. Its public event flow is: search or browse a category, select an event, choose date/venue or showtime where relevant, choose tickets or seats, review, pay, then find the ticket in the account area.

Useful ideas for Seatwise:

- A visible search entry point plus compact category navigation.
- A clear hierarchy of broad navigation, curated content, then detailed filters.
- Strong event-card metadata: date, venue, price, and availability should be scannable without opening a card.
- A booking flow that confirms choices before committing.

Avoid:

- Heavy promotional clutter and too many simultaneous destinations.
- Copying BookMyShow red, layout, naming, or visual assets.

## Product workflow

```mermaid
flowchart LR
  A[Dashboard] --> B[Search or category]
  B --> C[Event card]
  C --> D[Booking sheet]
  D --> E[Confirmation toast]
  E --> F[My Bookings]
  F --> G[Ticket details or cancellation]
```

### Primary user journey

1. Arrive on **What’s on** with a concise greeting and live upcoming-event count.
2. Use search or one-tap category chips; use secondary filters only when needed.
3. Scan event cards for date, venue, price, and availability.
4. Open a compact booking sheet; change ticket count with an explicit capped stepper.
5. Confirm; receive immediate feedback and a visible **View my bookings** action.
6. Find the booking later in a clear Upcoming / Past / Cancelled history.

### Administrator journey

1. Open **Manage events** from the role-aware navigation.
2. See the current event inventory first, including historical events.
3. Use a compact create action, then edit, add seats, or delete in context.
4. Show destructive actions only after an explicit confirmation and preserve server conflict messages.

## Visual language

### Brand character

**Warm editorial utility.** Seatwise should feel like a thoughtful local culture guide with reliable ticketing mechanics, not a generic dashboard or a clone of a marketplace.

### Colour tokens

| Token | Value | Use |
| --- | --- | --- |
| Ink | `#18212F` | Primary text, navigation, high-emphasis panels |
| Paper | `#FFFDF9` | Main page surface |
| Mist | `#F5F5F1` | Page background and low-emphasis sections |
| Sand | `#F4E7CF` | Filter surfaces, quiet badges |
| Coral | `#D95D39` | Primary action and active emphasis |
| Coral dark | `#B9462A` | Hover/pressed primary action |
| Success | `#167A54` | Confirmed state and success feedback |
| Warning | `#9A5A00` | Few seats remaining |
| Danger | `#B42318` | Cancellation and destructive actions |
| Muted | `#687386` | Secondary metadata |

Category accents are limited to a slim card edge and icon: concert coral, conference indigo, sports green, theatre plum. Status must always include text or an icon as well as colour.

### Typography and spacing

- Display: heavy, compact sans serif for page titles only.
- Body: highly legible sans serif, 16px base, 1.5 line height.
- Use an 8px spacing scale: 8, 16, 24, 32, 48, 64.
- Cards: 16px radius; dialogs: 24px radius; pills: fully rounded.
- Minimum interactive target: 44px square.

## Screen schema

### Dashboard

1. **Hero strip**: user greeting, one-line invitation, live result count.
2. **Sticky discovery bar**: search, horizontally scrollable category chips, sort, filter trigger.
3. **Secondary filters**: venue, dates, and rupee price range only. Category stays in the chips to avoid duplication.
4. **Applied-filter row**: removable plain-language chips and Clear all.
5. **Results line**: “Showing X of Y upcoming events” in an aria-live region.
6. **Responsive grid**: one card at 360px, two at 768px, three at 1280px.

### Event card

- Category accent and label.
- Event name, venue, compact date stub, time, and relative start hint.
- Price is prominent; “per ticket” is secondary.
- Availability bar plus text; warning at 10 seats or fewer.
- A sold-out or started card remains informative but has a disabled reason button.
- The whole card can be focused from the keyboard; the action remains explicit.

### Booking sheet

- Backdrop, event name, venue, date/time, ticket price, and remaining seats.
- Quantity stepper never drops below one or exceeds remaining seats.
- Always-visible running total.
- Confirm action, cancel action, Escape close, focus restoration, and scroll lock.
- Success toast includes “View my bookings”; failures preserve the sheet and show the server message.

### My Bookings

- Header with Upcoming count, tickets held, and confirmed spend.
- URL-backed tabs: Upcoming, Past, Cancelled.
- Ticket-stub cards: date block, event details, status, booking reference, booked time, and context-appropriate action.
- Cancel is a small outline-danger action, never a filled primary button.
- Confirmation dialog explains that tickets are released; focus starts on “Keep booking”.

### Admin

- Inventory list is the default view.
- Create event uses a separate focused form or dialog.
- Edit opens prefilled local date/time and rupee fields.
- Add seats is an inline inventory action where possible.
- Delete is destructive and must present the server’s confirmed-bookings message verbatim.

## State and accessibility rules

- Skeletons should resemble their eventual cards, not generic grey rectangles.
- Every empty state explains the situation and offers the next useful step.
- Errors expose the server message plus Retry where the request is safe to repeat.
- Dialogs use `role="dialog"`, `aria-modal`, labelled headings, Escape support, focus trapping, and focus restoration.
- Controls have visible labels; placeholders never substitute for labels.
- Respect `prefers-reduced-motion`; animations are short fade/rise transitions only.
- Maintain AA contrast in all states.

## Implementation priorities after approval

1. Build shared modal, toast, empty, loading, and error primitives.
2. Refactor the dashboard into hero, discovery toolbar, applied filters, card grid, and booking sheet.
3. Complete booking history ticket-stub layout and cancellation feedback.
4. Simplify the admin inventory workflow.
5. Capture desktop and 360px visual regression screenshots after each major screen is complete.

## Research sources

- [District public site](https://www.district.in/)
- [BookMyShow public home](https://in.bookmyshow.com/)
- [BookMyShow events discovery](https://in.bookmyshow.com/explore/events)
