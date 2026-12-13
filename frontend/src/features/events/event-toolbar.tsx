import { useState } from "react";

import { Input } from "../../components/ui";
import type { Category } from "./types";

const chips: Array<{ label: string; value: "" | Category }> = [
  { label: "All", value: "" },
  { label: "Concert", value: "CONCERT" },
  { label: "Conference", value: "CONFERENCE" },
  { label: "Sports", value: "SPORTS" },
  { label: "Theatre", value: "THEATRE" },
];

export function EventToolbar({
  activeCategory,
  onCategoryChange,
  sort,
  onSortChange,
  searchTerm,
  onSearchChange,
  filtersOpen,
  onFiltersToggle,
  activeFilterCount,
}: {
  activeCategory: "" | Category;
  onCategoryChange: (category: "" | Category) => void;
  sort: "soonest" | "price-asc" | "price-desc";
  onSortChange: (sort: "soonest" | "price-asc" | "price-desc") => void;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filtersOpen: boolean;
  onFiltersToggle: () => void;
  activeFilterCount: number;
}): React.ReactElement {
  const [selected, setSelected] = useState(activeCategory);
  return (
    <div className="sticky top-0 z-10 -mx-4 border-y border-ink/10 bg-white/95 px-4 py-3 shadow-sm backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 lg:w-80">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/45">
              ⌕
            </span>
            <Input
              aria-label="Search events"
              placeholder="Search events by name"
              value={searchTerm}
              onChange={(event) => onSearchChange(event.target.value)}
              className="min-h-11 pl-9 pr-10"
            />
            {searchTerm !== "" && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange("")}
                className="absolute right-2 top-1/2 min-h-8 min-w-8 -translate-y-1/2 rounded-full text-ink/60 hover:bg-mist"
              >
                ×
              </button>
            )}
          </div>
          <label className="flex shrink-0 items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink/60">
            Sort
            <select
              aria-label="Sort events"
              value={sort}
              onChange={(event) =>
                onSortChange(
                  event.target.value as
                    | "soonest"
                    | "price-asc"
                    | "price-desc",
                )
              }
              className="min-h-11 rounded-xl border border-ink/15 bg-white px-3 text-sm font-semibold normal-case text-ink outline-none focus:border-coral"
            >
              <option value="soonest">Soonest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {chips.map((chip) => (
            <button
              key={chip.label}
              aria-pressed={selected === chip.value}
              onClick={() => {
                setSelected(chip.value);
                onCategoryChange(chip.value);
              }}
              className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold transition ${selected === chip.value ? "bg-ink text-white" : "bg-sand/60 text-ink hover:bg-sand"}`}
            >
              {chip.label}
            </button>
          ))}
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="event-secondary-filters"
            onClick={onFiltersToggle}
            className="relative min-h-11 shrink-0 rounded-full border border-ink/15 bg-white px-4 text-sm font-bold text-ink transition hover:border-coral"
          >
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-2 rounded-full bg-coral px-1.5 py-0.5 text-xs text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
