import type { Route, Stop } from "@/data/dispatch";
import { handedTo, ownStops, routeCodeById } from "@/lib/metrics";

const FILL: Record<Stop["status"], string> = {
  delivered: "#0E7A4A",
  in_transit: "#1B3FE0",
  pending: "#FFFFFF",
  failed: "#C9321C",
};

const STROKE: Record<Stop["status"], string> = {
  delivered: "#0E7A4A",
  in_transit: "#1B3FE0",
  pending: "#9AA5B1",
  failed: "#C9321C",
};

function points(list: { x: number; y: number }[]): string {
  return list.map((p) => `${p.x},${p.y}`).join(" ");
}

/**
 * A hand-drawn schematic, not a map. It has no tiles, no geocoding and no
 * geography: each route is a fixed diagram of numbered stops in sequence.
 */
export function MapSchematic({ route, variant = "main" }: { route: Route; variant?: "main" | "handover" }) {
  const isHandover = variant === "handover";
  const own = ownStops(route);
  const handed = handedTo(route);
  const driven: Stop[] = isHandover ? handed : own;

  if (driven.length === 0) {
    return <div className="map-empty">No stops to draw.</div>;
  }

  const lastDelivered = [...driven].reverse().find((s) => s.status === "delivered");
  const solidIdx = lastDelivered ? driven.findIndex((s) => s.id === lastDelivered.id) : -1;
  const solidPart = solidIdx >= 0 ? driven.slice(0, solidIdx + 1) : [];
  const restPart = solidIdx >= 0 ? driven.slice(solidIdx) : driven;

  const xs = driven.map((s) => s.x);
  const ys = driven.map((s) => s.y);
  const padX = 56;
  const padTop = 46;
  const padBottom = 44;
  const x0 = Math.min(...xs) - padX;
  const y0 = Math.min(...ys) - padTop;
  const w = Math.max(...xs) - Math.min(...xs) + padX * 2;
  const h = Math.max(...ys) - Math.min(...ys) + padTop + padBottom;

  const grid: string[] = [];
  for (let gx = Math.floor(x0 / 24) * 24; gx <= x0 + w; gx += 24) {
    grid.push(`M${gx},${y0}V${y0 + h}`);
  }
  for (let gy = Math.floor(y0 / 24) * 24; gy <= y0 + h; gy += 24) {
    grid.push(`M${x0},${gy}H${x0 + w}`);
  }

  const first = driven[0];
  const last = driven[driven.length - 1];
  const breakdown = isHandover ? undefined : route.breakdown;
  const callout = breakdown
    ? {
        w: 136,
        x: Math.min(Math.max(breakdown.point.x - 30, x0 + 8), x0 + w - 144),
        y: Math.min(breakdown.point.y + 36, y0 + h - 40),
      }
    : { w: 0, x: 0, y: 0 };

  const legendOrder: Stop["status"][] = ["delivered", "in_transit", "pending", "failed"];
  const presentStatuses = legendOrder
    .filter((s) => driven.some((stop) => stop.status === s))
    // A pending stop that has been handed over is drawn as a handover marker,
    // so "Pending" would describe nothing on the map.
    .filter(
      (s) =>
        !(
          s === "pending" &&
          driven.filter((stop) => stop.status === "pending").every((stop) => stop.handoverTo)
        )
    );
  const anyHandover = isHandover || handed.length > 0 || driven.some((stop) => stop.handoverTo);
  const undriven =
    !isHandover && restPart.length > 1 && !restPart.every((stop) => stop.handoverTo);

  return (
    <div className="map">
      <svg
        viewBox={`${x0} ${y0} ${w} ${h}`}
        role="img"
        aria-label={`${isHandover ? "Handover leg" : "Schematic route"} of ${route.code}, ${route.corridor}, with ${driven.length} numbered stops`}
        className="map__svg"
      >
        <rect x={x0} y={y0} width={w} height={h} fill="#FBFCFD" />
        <path d={grid.join(" ")} stroke="#E4E9EE" strokeWidth="1" fill="none" />

        {/* pre-delivery legs */}
        {solidPart.length > 1 ? (
          <polyline
            points={points(solidPart)}
            fill="none"
            stroke="#1B3FE0"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {/* remaining legs, dashed: not yet driven */}
        {restPart.length > 1 ? (
          <polyline
            points={points(restPart)}
            fill="none"
            stroke={isHandover || restPart.some((s) => s.handoverTo) ? "#F2531F" : "#AEB8C2"}
            strokeWidth="2.2"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {/* handover annotation: points at the leg without drawing geography across the map */}
        {!isHandover && handed.length > 0 && last ? (
          <g>
            <rect
              x={last.x - 124}
              y={last.y + 22}
              width="132"
              height="20"
              rx="4"
              fill="#FFF3EC"
              stroke="#F2531F"
              strokeWidth="1.2"
            />
            <text
              x={last.x - 116}
              y={last.y + 35.5}
              fontSize="9"
              fontWeight="700"
              fill="#C1440F"
              className="map__mono"
            >
              +{handed.length} HANDOVER · EJIRIN
            </text>
          </g>
        ) : null}

        {breakdown ? (
          <g>
            <circle cx={breakdown.point.x} cy={breakdown.point.y} r="15" fill="#F2531F" opacity="0.16" />
            <circle cx={breakdown.point.x} cy={breakdown.point.y} r="8" fill="#F2531F" stroke="#FFFFFF" strokeWidth="2" />
            <text
              x={breakdown.point.x}
              y={breakdown.point.y + 3.6}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#FFFFFF"
              className="map__mono"
            >
              !
            </text>
          </g>
        ) : null}

        {driven.map((stop, i) => {
          const label = isHandover ? `H${i + 1}` : String(stop.n);
          const isHandoverStop = isHandover || Boolean(stop.handoverTo);
          return (
            <g key={stop.id}>
              <circle
                cx={stop.x}
                cy={stop.y}
                r="11"
                fill={isHandoverStop ? "#FFF3EC" : FILL[stop.status]}
                stroke={isHandoverStop ? "#F2531F" : STROKE[stop.status]}
                strokeWidth={isHandoverStop ? 2 : 1.6}
                strokeDasharray={isHandoverStop ? "3 3" : undefined}
              />
              <text
                x={stop.x}
                y={stop.y + 3.8}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={isHandoverStop ? "#C1440F" : stop.status === "pending" ? "#33404D" : "#FFFFFF"}
                className="map__mono"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* start / finish area labels, anchored inward so nothing is clipped */}
        {isHandover ? (
          <text
            x={first.x - 10}
            y={first.y + 30}
            textAnchor="start"
            fontSize="10"
            fill="#4A5663"
            className="map__mono map__label"
          >
            {first.area}
          </text>
        ) : (
          <>
            <text
              x={first.x - 10}
              y={first.y + 30}
              textAnchor="start"
              fontSize="10"
              fill="#4A5663"
              className="map__mono map__label"
            >
              {first.area}
            </text>
          </>
        )}

        {breakdown ? (
          <g>
            <line
              x1={breakdown.point.x}
              y1={breakdown.point.y + 12}
              x2={callout.x + 14}
              y2={callout.y}
              stroke="#F2531F"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
            <rect
              x={callout.x}
              y={callout.y}
              width={callout.w}
              height="32"
              rx="4"
              fill="#FFF3EC"
              stroke="#F2531F"
              strokeWidth="1.2"
            />
            <text
              x={callout.x + 8}
              y={callout.y + 13}
              fontSize="9.5"
              fontWeight="700"
              fill="#C1440F"
              className="map__mono"
            >
              VAN STOPPED {breakdown.at}
            </text>
            <text
              x={callout.x + 8}
              y={callout.y + 24}
              fontSize="9"
              fill="#8A4B2E"
              className="map__mono"
            >
              {breakdown.cause}
            </text>
          </g>
        ) : null}

        {isHandover && handed.length > 0 ? (
          <g>
            <rect x={x0 + 8} y={y0 + 8} width="104" height="20" rx="4" fill="#FFF3EC" stroke="#F2531F" strokeWidth="1.2" />
            <text x={x0 + 16} y={y0 + 21.5} fontSize="9.5" fontWeight="700" fill="#C1440F" className="map__mono">
              FROM {routeCodeById(handed[0].routeId)}
            </text>
          </g>
        ) : null}
      </svg>

      <div className="map__legend">
        {presentStatuses.map((status) => (
          <span className="map__key" key={status}>
            <span className={`map__swatch map__swatch--${status === "in_transit" ? "transit" : status}`} />
            {status === "in_transit" ? "In transit" : status[0].toUpperCase() + status.slice(1)}
          </span>
        ))}
        {anyHandover ? (
          <span className="map__key">
            <span className="map__swatch map__swatch--handover" /> Handed over
          </span>
        ) : null}
        {undriven ? (
          <span className="map__key">
            <span className="map__swatch map__swatch--dashed" /> Not yet driven
          </span>
        ) : null}
      </div>
      <p className="map__note">
        Schematic only — positions are drawn by hand and are not geographic. No tiles, no GPS, no map
        provider.
      </p>
    </div>
  );
}
