import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { routes, type Stop } from "@/data/dispatch";
import {
  codTotals,
  countStops,
  driverForRoute,
  driverOf,
  handedTo,
  naira,
  ownStops,
  podLabel,
  pct,
  routeCodeById,
  routeMetrics,
} from "@/lib/metrics";
import { MapSchematic } from "@/components/MapSchematic";
import { Progress, RouteStatusPill, StatusPill } from "@/components/Status";
import { Icon } from "@/components/Icon";

export function generateStaticParams() {
  return routes.map((route) => ({ id: route.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const route = routes.find((r) => r.id === id);
  return { title: route ? `${route.code} · ${route.corridor}` : "Route" };
}

function StopRow({
  stop,
  label,
  direction,
}: {
  stop: Stop;
  label: string;
  direction?: "in" | "out";
}) {
  const handover = Boolean(direction);
  return (
    <li className={`stop ${handover ? "stop--handover" : ""}`}>
      <span className={`stop__num stop__num--${stop.status} ${handover ? "stop__num--handover" : ""}`}>
        {label}
      </span>
      <div className="stop__body">
        <div className="stop__top">
          <span className="stop__name">
            {stop.recipient}
            {direction ? (
              <span className="tag tag--orange" style={{ marginLeft: 6 }}>
                {direction === "out" ? "Handed over" : "Received"}
              </span>
            ) : null}
          </span>
          <StatusPill status={stop.status} />
        </div>
        <p className="stop__addr">
          {stop.area} <span>· {stop.address}</span>
        </p>
        <div className="stop__meta">
          <span>Window {stop.window}</span>
          <span>{stop.phone}</span>
          <span>{stop.codDue > 0 ? `COD ${naira(stop.codDue)}` : "Prepaid"}</span>
        </div>

        {stop.status === "delivered" ? (
          <p className="stop__pod">
            Delivered {stop.deliveredAt} · {podLabel(stop)}
            {stop.codCollected > 0 ? ` · cash ${naira(stop.codCollected)}` : ""}
            {stop.codDue > 0 && stop.codCollected < stop.codDue
              ? ` · ${naira(stop.codDue - stop.codCollected)} still owed`
              : ""}
          </p>
        ) : null}

        {stop.status === "failed" ? (
          <p className="stop__fail">
            Failed {stop.failedAt} — {stop.failReason}. {stop.failNote}
          </p>
        ) : null}

        {direction && stop.handoverTo ? (
          <p className="stop__handover">
            <Icon name="pin" size={12} />
            {direction === "out"
              ? `Handed to ${driverOf(stop.handoverTo.driverId).name} on ${routeCodeById(stop.handoverTo.routeId)} at ${stop.handoverTo.at}`
              : `Handed from ${routeCodeById(stop.routeId)} at ${stop.handoverTo.at}`}
          </p>
        ) : null}

        {stop.note ? <p className="stop__note">{stop.note}</p> : null}
      </div>
    </li>
  );
}

export default async function RouteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const route = routes.find((r) => r.id === id);
  if (!route) notFound();

  const m = routeMetrics(route);
  const driver = driverForRoute(route);
  const own = ownStops(route);
  const handed = handedTo(route);
  const ownCount = countStops(own);
  const handedAway = own.filter((s) => s.handoverTo);
  const cod = codTotals([...own, ...handed]);

  const podPhoto = own.filter((s) => s.status === "delivered" && s.pod === "photo+signature").length;
  const podSignature = own.filter((s) => s.status === "delivered" && s.pod === "signature").length;
  const podMissing = own.filter((s) => s.status === "delivered" && (!s.pod || s.pod === "none")).length;
  const notYet = own.filter((s) => s.status !== "delivered").length;

  return (
    <>
      <Link className="back" href="/routes">
        <Icon name="back" size={14} /> All routes
      </Link>

      <section className="route-head">
        <div className="route-head__top">
          <span className="route-code">{route.code}</span>
          <RouteStatusPill status={route.status} />
          {m.handoverCount > 0 ? (
            <span className="tag tag--orange">+{m.handoverCount} handover stops</span>
          ) : null}
        </div>

        <h1>{route.corridor}</h1>

        <div className="route-head__meta">
          <span>Started {route.startedAt}</span>
          <span>{route.plannedKm} km planned</span>
          <span>
            {m.manifest.delivered}/{m.manifest.total} delivered
          </span>
          {handedAway.length > 0 ? <span>{handedAway.length} handed over</span> : null}
          {handed.length > 0 ? <span>{handed.length} received</span> : null}
          <span>{route.area}</span>
        </div>

        <div className="route-head__bar">
          <Progress
            value={m.manifest.delivered}
            total={m.manifest.total}
            tone={route.status === "exception" ? "orange" : "cobalt"}
            label={`${route.code}: ${m.manifest.delivered} of ${m.manifest.total} stops delivered`}
          />
          <span className="hero__pct">
            {m.manifest.delivered}/{m.manifest.total} · {pct(m.manifest.delivered, m.manifest.total)}%
          </span>
        </div>

        <div className="driver-mini">
          <span className="driver-mini__avatar" aria-hidden="true">
            {driver.name
              .split(" ")
              .map((part) => part[0])
              .join("")}
          </span>
          <span className="driver-mini__body">
            <span className="driver-mini__name">{driver.name}</span>
            <span className="driver-mini__meta">
              {driver.vehicle} · {driver.plate} · {driver.phone}
            </span>
          </span>
        </div>
      </section>

      {route.breakdown ? (
        <section className="section" aria-labelledby="breakdown">
          <div className="sec-head">
            <span className="sec-head__idx">!</span>
            <h2 id="breakdown">Vehicle breakdown &amp; reassignment</h2>
            <span className="sec-head__count">at {route.breakdown.at}</span>
          </div>

          <article className="exception">
            <div className="exception__top">
              <span className="exception__route">{route.breakdown.vehicle}</span>
              <h3>
                Van stopped at {route.breakdown.place} — {route.breakdown.cause.toLowerCase()}
              </h3>
            </div>
            <p>
              {route.breakdown.note} {handedAway.length} open{" "}
              {handedAway.length === 1 ? "stop was" : "stops were"} re-planned onto{" "}
              {driverOf(route.breakdown.reassignedToDriverId).name}’s run (
              {routeCodeById(route.breakdown.reassignedToRouteId)}) at {route.breakdown.reassignedAt}.
            </p>
            <p className="exception__action">
              <strong>Where they are now ·</strong> the {handedAway.length} handed-over{" "}
              {handedAway.length === 1 ? "stop is" : "stops are"} still listed below under their original
              numbers, and {handedAway.length === 1 ? "reappears" : "reappear"} as H1–H{handedAway.length} on{" "}
              {routeCodeById(route.breakdown.reassignedToRouteId)}’s sheet. Counted once, in every total.
            </p>
          </article>
        </section>
      ) : null}

      <section className="section" aria-labelledby="map">
        <div className="sec-head">
          <span className="sec-head__idx">01</span>
          <h2 id="map">Schematic map</h2>
          <span className="sec-head__count">{ownCount.total} numbered stops</span>
        </div>

        <div className="map-card">
          <div className="map-card__head">
            <h3 className="map-card__title">{route.code} · day run</h3>
            <span className="map-card__badge">Not to scale · no geocoding</span>
          </div>
          <MapSchematic route={route} />
        </div>

        {handed.length > 0 ? (
          <div className="map-card" style={{ marginTop: 10 }}>
            <div className="map-card__head">
              <h3 className="map-card__title">Handover leg</h3>
              <span className="map-card__badge">
                {routeCodeById(handed[0].routeId)} → {route.code} · {handed.length} stops · received{" "}
                {handed[0].handoverTo?.at}
              </span>
            </div>
            <MapSchematic route={route} variant="handover" />
          </div>
        ) : null}
      </section>

      <section className="section" aria-labelledby="stops">
        <div className="sec-head">
          <span className="sec-head__idx">02</span>
          <h2 id="stops">Stop sheet</h2>
          <span className="sec-head__count">
            {m.manifest.total} {m.manifest.total === 1 ? "stop" : "stops"}
          </span>
        </div>

        <ol className="stops">
          {own.map((stop) => (
            <StopRow
              key={stop.id}
              stop={stop}
              label={String(stop.n)}
              direction={stop.handoverTo ? "out" : undefined}
            />
          ))}
        </ol>

        {handed.length > 0 ? (
          <>
            <div className="group-head">
              <h3>Handover · received at {handed[0].handoverTo?.at}</h3>
              <span>
                {handed.length} {handed.length === 1 ? "stop" : "stops"} from{" "}
                {routeCodeById(handed[0].routeId)}
              </span>
            </div>
            <ol className="stops">
              {handed.map((stop, i) => (
                <StopRow key={stop.id} stop={stop} label={`H${i + 1}`} direction="in" />
              ))}
            </ol>
          </>
        ) : null}
      </section>

      <section className="section" aria-labelledby="pod">
        <div className="sec-head">
          <span className="sec-head__idx">03</span>
          <h2 id="pod">Proof of delivery &amp; cash</h2>
          <span className="sec-head__count">this route</span>
        </div>

        <div className="board-cols">
          <div className="panel">
            <div className="panel__head">
              <h3 className="panel__title">Proof of delivery</h3>
              <span className="panel__sub">
                {ownCount.delivered} of {ownCount.total} delivered
              </span>
            </div>
            <div className="money">
              <span className="money__label">Photo + signature</span>
              <span className="money__value">{podPhoto}</span>
            </div>
            <div className="money">
              <span className="money__label">Signature only</span>
              <span className="money__value">{podSignature}</span>
            </div>
            <div className="money">
              <span className="money__label">Signed, proof not captured</span>
              <span className="money__value">{podMissing}</span>
            </div>
            <div className="money">
              <span className="money__label">Not delivered yet</span>
              <span className="money__value">{notYet}</span>
            </div>
            <p className="map__note">
              Proof of delivery is a label on invented records. Nothing was photographed, nothing was
              signed — see the about page.
            </p>
          </div>

          <div className="panel">
            <div className="panel__head">
              <h3 className="panel__title">Cash on delivery</h3>
              <span className="panel__sub">
                {ownCount.total}
                {handed.length ? ` + ${handed.length}` : ""} stops
              </span>
            </div>
            <div className="money">
              <span className="money__label">Collected</span>
              <span className="money__value money__value--big money__value--good">
                {naira(cod.collected)}
              </span>
            </div>
            <div className="money">
              <span className="money__label">Still to collect</span>
              <span className="money__value money__value--big">{naira(cod.outstanding)}</span>
            </div>
            <div className="money">
              <span className="money__label">Signed but short</span>
              <span className={`money__value ${cod.shortfall > 0 ? "money__value--warn" : ""}`}>
                {naira(cod.shortfall)}
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
