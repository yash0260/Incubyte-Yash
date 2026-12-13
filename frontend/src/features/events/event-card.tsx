import { Button, Card } from "../../components/ui";
import type { Category, Event } from "./types";

const categoryStyles: Record<Category, { accent: string; label: string }> = {
  CONCERT: { accent: "bg-coral", label: "Concert" },
  CONFERENCE: { accent: "bg-sky-600", label: "Conference" },
  SPORTS: { accent: "bg-emerald-600", label: "Sports" },
  THEATRE: { accent: "bg-violet-700", label: "Theatre" },
};
export function formatRupees(paise: number): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);
}

function relativeStart(startsAt: string): string {
  const hours = Math.ceil(
    (new Date(startsAt).getTime() - Date.now()) / (60 * 60 * 1000),
  );
  if (hours <= 24) return "Starts soon";
  const days = Math.ceil(hours / 24);
  if (days === 2) return "Tomorrow";
  return `In ${days} days`;
}

function PinIcon(): React.ReactElement {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 fill-none stroke-current stroke-2"
    >
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function CalendarIcon(): React.ReactElement {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 fill-none stroke-current stroke-2"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4M17 3v4M3 10h18" />
    </svg>
  );
}
export function EventCard({
  event,
  onBook,
}: {
  event: Event;
  onBook: () => void;
}): React.ReactElement {
  const started = new Date(event.startsAt) <= new Date();
  const soldOut = event.seatsAvailable === 0;
  const unavailable = soldOut || started;
  const label = soldOut ? "Sold out" : started ? "Event started" : "Book";
  const fewSeats = !unavailable && event.seatsAvailable <= 10;
  const startsAt = new Date(event.startsAt);
  const category = categoryStyles[event.category];
  const date = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(startsAt);
  const time = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(startsAt);
  return (
    <Card
      className={`group relative overflow-hidden p-0 transition duration-200 ${
        unavailable
          ? "bg-mist/60 opacity-75"
          : "hover:-translate-y-1 hover:shadow-lg"
      }`}
    >
      <div className={`h-1.5 ${category.accent}`} />
      <article className="flex h-full flex-col p-5" tabIndex={0}>
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-sand px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-ink">
            {category.label}
          </span>
          {fewSeats ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
              Few seats left
            </span>
          ) : (
            <span className="text-sm font-medium text-ink/60">
              {event.seatsAvailable} seats left
            </span>
          )}
        </div>
        <h2 className="mt-5 text-xl font-black leading-tight text-ink">
          {event.name}
        </h2>
        <p className="mt-2 flex items-center gap-2 text-sm text-ink/70">
          <PinIcon />
          {event.venue}
        </p>
        <div className="mt-5 flex items-center gap-3 rounded-xl bg-mist px-3 py-2.5 text-sm">
          <CalendarIcon />
          <div>
            <p className="font-bold text-ink">{date}</p>
            <p className="text-ink/60">{time}</p>
          </div>
          {!started && (
            <span className="ml-auto text-xs font-bold text-coral">
              {relativeStart(event.startsAt)}
            </span>
          )}
        </div>
        <div className="mt-4">
          <div
            role="progressbar"
            aria-label={`${event.seatsAvailable} seats remaining`}
            aria-valuemin={0}
            aria-valuenow={event.seatsAvailable}
            aria-valuetext={`${event.seatsAvailable} seats remaining`}
            className="h-1.5 overflow-hidden rounded-full bg-ink/10"
          >
            <div
              className={`h-full rounded-full ${
                soldOut
                  ? "bg-ink/25"
                  : fewSeats
                    ? "bg-amber-500"
                    : category.accent
              }`}
              style={{
                width: `${Math.min(100, Math.max(8, event.seatsAvailable * 5))}%`,
              }}
            />
          </div>
          <p className="mt-1.5 text-xs text-ink/60">
            {soldOut
              ? "This event is sold out"
              : `${event.seatsAvailable} seats available`}
          </p>
        </div>
        <div className="mt-5 flex items-end justify-between gap-4 border-t border-ink/10 pt-4">
          <p>
            <strong className="block text-xl text-ink">
              {formatRupees(event.ticketPricePaise)}
            </strong>
            <span className="text-xs text-ink/60">per ticket</span>
          </p>
          <Button
            type="button"
            onClick={onBook}
            disabled={unavailable}
            className="min-h-11 shrink-0 group-hover:shadow-md"
          >
            {label}
          </Button>
        </div>
      </article>
    </Card>
  );
}
