import type { Metadata } from "next";
import { company, demoNow, drivers, routes, stops } from "@/data/dispatch";
import { countStops, driverOf, naira, routeOf } from "@/lib/metrics";

export const metadata: Metadata = {
  title: "About this demo",
};

export default function AboutPage() {
  const counts = countStops(stops);
  const breakdownRoute = routes.find((r) => r.breakdown);
  const breakdownDriver = breakdownRoute ? driverOf(breakdownRoute.driverId) : null;
  const receiver = breakdownRoute ? driverOf(breakdownRoute.breakdown!.reassignedToDriverId) : null;
  const handed = stops.filter((s) => s.handoverTo).length;
  const shortfallStop = stops.find((s) => s.status === "delivered" && s.codDue > s.codCollected);
  const failedStop = stops.find((s) => s.status === "failed");

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">About · the honesty page</span>
        <h1>What this is, and what it is not</h1>
        <p>
          Route is a front-end concept of a last-mile delivery dispatch tool, built as a portfolio piece.
          It is designed to be held in one hand by a dispatcher and glanced at on a phone mount by a driver.
          Everything in it is a prototype.
        </p>
      </div>

      <div className="callout" style={{ marginTop: 16 }}>
        <p>
          <strong>{company.operator} is a fictional company.</strong> No vehicle, driver, recipient, phone
          number, order, route or amount anywhere in this app is real, and nothing here is connected to a
          courier network, a map provider or a payment system.
        </p>
      </div>

      <section className="prose">
        <h2>What it is</h2>
        <p>
          A five-screen, mobile-first interface for running a day of deliveries: a dispatch board, a route
          list, a stop sheet with a hand-drawn schematic map, a driver roster, and this page. It is built
          with Next.js and exported as static HTML, so it runs with no server, no database and no API keys.
        </p>
        <p>
          The numbers are the point. Every count, percentage, total and summary sentence on every screen is
          computed from the same arrays in <span className="mono">src/data/dispatch.ts</span> — not typed
          into the copy. Right now the app is holding {counts.delivered} delivered stops out of{" "}
          {counts.total} planned across {routes.length} routes and {drivers.length} drivers. Change a stop’s
          status in that file and rebuild, and the board, the route list and the driver cards all move
          together.
        </p>

        <h2>What is deliberately absent</h2>
        <ul className="about-list">
          <li>
            <b>No database</b>
            All records are typed constants in one TypeScript file. Nothing is saved, and nothing you do on
            the page changes a stored record.
          </li>
          <li>
            <b>No real map or geocoding</b>
            The map is a schematic drawn by hand: numbered stops on a line, not a geographic view. There are
            no tiles, no map provider, no GPS feed and no API key. “Ikeja → Magodo” is a label on a diagram.
          </li>
          <li>
            <b>No driver app</b>
            There is nothing for a driver to install or open. Phones on the driver page are plain text, not
            dialable, and no journey is being recorded.
          </li>
          <li>
            <b>No real proof-of-delivery capture</b>
            “Photo + signature”, “signature only” and “not captured” are labels attached to invented stops.
            No camera is called, no image is stored, no signature is taken, and no delivery actually
            happened.
          </li>
          <li>
            <b>No SMS or WhatsApp</b>
            Nothing is sent to a recipient. No notification, reminder, OTP or reschedule message exists.
          </li>
          <li>
            <b>No live tracking</b>
            The clock is frozen at {demoNow.timeLabel} {demoNow.tzLabel} on {demoNow.dateLabel}. Positions,
            ETAs and “minutes ago” labels are fixed at that instant; the page does not tick.
          </li>
          <li>
            <b>No courier API integration</b>
            No orders are imported, no webhooks are received, no third-party courier is queried or quoted.
            There are no real performance metrics for any real logistics company on this site.
          </li>
          <li>
            <b>No authentication, roles or permissions</b>
            There is no sign-in, no account, no dispatcher/driver separation and no audit trail.
          </li>
          <li>
            <b>No editing or back end</b>
            The only interaction is navigation and one client-side filter on the routes list. You cannot
            create a route, move a stop, reassign a driver or collect cash.
          </li>
        </ul>

        <h2>The operational story it follows</h2>
        {breakdownRoute && breakdownDriver && receiver ? (
          <p>
            {breakdownDriver.name} set off on {breakdownRoute.code} at {breakdownRoute.startedAt} with{" "}
            {breakdownRoute.stops.length} stops. At {breakdownRoute.breakdown!.at} the{" "}
            {breakdownRoute.breakdown!.vehicle.toLowerCase()} stopped with a{" "}
            {breakdownRoute.breakdown!.cause.toLowerCase()}. The {handed} open stops were re-planned onto{" "}
            {receiver.name} on {routeOf(breakdownRoute.breakdown!.reassignedToRouteId).code} at{" "}
            {breakdownRoute.breakdown!.reassignedAt}; they stay visible on the original sheet for the record
            and reappear as H1–H{handed} on the receiving route. The board, the route page and the driver
            roster all read the same event.
          </p>
        ) : null}
        {failedStop ? (
          <p>
            One attempt failed — {failedStop.recipient} was not available at {failedStop.failedAt}, the
            neighbour refused to sign, and the parcel stays with the driver. A second visit is offered for
            Saturday morning.
          </p>
        ) : null}
        {shortfallStop ? (
          <p>
            And there is a cash problem: {shortfallStop.recipient} signed for the parcel but paid{" "}
            {naira(shortfallStop.codCollected)} against {naira(shortfallStop.codDue)} due, leaving{" "}
            {naira(shortfallStop.codDue - shortfallStop.codCollected)} outstanding. The delivery counts as
            delivered; the money does not.
          </p>
        ) : null}

        <h2>How the figures are kept honest</h2>
        <p>
          Screens do not hold numbers. They call small selectors — stop counts, delivery percentages, cash
          collected and outstanding, driver state — that read the arrays. The prototype strip on every page
          and the footer repeat the same rule: nothing here happened, and nothing here was measured.
        </p>
        <p>
          The demo clock is a single constant. Delivery times, driver positions, “13 minutes ago” labels and
          the cash totals are all computed against it, so the story cannot drift into contradiction the way
          a hand-written dashboard can.
        </p>

        <h2>The five screens</h2>
        <ul>
          <li>
            <strong>Board</strong> — today’s dispatch: routes running, deliveries done against plan, drivers
            on the road, exceptions needing a decision.
          </li>
          <li>
            <strong>Routes</strong> — the day’s run sheets with stops delivered, current position and status.
          </li>
          <li>
            <strong>Route detail</strong> — the schematic map with numbered stops, the stop list with
            recipient, window, cash and proof-of-delivery state, plus any handover.
          </li>
          <li>
            <strong>Drivers</strong> — vehicle, plate, phone, route today, completions and cash held.
          </li>
          <li>
            <strong>About</strong> — this page.
          </li>
        </ul>

        <h2>Credits and disclaimer</h2>
        <p>
          Design and front-end build: a portfolio project. Typefaces are Archivo and IBM Plex Mono, both
          served by the build. The company, its people, plates, phone numbers and amounts are invented;
          resemblance to any real operator is coincidental. This site is not affiliated with, endorsed by
          or connected to any courier, logistics company or mapping service, and it is marked{" "}
          <span className="mono">noindex</span> so it does not compete in search results with real
          businesses.
        </p>
      </section>
    </>
  );
}
