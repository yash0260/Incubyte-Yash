import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Toast } from "../../components/ui";
import { ApiError, apiRequest } from "../../lib/api";
import { BookingCard, type Booking } from "./booking-card";
export function BookingsPage(): React.ReactElement {
  const client = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const { data = [], isLoading } = useQuery({
    queryKey: ["bookings"],
    queryFn: () => apiRequest<Booking[]>("/bookings/me"),
  });
  const cancel = async (id: string) => {
    try {
      await apiRequest(`/bookings/${id}/cancel`, { method: "POST" });
      await client.invalidateQueries({ queryKey: ["bookings", "events"] });
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to cancel booking.",
      );
    }
  };
  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6">
      <h1 className="text-4xl font-black">My bookings</h1>
      {error && <Toast>{error}</Toast>}
      {isLoading ? (
        <p className="animate-pulse">Loading bookings…</p>
      ) : data.length === 0 ? (
        <p className="mt-6 rounded-xl bg-white p-8 text-center">
          You have no bookings yet.
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {data.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={() => void cancel(booking.id)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
