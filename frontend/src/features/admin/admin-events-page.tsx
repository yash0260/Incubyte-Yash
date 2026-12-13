import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Card, Input, Modal, Toast } from "../../components/ui";
import { ApiError, apiRequest } from "../../lib/api";
import type { Category } from "../events/types";
import type { Event } from "../events/types";
import { EditEventForm } from "./edit-event-form";
const categories: Category[] = ["CONCERT", "CONFERENCE", "SPORTS", "THEATRE"];
export function AdminEventsPage(): React.ReactElement {
  const [message, setMessage] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [editing, setEditing] = useState<Event | null>(null);
  const queryClient = useQueryClient();
  const { data: events = [], isLoading } = useQuery({
    queryKey: ["admin-events"],
    queryFn: () => apiRequest<Event[]>("/events/search"),
  });
  const submit = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    const payload = {
      eventCode: String(data.get("eventCode")),
      name: String(data.get("name")),
      venue: String(data.get("venue")),
      category: data.get("category"),
      startsAt: new Date(String(data.get("startsAt"))).toISOString(),
      ticketPricePaise: Math.round(Number(data.get("price")) * 100),
      seatsAvailable: Number(data.get("seats")),
    };
    try {
      await apiRequest("/events", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      form.reset();
      setMessage("Event created.");
    } catch (caught) {
      setMessage(
        caught instanceof ApiError ? caught.message : "Unable to create event.",
      );
    }
  };
  const remove = async () => {
    if (confirm === null) return;
    try {
      await apiRequest(`/events/${confirm}`, { method: "DELETE" });
      setConfirm(null);
    } catch (caught) {
      setMessage(
        caught instanceof ApiError ? caught.message : "Unable to delete event.",
      );
      setConfirm(null);
    }
  };
  const addSeats = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    try {
      await apiRequest(`/events/${String(data.get("eventId"))}/add-seats`, {
        method: "POST",
        body: JSON.stringify({ seats: Number(data.get("seats")) }),
      });
      setMessage("Seats added.");
      form.reset();
    } catch (caught) {
      setMessage(
        caught instanceof ApiError ? caught.message : "Unable to add seats.",
      );
    }
  };
  const saveEdit = async (event: Event) => {
    const { id, ...payload } = event;
    await apiRequest(`/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    setEditing(null);
    setMessage("Event updated.");
    await queryClient.invalidateQueries({ queryKey: ["admin-events"] });
    await queryClient.invalidateQueries({ queryKey: ["events"] });
  };
  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-8">
      <header className="mb-8 rounded-3xl bg-[linear-gradient(115deg,#18212f,#30435d)] px-6 py-7 text-white shadow-lg">
        <p className="text-sm font-bold uppercase tracking-[.2em] text-sand">
          Admin workspace
        </p>
        <h1 className="mt-1 text-4xl font-black">Manage events</h1>
        <p className="mt-2 text-white/70">
          Keep the calendar, availability, and event details ready for guests.
        </p>
      </header>
      {message && <Toast>{message}</Toast>}
      <Card className="mt-6">
        <h2 className="text-xl font-black">Create an event</h2>
        <p className="mt-1 text-sm text-ink/60">
          Prices are entered in rupees and safely stored as paise.
        </p>
        <form
          className="mt-5 grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            void submit(e.currentTarget);
          }}
        >
          <label>
            Event code
            <Input name="eventCode" required />
          </label>
          <label>
            Name
            <Input name="name" required />
          </label>
          <label>
            Venue
            <Input name="venue" required />
          </label>
          <label>
            Category
            <select name="category">
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            Starts at
            <Input name="startsAt" type="datetime-local" required />
          </label>
          <label>
            Price (₹)
            <Input name="price" type="number" min="0" step="0.01" required />
          </label>
          <label>
            Seats
            <Input name="seats" type="number" min="0" step="1" required />
          </label>
          <Button type="submit" className="sm:w-fit">
            Create event
          </Button>
        </form>
      </Card>
      <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <h2 className="text-xl font-bold">Event actions</h2>
          <p className="text-sm text-ink/70">
            Add seats or delete by event ID. A failed deletion shows the
            server&apos;s booking-conflict message above.
          </p>
          <form
            className="mt-4 grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              void addSeats(e.currentTarget);
            }}
          >
            <label>
              Event ID
              <Input name="eventId" required />
            </label>
            <label>
              Seats to add
              <Input name="seats" type="number" min="1" step="1" required />
            </label>
            <Button type="submit">Add seats</Button>
          </form>
          <form
            className="mt-4 flex flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              setConfirm(String(new FormData(e.currentTarget).get("eventId")));
            }}
          >
            <label className="grow">
              Event ID to delete
              <Input name="eventId" required />
            </label>
            <Button
              type="submit"
              className="bg-red-700 hover:bg-red-800 sm:self-end"
            >
              Delete event
            </Button>
          </form>
        </Card>
        <Card>
          <h2 className="text-xl font-bold">All events</h2>
          {isLoading ? (
            <p className="animate-pulse">Loading events…</p>
          ) : (
            <div className="mt-4 space-y-3">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-mist/60 p-4"
                >
                  <span>
                    {event.name} · {event.eventCode}
                  </span>
                  <Button
                    className="shrink-0"
                    onClick={() => setEditing(event)}
                  >
                    Edit
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>
      {editing && (
        <Modal title={`Edit ${editing.name}`} onClose={() => setEditing(null)}>
          <h2 className="mb-4 text-xl font-bold">Edit {editing.name}</h2>
          <EditEventForm event={editing} onSave={saveEdit} />
          <button className="mt-3" onClick={() => setEditing(null)}>
            Cancel
          </button>
        </Modal>
      )}
      {confirm && (
        <Modal title="Delete event" onClose={() => setConfirm(null)}>
          <h2 className="text-xl font-bold">Delete event?</h2>
          <p>This cannot be undone.</p>
          <Button onClick={() => void remove()}>Confirm delete</Button>
          <button onClick={() => setConfirm(null)}>Cancel</button>
        </Modal>
      )}
    </main>
  );
}
