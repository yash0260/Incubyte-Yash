import { Badge, Button, Card } from "../../components/ui";
import { formatRupees } from "../events/event-card";
import type { Event } from "../events/types";
export interface Booking {
  id: string;
  tickets: number;
  totalPricePaise: number;
  bookedAt: string;
  status: "CONFIRMED" | "CANCELLED";
  cancelledAt: string | null;
  event: Event;
}
export function BookingCard({
  booking,
  onCancel,
}: {
  booking: Booking;
  onCancel: () => void;
}): React.ReactElement {
  const canCancel =
    booking.status === "CONFIRMED" &&
    new Date(booking.event.startsAt) > new Date();
  return (
    <Card>
      <div className="flex justify-between">
        <div>
          <Badge>{booking.status}</Badge>
          <h2 className="mt-3 text-xl font-bold">{booking.event.name}</h2>
          <p>
            {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"} ·{" "}
            {formatRupees(booking.totalPricePaise)}
          </p>
        </div>
        {canCancel && (
          <Button onClick={onCancel} aria-label="Cancel booking">
            Cancel booking
          </Button>
        )}
      </div>
    </Card>
  );
}
