import { Button } from "../../components/ui";

export function EmptyEventsState({
  filtered,
  onClear,
}: {
  filtered: boolean;
  onClear: () => void;
}): React.ReactElement {
  return (
    <div className="rounded-xl bg-white p-8 text-center">
      <p>
        {filtered
          ? "No events match your filters."
          : "No events are available yet."}
      </p>
      {filtered && (
        <Button className="mt-4" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
