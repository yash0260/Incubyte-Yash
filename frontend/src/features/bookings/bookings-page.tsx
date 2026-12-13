import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button, Toast } from "../../components/ui";
import { ApiError, apiRequest } from "../../lib/api";
import { BookingCard, type Booking } from "./booking-card";
import { BookingTabs, type BookingTab } from "./booking-tabs";
export function BookingsPage(): React.ReactElement {
  const client = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [params] = useSearchParams();
  const { data = [], isLoading } = useQuery({
    queryKey: ["bookings"],
    queryFn: () => apiRequest<Booking[]>("/bookings/me"),
  });
  const cancel = async (id: string): Promise<boolean> => {
    try {
      await apiRequest(`/bookings/${id}/cancel`, { method: "POST" });
      await Promise.all([
        client.invalidateQueries({ queryKey: ["bookings"] }),
        client.invalidateQueries({ queryKey: ["events"] }),
      ]);
      return true;
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to cancel booking.",
      );
      return false;
    }
  };
  const now = new Date();
  const groups = {
    upcoming: data
      .filter(
        (booking) =>
          booking.status === "CONFIRMED" &&
          new Date(booking.event.startsAt) > now,
      )
      .sort(
        (a, b) => +new Date(a.event.startsAt) - +new Date(b.event.startsAt),
      ),
    past: data
      .filter(
        (booking) =>
          booking.status === "CONFIRMED" &&
          new Date(booking.event.startsAt) <= now,
      )
      .sort((a, b) => +new Date(b.bookedAt) - +new Date(a.bookedAt)),
    cancelled: data
      .filter((booking) => booking.status === "CANCELLED")
      .sort((a, b) => +new Date(b.bookedAt) - +new Date(a.bookedAt)),
  };
  const fallback: BookingTab =
    groups.upcoming.length > 0
      ? "upcoming"
      : groups.past.length > 0
        ? "past"
        : "cancelled";
  const active = (params.get("tab") as BookingTab | null) ?? fallback;
  const current = groups[active] ?? groups[fallback];
  const ticketCount = groups.upcoming.reduce(
    (sum, booking) => sum + booking.tickets,
    0,
  );
  const totalSpent = data
    .filter((booking) => booking.status === "CONFIRMED")
    .reduce((sum, booking) => sum + booking.totalPricePaise, 0);
  return (
    <main className="min-h-[calc(100vh-73px)] bg-[radial-gradient(circle_at_top_left,_#fde6c4,_transparent_38%),linear-gradient(180deg,_#fffdf9,_#f5f5f1)]">
      <div className="mx-auto max-w-6xl p-4 sm:p-8">
        <header className="border-b border-ink/10 pb-7">
          <p className="text-sm font-black uppercase tracking-[.22em] text-coral">
            Your plans
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            My bookings
          </h1>
          <p className="mt-2 max-w-xl text-ink/60">
            Every ticket, every plan, all in one calm place.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-ink p-4 text-white">
              <span className="text-xs font-bold uppercase tracking-wider text-white/60">
                Upcoming
              </span>
              <strong className="block text-2xl">
                {groups.upcoming.length}
              </strong>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <span className="text-xs font-bold uppercase tracking-wider text-ink/45">
                Tickets held
              </span>
              <strong className="block text-2xl">{ticketCount}</strong>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <span className="text-xs font-bold uppercase tracking-wider text-ink/45">
                Total spent
              </span>
              <strong className="block text-2xl">
                ₹{(totalSpent / 100).toFixed(2)}
              </strong>
            </div>
          </div>
        </header>
        {!isLoading && (
          <div className="mt-6">
            <BookingTabs
              counts={{
                upcoming: groups.upcoming.length,
                past: groups.past.length,
                cancelled: groups.cancelled.length,
              }}
            />
          </div>
        )}
        {error && <Toast>{error}</Toast>}
        {isLoading ? (
          <p className="animate-pulse">Loading bookings…</p>
        ) : data.length === 0 ? (
          <div className="mt-8 rounded-3xl bg-white p-10 text-center">
            <p className="text-xl font-black">
              {active === "upcoming"
                ? "No upcoming bookings yet"
                : active === "past"
                  ? "No past bookings"
                  : "Nothing cancelled"}
            </p>
            {active === "upcoming" && (
              <Link to="/">
                <Button className="mt-5">Browse events</Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {current.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onCancel={() => cancel(booking.id)}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
