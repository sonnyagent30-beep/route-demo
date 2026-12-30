import Link from "next/link";
import type { Route } from "@/data/dispatch";
import { driverForRoute, routeMetrics } from "@/lib/metrics";
import { Progress, RouteStatusPill } from "@/components/Status";
import { Icon } from "@/components/Icon";

export function RouteCard({ route }: { route: Route }) {
  const m = routeMetrics(route);
  const driver = driverForRoute(route);

  return (
    <Link className={`route-card route-card--${route.status}`} href={`/routes/${route.id}`}>
      <div className="route-card__top">
        <span className="route-code">{route.code}</span>
        {m.handoverCount > 0 ? <span className="tag tag--orange">+{m.handoverCount} handover</span> : null}
        <RouteStatusPill status={route.status} />
      </div>

      <h3 className="route-card__title">{route.corridor}</h3>
      <p className="route-card__pos">{m.position}</p>

      <div className="route-card__bar">
        <Progress
          value={m.manifest.delivered}
          total={m.manifest.total}
          tone={route.status === "exception" ? "orange" : "cobalt"}
          label={`${route.code}: ${m.manifest.delivered} of ${m.manifest.total} stops delivered`}
        />
        <span className="route-card__count mono">
          {m.manifest.delivered}/{m.manifest.total}
        </span>
      </div>

      <div className="route-card__foot">
        <span className="route-card__driver">{driver.name}</span>
        <span className="mono route-card__meta">
          {route.startedAt} start · {route.plannedKm} km
        </span>
        <span className="route-card__chev" aria-hidden="true">
          <Icon name="chevron" size={16} />
        </span>
      </div>
    </Link>
  );
}

export function RouteRow({ route }: { route: Route }) {
  const m = routeMetrics(route);
  const driver = driverForRoute(route);

  return (
    <Link className={`route-row route-row--${route.status}`} href={`/routes/${route.id}`}>
      <span className="route-row__code mono">{route.code}</span>
      <span className="route-row__body">
        <span className="route-row__corridor">{route.corridor}</span>
        <span className="route-row__pos">{m.position}</span>
        <span className="route-row__bar">
          <Progress
            value={m.manifest.delivered}
            total={m.manifest.total}
            tone={route.status === "exception" ? "orange" : "cobalt"}
            label={`${route.code}: ${m.manifest.delivered} of ${m.manifest.total} stops delivered`}
          />
        </span>
      </span>
      <span className="route-row__right">
        <RouteStatusPill status={route.status} />
        <span className="route-row__count mono">
          {m.manifest.delivered}/{m.manifest.total}
        </span>
        <span className="route-row__driver">{driver.name.split(" ")[0]}</span>
      </span>
    </Link>
  );
}
