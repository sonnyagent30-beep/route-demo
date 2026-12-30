import {
  demoNow,
  drivers,
  routes,
  stops,
  type Driver,
  type Route,
  type Stop,
  type StopStatus,
} from "@/data/dispatch";

/* ------------------------------------------------------------------ *
 * Small pure helpers. Nothing on a page may hold a typed count.
 * ------------------------------------------------------------------ */

export function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

const NOW_MINUTES = minutesOf(demoNow.timeLabel);

export function naira(amount: number): string {
  const grouped = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `₦${grouped}`;
}

export function pct(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 100);
}

/** "13 min ago" / "2 h 05 min ago" — always relative to the fixed demo clock. */
export function ago(time: string): string {
  const diff = NOW_MINUTES - minutesOf(time);
  if (diff <= 0) return "just now";
  if (diff < 60) return `${diff} min ago`;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return m === 0 ? `${h} h ago` : `${h} h ${String(m).padStart(2, "0")} min ago`;
}

export const stopStatusMeta: Record<StopStatus, { label: string; tone: string }> = {
  delivered: { label: "Delivered", tone: "delivered" },
  in_transit: { label: "In transit", tone: "transit" },
  pending: { label: "Pending", tone: "pending" },
  failed: { label: "Failed", tone: "failed" },
};

export function podLabel(stop: Stop): string {
  if (stop.status === "failed") return "Not captured";
  if (stop.status !== "delivered") return "Not captured";
  if (stop.pod === "photo+signature") return "Photo + signature";
  if (stop.pod === "signature") return "Signature only";
  return "Not captured";
}

export function failReasonLabel(stop: Stop): string | null {
  if (stop.status !== "failed" || !stop.failReason) return null;
  return stop.failReason;
}

/* ------------------------------------------------------------------ *
 * Lookups
 * ------------------------------------------------------------------ */

export function routeOf(id: string): Route {
  const found = routes.find((r) => r.id === id);
  if (!found) throw new Error(`Unknown route: ${id}`);
  return found;
}

export function routeCodeById(id: string): string {
  return routeOf(id).code;
}

export function driverOf(id: string): Driver {
  const found = drivers.find((d) => d.id === id);
  if (!found) throw new Error(`Unknown driver: ${id}`);
  return found;
}

export function driverForRoute(route: Route): Driver {
  return driverOf(route.driverId);
}

export function routeCodeOfStop(stop: Stop): string {
  return routeOf(stop.routeId).code;
}

/** Stops that belong to the route's own run sheet, in sequence. */
export function ownStops(route: Route): Stop[] {
  return [...route.stops].sort((a, b) => a.n - b.n);
}

/** Stops handed to this route from another route mid-run, in handover order. */
export function handedTo(route: Route): Stop[] {
  return stops
    .filter((s) => s.handoverTo?.routeId === route.id)
    .sort((a, b) => minutesOf(a.handoverTo!.at) - minutesOf(b.handoverTo!.at));
}

export type ManifestEntry = { stop: Stop; label: string; via: "own" | "handover" };

/** Everything the driver is actually working: own stops + handovers. */
export function manifest(route: Route): ManifestEntry[] {
  const own = ownStops(route).map((s) => ({ stop: s, label: String(s.n), via: "own" as const }));
  const handed = handedTo(route).map((s, i) => ({
    stop: s,
    label: `H${i + 1}`,
    via: "handover" as const,
  }));
  return [...own, ...handed];
}

/* ------------------------------------------------------------------ *
 * Aggregates
 * ------------------------------------------------------------------ */

export interface StopCount {
  total: number;
  delivered: number;
  inTransit: number;
  pending: number;
  failed: number;
  open: number;
  percent: number;
}

export function countStops(list: Stop[]): StopCount {
  const delivered = list.filter((s) => s.status === "delivered").length;
  const inTransit = list.filter((s) => s.status === "in_transit").length;
  const pending = list.filter((s) => s.status === "pending").length;
  const failed = list.filter((s) => s.status === "failed").length;
  const total = list.length;
  return {
    total,
    delivered,
    inTransit,
    pending,
    failed,
    open: inTransit + pending + failed,
    percent: pct(delivered, total),
  };
}

export interface CodTotals {
  collected: number;
  outstanding: number;
  shortfall: number;
  shortfallStops: { stop: Stop; owed: number }[];
}

