import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button, Input, Modal, Toast } from "../../components/ui";
import { ApiError, apiRequest } from "../../lib/api";
import { EventCard } from "./event-card";
import { EmptyEventsState } from "./empty-events-state";
import { EventToolbar } from "./event-toolbar";
import type { Category, Event } from "./types";

export type EventSort = "soonest" | "price-asc" | "price-desc";

export function sortEvents(events: Event[], sort: EventSort): Event[] {
  return [...events].sort((left, right) => {
    if (sort === "price-asc")
      return left.ticketPricePaise - right.ticketPricePaise;
    if (sort === "price-desc")
      return right.ticketPricePaise - left.ticketPricePaise;
    return +new Date(left.startsAt) - +new Date(right.startsAt);
  });
}
const categories: Category[] = ["CONCERT", "CONFERENCE", "SPORTS", "THEATRE"];
function queryFrom(params: URLSearchParams): string {
  const query = new URLSearchParams();
  params.forEach((value, key) => {
    if (value !== "" && key !== "sort")
      query.set(
        key,
        ["minPrice", "maxPrice"].includes(key)
          ? String(Number(value) * 100)
          : value,
      );
  });
  return query.toString();
}
export function EventsDashboard(): React.ReactElement {
  const [params, setParams] = useSearchParams();
  const [pending, setPending] = useState(params);
  const [selected, setSelected] = useState<Event | null>(null);
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const client = useQueryClient();
  useEffect(() => {
    const timer = setTimeout(() => setParams(pending), 350);
    return () => clearTimeout(timer);
  }, [pending, setParams]);
  const search = useMemo(() => queryFrom(params), [params]);
  const {
    data = [],
    isLoading,
    error: queryError,
  } = useQuery({
    queryKey: ["events", search],
    queryFn: () =>
      apiRequest<Event[]>(`/events${search === "" ? "" : `/search?${search}`}`),
  });
  const book = async () => {
    if (selected === null) return;
    try {
      await apiRequest(`/events/${selected.id}/book`, {
        method: "POST",
        body: JSON.stringify({ tickets }),
      });
      setSelected(null);
      await client.invalidateQueries({ queryKey: ["events"] });
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Unable to book tickets.",
      );
    }
  };
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(pending);
    if (value === "") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setPending(next);
  };
  const clearFilters = () => setPending(new URLSearchParams());
  const hasFilters = Array.from(params.keys()).some((key) => key !== "sort");
  const sort = (params.get("sort") as EventSort | null) ?? "soonest";
  const displayedEvents = useMemo(() => sortEvents(data, sort), [data, sort]);
  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <section className="mb-5 rounded-3xl bg-[linear-gradient(115deg,#18212f,#30435d)] px-6 py-6 text-white">
        <p className="text-sm font-bold uppercase tracking-[.2em] text-sand">
          Seatwise picks
        </p>
        <h1 className="mt-1 text-3xl font-black">What&apos;s on</h1>
        <p className="mt-1 text-white/70">Discover a plan worth making.</p>
        <p className="mt-4 text-sm font-bold">{data.length} upcoming events</p>
      </section>
      <EventToolbar
        activeCategory={(pending.get("category") as Category | null) ?? ""}
        onCategoryChange={(category) => set("category", category)}
        sort={sort}
        onSortChange={(nextSort) => set("sort", nextSort)}
      />
      <div className="my-6 grid gap-3 rounded-2xl bg-sand/50 p-4 sm:grid-cols-3">
        <label>
          Event name
          <Input
            aria-label="Event name"
            placeholder="Event name"
            defaultValue={params.get("name") ?? ""}
            onChange={(e) => set("name", e.target.value)}
          />
        </label>
        <label>
          Venue
          <Input
            aria-label="Venue"
            placeholder="Venue"
            defaultValue={params.get("venue") ?? ""}
            onChange={(e) => set("venue", e.target.value)}
          />
        </label>
        <label>
          Category
          <select
            aria-label="Category"
            value={pending.get("category") ?? ""}
            onChange={(e) => set("category", e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          From date
          <Input
            aria-label="From date"
            placeholder="From date"
            type="date"
            onChange={(e) => set("from", e.target.value)}
          />
        </label>
        <label>
          To date
          <Input
            aria-label="To date"
            placeholder="To date"
            type="date"
            onChange={(e) => set("to", e.target.value)}
          />
        </label>
        <label>
          Min price (₹)
          <Input
            aria-label="Min price (₹)"
            placeholder="Min price (₹)"
            type="number"
            onChange={(e) => set("minPrice", e.target.value)}
          />
        </label>
        <label>
          Max price (₹)
          <Input
            aria-label="Max price (₹)"
            placeholder="Max price (₹)"
            type="number"
            onChange={(e) => set("maxPrice", e.target.value)}
          />
        </label>
      </div>
      {error && <Toast>{error}</Toast>}
      {queryError ? (
        <Toast>
          {queryError instanceof ApiError
            ? queryError.message
            : "Unable to load events."}
        </Toast>
      ) : isLoading ? (
        <p aria-label="Loading events" className="animate-pulse">
          Loading events…
        </p>
      ) : data.length === 0 ? (
        <EmptyEventsState filtered={hasFilters} onClear={clearFilters} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayedEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onBook={() => {
                setSelected(event);
                setTickets(1);
              }}
            />
          ))}
        </div>
      )}
      {selected && (
        <Modal>
          <h2 className="text-xl font-bold">Book {selected.name}</h2>
          <div className="my-4 flex items-center gap-3">
            <Button
              aria-label="Decrease tickets"
              onClick={() => setTickets(Math.max(1, tickets - 1))}
            >
              −
            </Button>
            <span aria-live="polite">{tickets}</span>
            <Button
              aria-label="Increase tickets"
              onClick={() =>
                setTickets(Math.min(selected.seatsAvailable, tickets + 1))
              }
              disabled={tickets === selected.seatsAvailable}
            >
              +
            </Button>
          </div>
          <p>
            Total:{" "}
            {new Intl.NumberFormat(undefined, {
              style: "currency",
              currency: "INR",
            }).format((tickets * selected.ticketPricePaise) / 100)}
          </p>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => void book()}>Confirm booking</Button>
            <button onClick={() => setSelected(null)}>Close</button>
          </div>
        </Modal>
      )}
    </main>
  );
}
