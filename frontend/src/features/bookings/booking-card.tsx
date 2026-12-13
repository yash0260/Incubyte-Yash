import { useEffect, useRef, useState } from "react";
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
  onCancel: () => Promise<boolean> | boolean | void;
}): React.ReactElement {
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const cancelTrigger = useRef<HTMLButtonElement>(null);
  const keepButton = useRef<HTMLButtonElement>(null);
  const canCancel =
    booking.status === "CONFIRMED" &&
    new Date(booking.event.startsAt) > new Date();
  useEffect(() => {
    if (!confirming) return;
    keepButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) setConfirming(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirming, submitting]);

  const closeDialog = () => {
    setConfirming(false);
    requestAnimationFrame(() => cancelTrigger.current?.focus());
  };
  const confirmCancellation = async () => {
    setSubmitting(true);
    const succeeded = await onCancel();
    setSubmitting(false);
    if (succeeded !== false) closeDialog();
  };
  return (
    <Card>
      <div
        className={`flex flex-col gap-5 sm:flex-row sm:justify-between ${booking.status === "CANCELLED" ? "opacity-60" : ""}`}
      >
        <div>
          <Badge>
            {booking.status === "CONFIRMED" ? "✓ Confirmed" : "— Cancelled"}
          </Badge>
          <h2 className="mt-3 text-xl font-bold">{booking.event.name}</h2>
          <p>
            {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"} ·{" "}
            {formatRupees(booking.totalPricePaise)}
          </p>
        </div>
        {canCancel && (
          <Button
            ref={cancelTrigger}
            type="button"
            onClick={() => setConfirming(true)}
            aria-label="Cancel booking"
            className="self-start border border-red-700 !bg-transparent !text-red-700 hover:!bg-red-50"
          >
            Cancel booking
          </Button>
        )}
      </div>
      {confirming && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`cancel-booking-${booking.id}`}
          className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4 backdrop-blur-sm"
        >
          <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h3
              id={`cancel-booking-${booking.id}`}
              className="text-xl font-black"
            >
              Cancel this booking?
            </h3>
            <p className="mt-2 text-ink/70">{booking.event.name}</p>
            <p className="mt-4 text-sm text-ink/60">
              {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"}{" "}
              will be released back to the event.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                ref={keepButton}
                type="button"
                onClick={closeDialog}
                disabled={submitting}
                className="min-h-11 rounded-xl px-4 font-semibold text-ink hover:bg-ink/5"
              >
                Keep booking
              </button>
              <Button
                type="button"
                onClick={() => void confirmCancellation()}
                disabled={submitting}
                className="min-h-11 bg-red-700 hover:bg-red-800"
              >
                {submitting ? "Cancelling…" : "Yes, cancel"}
              </Button>
            </div>
          </section>
        </div>
      )}
    </Card>
  );
}