/** Cash on delivery: collected only counts what was actually handed over. */
export function codTotals(list: Stop[]): CodTotals {
  let collected = 0;
  let outstanding = 0;
  let shortfall = 0;
  const shortfallStops: { stop: Stop; owed: number }[] = [];

  for (const stop of list) {
    if (stop.status === "delivered") {
      collected += stop.codCollected;
      const owed = stop.codDue - stop.codCollected;
      if (owed > 0) {
        shortfall += owed;
        shortfallStops.push({ stop, owed });
      }
    } else {
      outstanding += stop.codDue;
    }
  }

  return { collected, outstanding, shortfall, shortfallStops };
}

export interface RouteMetrics {
  own: StopCount;
  manifest: StopCount;
  cod: CodTotals;
  next: ManifestEntry | null;
  position: string;
  handoverCount: number;
  handedOverCount: number;
}

export function routeMetrics(route: Route): RouteMetrics {
  const entries = manifest(route);
  const ownStopsList = ownStops(route);
  const handover = handedTo(route);
  const own = countStops(ownStopsList);
  const manifestCount = countStops(entries.map((e) => e.stop));
  const cod = codTotals(entries.map((e) => e.stop));
  const next = entries.find((e) => e.stop.status === "pending" || e.stop.status === "in_transit") ?? null;
  const handedOverCount = stops.filter((s) => s.handoverTo && s.routeId === route.id).length;

  let position: string;
  if (route.status === "completed") {
    const last = ownStopsList.filter((s) => s.deliveredAt).slice(-1)[0];
    position = last
      ? `Run complete ${last.deliveredAt} · ${own.delivered} of ${own.total} delivered`
      : `Run complete · ${own.delivered} of ${own.total} delivered`;
  } else if (route.breakdown) {
    position = `Vehicle stopped since ${route.breakdown.at} · ${handedOverCount} stops handed to ${routeCodeById(route.breakdown.reassignedToRouteId)}`;
  } else if (next && next.via === "handover") {
    position = `On the handover run · ${next.stop.area}, ${next.label} of ${handover.length}`;
  } else if (next) {
    const where = next.stop.status === "in_transit" ? "En route to" : "Next stop";
    position = `${where} ${next.stop.area} · stop ${next.label} of ${manifestCount.total}`;
  } else {
    position = "Finishing at the depot";
  }

  return {
    own,
    manifest: manifestCount,
    cod,
    next,
    position,
    handoverCount: handover.length,
    handedOverCount,
  };
}

/* ------------------------------------------------------------------ *
 * Exceptions — computed, never typed
 * ------------------------------------------------------------------ */

export interface ExceptionItem {
  id: string;
  kind: "breakdown" | "failed" | "cod";
  routeId: string;
  routeCode: string;
  title: string;
  detail: string;
  action: string;
}

export function exceptions(): ExceptionItem[] {
  const items: ExceptionItem[] = [];

  for (const route of routes) {
    if (!route.breakdown) continue;
    const b = route.breakdown;
    const open = countStops(ownStops(route)).open;
    const receiving = driverOf(b.reassignedToDriverId);
    items.push({
      id: `breakdown-${route.id}`,
      kind: "breakdown",
      routeId: route.id,
      routeCode: route.code,
      title: `Van stopped at ${b.at}`,
      detail: `${b.cause} at ${b.place}. ${open} open stop${open === 1 ? "" : "s"} handed to ${receiving.name} on ${routeCodeById(b.reassignedToRouteId)} at ${b.reassignedAt}.`,
      action: "Handover logged · receiver notified by the dispatcher",
    });
  }

  for (const stop of stops.filter((s) => s.status === "failed")) {
    const code = routeCodeOfStop(stop);
    items.push({
      id: `failed-${stop.id}`,
      kind: "failed",
      routeId: stop.routeId,
      routeCode: code,
      title: `Stop ${stop.n} failed — ${stop.failReason ?? "delivery failed"}`,
      detail: `Attempted at ${stop.failedAt ?? "—"}. ${stop.failNote ?? ""}`.trim(),
      action: stop.note ?? "Reschedule with the recipient",
    });
  }

  for (const { stop, owed } of codTotals(stops).shortfallStops) {
    const code = routeCodeOfStop(stop);
    items.push({
      id: `cod-${stop.id}`,
      kind: "cod",
      routeId: stop.routeId,
      routeCode: code,
      title: `COD shortfall on stop ${stop.n}`,
      detail: `${stop.recipient} signed for the parcel but paid ${naira(stop.codCollected)} against ${naira(stop.codDue)} due — ${naira(owed)} still outstanding.`,
      action: "Chase by transfer before the driver returns the float",
    });
  }

  return items;
}

/* ------------------------------------------------------------------ *
 * Drivers
 * ------------------------------------------------------------------ */

