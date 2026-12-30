import Link from "next/link";
import { company, demoNow } from "@/data/dispatch";
import { boardEvents, boardSummary, naira, pct } from "@/lib/metrics";
import { RouteRow } from "@/components/RouteCard";
import { Stat } from "@/components/Status";
import { Icon } from "@/components/Icon";

function plural(n: number, one: string, many?: string) {
  return n === 1 ? one : many ?? `${one}s`;
}

const KIND_LABEL: Record<string, string> = {
  breakdown: "vehicle stopped",
  failed: "failed attempt",
  cod: "COD shortfall",
};

export default function BoardPage() {
  const b = boardSummary();
  const orderedRoutes = [...b.routes.onException, ...b.routes.inProgress, ...b.routes.completed];
  const exceptionKinds = Array.from(new Set(b.exceptions.map((e) => KIND_LABEL[e.kind]))).join(" · ");
  const events = boardEvents(6);

  return (
    <>
      <section className="hero">
        <div className="hero__head">
          <span className="eyebrow">
            Dispatch board · {demoNow.dateLabel} · {demoNow.timeLabel} WAT
          </span>
          <h1>
            {b.counts.delivered} of {b.counts.total} stops delivered
          </h1>
          <p className="hero__sub">
            {b.routes.inProgress.length} {plural(b.routes.inProgress.length, "route")} running,{" "}
            {b.routes.onException.length} on exception, {b.routes.completed.length} complete.{" "}
            {b.counts.open} {plural(b.counts.open, "stop")} still open — {b.counts.inTransit} loaded and
            moving, {b.counts.pending} waiting on the sheet, {b.counts.failed} failed. This is a snapshot,
            not a live board.
          </p>
        </div>

        <div className="hero__bar">
          <div
            className="progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={b.counts.total}
            aria-valuenow={b.counts.delivered}
            aria-label="Stops delivered today"
          >
            <span className="progress__fill" style={{ width: `${pct(b.counts.delivered, b.counts.total)}%` }} />
          </div>
          <span className="hero__pct">{pct(b.counts.delivered, b.counts.total)}%</span>
        </div>

        <p className="hero__stamp">
          Snapshot at {demoNow.timeLabel} {demoNow.tzLabel} · fixed demo clock
        </p>

        <div className="hero__aside">
          <div className="panel__head">
            <h2 className="panel__title">Cash on the road</h2>
            <span className="panel__sub">COD</span>
          </div>
          <div className="money">
            <span className="money__label">Collected &amp; signed for</span>
            <span className="money__value money__value--good">{naira(b.cod.collected)}</span>
          </div>
          <div className="money">
            <span className="money__label">Still inside open drops</span>
            <span className="money__value">{naira(b.cod.outstanding)}</span>
          </div>
          <div className="money">
            <span className="money__label">Short on the day</span>
            <span className={`money__value ${b.cod.shortfall > 0 ? "money__value--warn" : ""}`}>
              {naira(b.cod.shortfall)}
            </span>
          </div>
        </div>
      </section>

      <div className="stat-grid">
        <Stat
          label="Routes in progress"
          value={b.routes.inProgress.length}
          hint={`of ${b.routes.total} today · ${b.routes.onException.length} exception · ${b.routes.completed.length} complete`}
          tone="accent"
        />
        <Stat
          label="Stops delivered"
          value={`${b.counts.delivered}`}
          unit={`/ ${b.counts.total}`}
          hint={`${pct(b.counts.delivered, b.counts.total)}% of the run sheet`}
          tone="good"
        />
        <Stat
          label="Drivers on the road"
          value={b.drivers.onRoad.length}
          hint={`of ${b.drivers.total} drivers · ${b.drivers.stopped.length} stopped · ${b.drivers.finished.length} at depot`}
        />
        <Stat
          label="Exceptions to clear"
          value={b.exceptions.length}
          hint={exceptionKinds}
          tone="warn"
        />
      </div>

      <section className="section" aria-labelledby="attention">
        <div className="sec-head">
          <span className="sec-head__idx">01</span>
          <h2 id="attention">Needs attention</h2>
          <span className="sec-head__count">
            {b.exceptions.length} {plural(b.exceptions.length, "item")}
          </span>
        </div>

        <div className="stack">
          {b.exceptions.map((e) => (
            <article className="exception" key={e.id}>
              <div className="exception__top">
                <span className="exception__route">{e.routeCode}</span>
                <h3>{e.title}</h3>
              </div>
              <p>{e.detail}</p>
              <p className="exception__action">
                <strong>Next step ·</strong> {e.action}
              </p>
              <p style={{ marginTop: 8 }}>
                <Link className="back" href={`/routes/${e.routeId}`} style={{ margin: 0 }}>
                  Open {e.routeCode} <Icon name="chevron" size={13} />
                </Link>
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="routes-now">
        <div className="sec-head">
          <span className="sec-head__idx">02</span>
          <h2 id="routes-now">Routes now</h2>
          <span className="sec-head__count">
            {orderedRoutes.length} routes today
          </span>
        </div>

        <div className="stack">
          {orderedRoutes.map((r) => (
            <RouteRow route={r} key={r.id} />
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="cash">
        <div className="sec-head">
          <span className="sec-head__idx">03</span>
          <h2 id="cash">Cash &amp; activity</h2>
          <span className="sec-head__count">as at {demoNow.timeLabel}</span>
        </div>

        <div className="board-cols">
          <div className="panel">
            <div className="panel__head">
              <h3 className="panel__title">Latest activity</h3>
              <span className="panel__sub">{events.length} events</span>
            </div>
            <ul className="feed">
              {events.map((e) => (
                <li key={e.id}>
                  <span className="feed__time">{e.time}</span>
                  <span className="feed__text">
                    <span className={`feed__dot feed__dot--${e.tone}`} aria-hidden="true" />
                    <span className="feed__code">{e.routeCode}</span>
                    {e.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel">
            <div className="panel__head">
              <h3 className="panel__title">COD by the numbers</h3>
              <span className="panel__sub">{company.operator}</span>
            </div>
            <div className="money">
              <span className="money__label">Collected today</span>
              <span className="money__value money__value--big money__value--good">
                {naira(b.cod.collected)}
              </span>
            </div>
            <div className="money">
              <span className="money__label">Owed by open drops</span>
              <span className="money__value money__value--big">{naira(b.cod.outstanding)}</span>
            </div>
            <div className="money">
              <span className="money__label">Shortfall, signed but unpaid</span>
              <span className={`money__value ${b.cod.shortfall > 0 ? "money__value--warn" : ""}`}>
                {naira(b.cod.shortfall)}
              </span>
            </div>
            <p className="map__note">
              Collected means cash or transfer received and recorded at the door. Outstanding means the
              parcel has not closed yet, so the money is still on the truck.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
