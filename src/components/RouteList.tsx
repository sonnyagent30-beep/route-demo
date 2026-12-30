"use client";

import { useState } from "react";
import { routes, type Route } from "@/data/dispatch";
import { RouteCard } from "@/components/RouteCard";

const filters = [
  { id: "all", label: "All" },
  { id: "in_progress", label: "In progress" },
  { id: "exception", label: "Exception" },
  { id: "completed", label: "Complete" },
] as const;

type FilterId = (typeof filters)[number]["id"];

export function RouteList() {
  const [active, setActive] = useState<FilterId>("all");

  const counts: Record<FilterId, number> = {
    all: routes.length,
    in_progress: routes.filter((r: Route) => r.status === "in_progress").length,
    exception: routes.filter((r: Route) => r.status === "exception").length,
    completed: routes.filter((r: Route) => r.status === "completed").length,
  };

  const shown = active === "all" ? routes : routes.filter((r) => r.status === active);

  return (
    <>
      <div className="chips" role="tablist" aria-label="Filter routes by status">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={active === f.id}
            className={`chip ${active === f.id ? "is-active" : ""}`}
            onClick={() => setActive(f.id)}
          >
            {f.label}
            <span className="chip__count mono">{counts[f.id]}</span>
          </button>
        ))}
      </div>

      <p className="list-note" aria-live="polite">
        Showing {shown.length} of {routes.length} routes · tap a card for the stop sheet
      </p>

      <div className="route-grid">
        {shown.map((route) => (
          <RouteCard route={route} key={route.id} />
        ))}
      </div>
    </>
  );
}
