"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { demoNow, company } from "@/data/dispatch";
import { Icon } from "@/components/Icon";

const tabs = [
  { href: "/", label: "Board", icon: "board" },
  { href: "/routes", label: "Routes", icon: "routes" },
  { href: "/drivers", label: "Drivers", icon: "drivers" },
  { href: "/about", label: "About", icon: "about" },
];

function useActive() {
  const pathname = usePathname() ?? "/";
  return (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
}

export function PrototypeStrip() {
  return (
    <div className="proto-strip">
      <p className="proto-strip__inner">
        <strong className="proto-strip__tag">PROTOTYPE —</strong>
        <span className="proto-strip__text">
          {" "}
          a front-end concept of the dispatch tool. No vehicles, no drivers, no database. Every route, stop
          and delivery is invented.
        </span>
      </p>
    </div>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  const isActive = useActive();

  return (
    <>
      <PrototypeStrip />

      <header className="appbar">
        <div className="appbar__inner">
          <Link className="brand" href="/" aria-label={`${company.product} dispatch board`}>
            <span className="brand__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2.1">
                <path d="M4 19c0-6 4-6 8-6s8-1 8-6" strokeLinecap="round" />
                <circle cx="4" cy="19" r="1.7" fill="currentColor" stroke="none" />
                <circle cx="20" cy="7" r="1.7" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="brand__type">
              <span className="brand__name">{company.product}</span>
              <span className="brand__sub">{company.operator}</span>
            </span>
          </Link>

          <nav className="tabs" aria-label="Sections">
            {tabs.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className={`tabs__link ${isActive(t.href) ? "is-active" : ""}`}
                aria-current={isActive(t.href) ? "page" : undefined}
              >
                <Icon name={t.icon} size={17} />
                {t.label}
              </Link>
            ))}
          </nav>

          <div className="appbar__meta">
            <span className="clock" title="Fixed demo clock — the whole prototype is frozen at this moment">
              <Icon name="clock" size={14} />
              <span className="mono">{demoNow.timeLabel}</span>
              <span className="clock__tz">WAT</span>
            </span>
            <span className="hub">{company.hub}</span>
          </div>
        </div>
      </header>

      <main className="page">{children}</main>

      <footer className="foot">
        <p>
          <strong>{company.product}</strong> — a front-end prototype. Every route, stop, driver, recipient,
          phone number and amount in this app is invented for demonstration. It is not connected to a
          database, a map or a courier network.
        </p>
        <p className="foot__meta mono">
          Demo clock {demoNow.dateLabel} · {demoNow.timeLabel} {demoNow.tzLabel} · {company.operator} is a
          fictional company
        </p>
      </footer>

      <nav className="tabbar" aria-label="Sections">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`tabbar__item ${isActive(t.href) ? "is-active" : ""}`}
            aria-current={isActive(t.href) ? "page" : undefined}
          >
            <Icon name={t.icon} size={22} />
            <span>{t.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
