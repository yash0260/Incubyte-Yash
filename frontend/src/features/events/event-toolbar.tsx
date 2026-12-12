import { useState } from "react";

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
}: {
  activeCategory: "" | Category;
  onCategoryChange: (category: "" | Category) => void;
}): React.ReactElement {
  const [selected, setSelected] = useState(activeCategory);
  return (
    <div className="sticky top-0 z-10 -mx-4 border-y border-ink/10 bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
      <div className="flex gap-2 overflow-x-auto pb-1">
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
      </div>
    </div>
  );
}
