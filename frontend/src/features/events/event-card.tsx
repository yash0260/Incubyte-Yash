import { Badge, Button, Card } from "../../components/ui";
import type { Event } from "./types";
export function formatRupees(paise: number): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);
}
export function EventCard({
  event,
  onBook,
}: {
  event: Event;
  onBook: () => void;
}): React.ReactElement {
  const started = new Date(event.startsAt) <= new Date();
  const unavailable = event.seatsAvailable === 0 || started;
  const label =
    event.seatsAvailable === 0
      ? "Sold out"
      : started
        ? "Event started"
        : "Book";
  return (
    <Card>
      <div className="flex justify-between gap-2">
        <Badge>{event.category}</Badge>
        <span className="text-sm text-ink/60">
          {event.seatsAvailable} seats left
        </span>
      </div>
      <h2 className="mt-4 text-xl font-bold">{event.name}</h2>
      <p>{event.venue}</p>
      <p className="mt-3 text-sm">
        {new Intl.DateTimeFormat(undefined, {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date(event.startsAt))}
      </p>
      <div className="mt-5 flex items-center justify-between">
        <strong>{formatRupees(event.ticketPricePaise)}</strong>
        <Button onClick={onBook} disabled={unavailable}>
          {label}
        </Button>
      </div>
    </Card>
  );
}
