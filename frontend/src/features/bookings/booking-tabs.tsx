import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export type BookingTab = "upcoming" | "past" | "cancelled";
const labels: Record<BookingTab, string> = {
  upcoming: "Upcoming",
  past: "Past",
  cancelled: "Cancelled",
};

export function BookingTabs({
  counts,
}: {
  counts: Record<BookingTab, number>;
}): React.ReactElement {
  const [params, setParams] = useSearchParams();
  const fallback = useMemo<BookingTab>(
    () =>
      counts.upcoming > 0 ? "upcoming" : counts.past > 0 ? "past" : "cancelled",
    [counts],
  );
  const value = (params.get("tab") as BookingTab | null) ?? fallback;
  useEffect(() => {
    if (params.get("tab") === null && fallback !== "upcoming")
      setParams({ tab: fallback }, { replace: true });
  }, [fallback, params, setParams]);
  return (
    <div role="tablist" className="inline-flex rounded-2xl bg-ink/5 p-1">
      {(Object.keys(labels) as BookingTab[]).map((tab) => (
        <button
          key={tab}
          role="tab"
          aria-selected={value === tab}
          onClick={() => setParams({ tab })}
          className={`min-h-11 rounded-xl px-4 text-sm font-bold transition ${value === tab ? "bg-white text-ink shadow-sm" : "text-ink/55 hover:text-ink"}`}
        >
          {labels[tab]} {counts[tab]}
        </button>
      ))}
    </div>
  );
}
