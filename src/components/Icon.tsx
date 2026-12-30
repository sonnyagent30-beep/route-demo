export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "board":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M3 9.5h18M8.5 14h6" />
        </svg>
      );
    case "routes":
      return (
        <svg {...common}>
          <path d="M6 19V8.5a3.5 3.5 0 0 1 3.5-3.5H15" />
          <circle cx="6" cy="19" r="1.8" />
          <circle cx="18" cy="9" r="1.8" />
          <path d="M15 4.5 18 7l-3 2.5" />
        </svg>
      );
    case "drivers":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.4" />
          <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
        </svg>
      );
    case "about":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 11v5.2M12 8.1v.1" />
        </svg>
      );
    case "chevron":
      return (
        <svg {...common} strokeWidth={2.2}>
          <path d="m9 5 7 7-7 7" />
        </svg>
      );
    case "back":
      return (
        <svg {...common} strokeWidth={2.2}>
          <path d="m15 5-7 7 7 7" />
        </svg>
      );
    case "pin":
      return (
        <svg {...common}>
          <path d="M12 21s6.5-6.1 6.5-11a6.5 6.5 0 1 0-13 0C5.5 14.9 12 21 12 21Z" />
          <circle cx="12" cy="10" r="2.2" />
        </svg>
      );
    case "cash":
      return (
        <svg {...common}>
          <rect x="3" y="6.5" width="18" height="11" rx="2" />
          <circle cx="12" cy="12" r="2.6" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.6V12l3 1.8" />
        </svg>
      );
    default:
      return null;
  }
}