export type DriverState = "on_route" | "stopped" | "complete";

export interface DriverMetrics {
  driver: Driver;
  route: Route;
  state: DriverState;
  delivered: number;
  total: number;
  open: number;
  codHeld: number;
  position: string;
  handoverCount: number;
  handoverAt: string | null;
}

export function driverMetrics(driver: Driver): DriverMetrics {
  const route = routeOf(driver.routeId);
  const own = ownStops(route);
  const count = countStops(own);
  const cod = codTotals(own);
  const handover = handedTo(route);
  const handedAway = route.breakdown
    ? stops.filter((s) => s.handoverTo && s.routeId === route.id).length
    : 0;

  let state: DriverState = "on_route";
  if (route.status === "completed") state = "complete";
  else if (route.breakdown) state = "stopped";

  let position = routeMetrics(route).position;
  if (state === "complete") {
    const last = own.filter((s) => s.deliveredAt).slice(-1)[0];
    position = last ? `Route complete · last stop ${last.deliveredAt}` : "Route complete";
  } else if (state === "stopped" && route.breakdown) {
    position = `Stopped since ${route.breakdown.at} · ${handedAway} stops handed to ${routeCodeById(route.breakdown.reassignedToRouteId)}`;
  }

  return {
    driver,
    route,
    state,
    delivered: count.delivered,
    total: count.total,
    open: Math.max(0, count.open - handedAway) + handover.length,
    codHeld: cod.collected,
    position,
    handoverCount: handover.length,
    handoverAt: handover[0]?.handoverTo?.at ?? null,
  };
}

/* ------------------------------------------------------------------ *
 * Board
 * ------------------------------------------------------------------ */

export interface BoardEvent {
  id: string;
  time: string;
  routeCode: string;
  text: string;
  tone: string;
}

export function boardEvents(limit = 6): BoardEvent[] {
  const events: (BoardEvent & { minutes: number })[] = [];

  for (const stop of stops) {
    const code = routeCodeOfStop(stop);
    if (stop.status === "delivered" && stop.deliveredAt) {
      events.push({
        id: `d-${stop.id}`,
        time: stop.deliveredAt,
        minutes: minutesOf(stop.deliveredAt),
        routeCode: code,
        text: `Stop ${stop.n} delivered to ${stop.recipient} · ${podLabel(stop).toLowerCase()}`,
        tone: "delivered",
      });
    }
    if (stop.status === "failed" && stop.failedAt) {
      events.push({
        id: `f-${stop.id}`,
        time: stop.failedAt,
        minutes: minutesOf(stop.failedAt),
        routeCode: code,
        text: `Stop ${stop.n} failed — ${stop.failReason ?? "recipient unavailable"}`,
        tone: "failed",
      });
    }
  }

  for (const route of routes) {
    if (route.breakdown) {
      const handed = stops.filter((s) => s.handoverTo?.routeId === route.breakdown!.reassignedToRouteId);
      const target = driverOf(route.breakdown.reassignedToDriverId);
      events.push({
        id: `b-${route.id}`,
        time: route.breakdown.at,
        minutes: minutesOf(route.breakdown.at),
        routeCode: route.code,
        text: `Van stopped — ${route.breakdown.cause.toLowerCase()}`,
        tone: "failed",
      });
      events.push({
        id: `h-${route.id}`,
        time: route.breakdown.reassignedAt,
        minutes: minutesOf(route.breakdown.reassignedAt),
        routeCode: route.breakdown.reassignedToRouteId,
        text: `${handed.length} stop${handed.length === 1 ? "" : "s"} handed to ${target.name}`,
        tone: "transit",
      });
    }
  }

  return events
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, limit)
    .map(({ minutes: _minutes, ...rest }) => rest);
}

export function boardSummary() {
  const allStops = stops;
  const counts = countStops(allStops);
  const cod = codTotals(allStops);
  const inProgress = routes.filter((r) => r.status === "in_progress");
  const onException = routes.filter((r) => r.status === "exception");
  const completed = routes.filter((r) => r.status === "completed");
  const driverStates = drivers.map((d) => driverMetrics(d));
  const onRoad = driverStates.filter((d) => d.state === "on_route");
  const stopped = driverStates.filter((d) => d.state === "stopped");
  const finished = driverStates.filter((d) => d.state === "complete");
  const exceptionItems = exceptions();

  return {
    counts,
    cod,
    routes: { total: routes.length, inProgress, onException, completed },
    drivers: { total: drivers.length, onRoad, stopped, finished },
    exceptions: exceptionItems,
  };
}
