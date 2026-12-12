import { useState } from "react";

import { Button, Input, Toast } from "../../components/ui";
import type { Event } from "../events/types";

function localDateTime(value: string): string {
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function EditEventForm({
  event,
  onSave,
}: {
  event: Event;
  onSave: (event: Event) => Promise<void>;
}): React.ReactElement {
  const [error, setError] = useState<string | null>(null);
  const submit = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    const updated: Event = {
      id: event.id,
      eventCode: String(data.get("eventCode")),
      name: String(data.get("name")),
      venue: String(data.get("venue")),
      category: String(data.get("category")) as Event["category"],
      startsAt: new Date(String(data.get("startsAt"))).toISOString(),
      ticketPricePaise: Math.round(Number(data.get("price")) * 100),
      seatsAvailable: Number(data.get("seats")),
    };
    try {
      setError(null);
      await onSave(updated);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to save event.",
      );
    }
  };
  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        void submit(e.currentTarget);
      }}
    >
      <label>
        Event code
        <Input name="eventCode" defaultValue={event.eventCode} required />
      </label>
      <label>
        Name
        <Input name="name" defaultValue={event.name} required />
      </label>
      <label>
        Venue
        <Input name="venue" defaultValue={event.venue} required />
      </label>
      <label>
        Category
        <select name="category" defaultValue={event.category}>
          {["CONCERT", "CONFERENCE", "SPORTS", "THEATRE"].map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        Starts at
        <Input
          name="startsAt"
          type="datetime-local"
          defaultValue={localDateTime(event.startsAt)}
          required
        />
      </label>
      <label>
        Price (₹)
        <Input
          name="price"
          type="number"
          step="0.01"
          defaultValue={event.ticketPricePaise / 100}
          required
        />
      </label>
      <label>
        Seats
        <Input
          name="seats"
          type="number"
          step="1"
          min="0"
          defaultValue={event.seatsAvailable}
          required
        />
      </label>
      {error && <Toast>{error}</Toast>}
      <Button type="submit">Save changes</Button>
    </form>
  );
}
