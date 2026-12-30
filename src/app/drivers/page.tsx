import type { Metadata } from "next";
import Link from "next/link";
import { company, demoNow, drivers } from "@/data/dispatch";
import { driverMetrics, naira } from "@/lib/metrics";
import { Progress } from "@/components/Status";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = {
  title: "Drivers",
};

export default function DriversPage() {
  const rows = drivers.map((driver) => driverMetrics(driver));
  const onRoad = rows.filter((r) => r.state === "on_route");
  const stopped = rows.filter((r) => r.state === "stopped");
  const complete = rows.filter((r) => r.state === "complete");

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Roster · {drivers.length} drivers</span>
        <h1>Drivers today</h1>
        <p>
          {onRoad.length} on the road, {stopped.length} stopped with a vehicle fault, {complete.length} back
          at the depot. Vehicle, phone and today’s completions for each — all invented for the demo.
        </p>
      </div>

      <section className="section" aria-labelledby="roster">
        <div className="sec-head">
          <span className="sec-head__idx">01</span>
          <h2 id="roster">Roster</h2>
          <span className="sec-head__count">
            {company.hub} · {demoNow.timeLabel}
          </span>
        </div>

        <div className="driver-grid">
          {rows.map(({ driver, route, state, delivered, total, open, codHeld, position, handoverCount, handoverAt }) => (
            <article
              className={`driver-card driver-card--${state === "stopped" ? "stopped" : state === "complete" ? "complete" : "active"}`}
              key={driver.id}
            >
              <div className="driver-card__top">
                <div>
                  <h3 className="driver-card__name">{driver.name}</h3>
                  <span className="driver-card__phone">{driver.phone}</span>
                </div>
                <span className={`pill pill--${state === "stopped" ? "failed" : state === "complete" ? "delivered" : "transit"}`}>
                  <span className="pill__dot" aria-hidden="true" />
                  {state === "stopped" ? "Vehicle stopped" : state === "complete" ? "Back at depot" : "On the road"}
                </span>
              </div>

              <div className="driver-card__vehicle">
                <span>{driver.vehicle}</span>
                <span className="plate">{driver.plate}</span>
                <span className="tag">{driver.hoursOnShift}</span>
              </div>

              <div className="driver-card__route">
                <span>Today</span>
                <Link href={`/routes/${route.id}`}>{route.code}</Link>
                <span>{route.corridor}</span>
              </div>

              <div className="route-card__bar" style={{ marginTop: 10 }}>
                <Progress
                  value={delivered}
                  total={total}
                  tone={state === "stopped" ? "orange" : "cobalt"}
                  label={`${driver.name}: ${delivered} of ${total} stops delivered`}
                />
              </div>

              <div className="driver-card__stats">
                <div className="driver-card__stat">
                  <b>
                    {delivered}/{total}
                  </b>
                  <span>Delivered</span>
                </div>
                <div className="driver-card__stat">
                  <b>{open}</b>
                  <span>Open stops</span>
                </div>
                <div className="driver-card__stat">
                  <b>{naira(codHeld)}</b>
                  <span>Cash held</span>
                </div>
              </div>

              <p className="driver-card__note">
                {handoverCount > 0
                  ? `Took over ${handoverCount} open stop${handoverCount === 1 ? "" : "s"} at ${handoverAt ?? "—"} · `
                  : ""}
                {position}
              </p>
              {driver.footnote ? <p className="driver-card__note">{driver.footnote}</p> : null}
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="how">
        <div className="sec-head">
          <span className="sec-head__idx">02</span>
          <h2 id="how">How driver status is worked out</h2>
        </div>
        <div className="panel">
          <p className="map__note" style={{ marginTop: 0 }}>
            A driver is <strong>on the road</strong> while their route is in progress,{" "}
            <strong>vehicle stopped</strong> if their route carries a breakdown exception, and{" "}
            <strong>back at depot</strong> once the route is complete. The counts above come from those
            states, not from anything typed by hand.
          </p>
          <p className="map__note" style={{ marginBottom: 0 }}>
            There is no driver app in this prototype: nothing here is sent to a phone, and no location is
            tracked. Tap a route code to see the sheet that state was derived from.
          </p>
        </div>
      </section>

      <p style={{ marginTop: 16 }}>
        <Link className="back" href="/">
          <Icon name="back" size={14} /> Back to the board
        </Link>
      </p>
    </>
  );
}
