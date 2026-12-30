import type { Metadata } from "next";
import { routes, stops } from "@/data/dispatch";
import { countStops, pct } from "@/lib/metrics";
import { RouteList } from "@/components/RouteList";

export const metadata: Metadata = {
  title: "Routes",
};

export default function RoutesPage() {
  const counts = countStops(stops);
  const inProgress = routes.filter((r) => r.status === "in_progress").length;
  const onException = routes.filter((r) => r.status === "exception").length;
  const completed = routes.filter((r) => r.status === "completed").length;

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Today · {routes.length} routes</span>
        <h1>Route sheets</h1>
        <p>
          {inProgress} running, {onException} on exception, {completed} complete. {counts.delivered} of{" "}
          {counts.total} stops delivered so far ({pct(counts.delivered, counts.total)}%). Every card opens
          the stop list, proof-of-delivery state and the schematic map.
        </p>
      </div>

      <div className="section">
        <RouteList />
      </div>
    </>
  );
}
