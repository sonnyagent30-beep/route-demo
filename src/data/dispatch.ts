/**
 * Demo data for Route — a front-end prototype of a last-mile dispatch tool.
 *
 * EVERYTHING HERE IS INVENTED. No vehicle, driver, recipient, phone number,
 * order or amount below corresponds to a real person or business.
 *
 * The only hard rule in this codebase: no figure is typed into a page. Every
 * count, percentage, total and summary sentence is derived from the arrays in
 * this file (see src/lib/metrics.ts).
 */

export type StopStatus = "delivered" | "in_transit" | "pending" | "failed";

export type PodState = "photo+signature" | "signature" | "none";

export type FailReason = "recipient not available" | "wrong address" | "refused";

export interface Stop {
  id: string;
  /** Sequence in the route's original run sheet. */
  n: number;
  routeId: string;
  recipient: string;
  phone: string;
  area: string;
  address: string;
  window: string;
  status: StopStatus;
  deliveredAt?: string;
  pod?: PodState;
  failReason?: FailReason;
  /** Time of the failed attempt. */
  failedAt?: string;
  failNote?: string;
  codDue: number;
  codCollected: number;
  /** Set when the stop was handed to another driver mid-route. */
  handoverTo?: { routeId: string; driverId: string; at: string };
  /** Short internal note shown in the stop list. */
  note?: string;
  /** Schematic-map position, viewBox 0 0 360 300. */
  x: number;
  y: number;
}

export interface Breakdown {
  at: string;
  place: string;
  vehicle: string;
  cause: string;
  note: string;
  point: { x: number; y: number };
  reassignedAt: string;
  reassignedToDriverId: string;
  reassignedToRouteId: string;
}

export interface Route {
  id: string;
  code: string;
  corridor: string;
  area: string;
  driverId: string;
  status: "in_progress" | "exception" | "completed";
  startedAt: string;
  /** Approximate distance of the day's run, shown as context only. */
  plannedKm: number;
  stops: Stop[];
  breakdown?: Breakdown;
  note?: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plate: string;
  routeId: string;
  hoursOnShift: string;
  /** Optional operational footnote, e.g. takeover note. */
  footnote?: string;
}

export const company = {
  product: "Route",
  operator: "Iwalewa Logistics",
  line: "Last-mile dispatch, Lagos",
  hub: "Depot 4, Ogba, Ikeja",
  phone: "01 271 4400",
};

/**
 * The demo clock. Fixed on purpose: every timestamp, window and "just now"
 * in the UI is relative to this single instant. Do not add a second clock.
 */
export const demoNow = {
  dateLabel: "Fri 20 Nov 2026",
  timeLabel: "14:05",
  tzLabel: "WAT (UTC+1)",
  iso: "2026-11-20T14:05:00+01:00",
};

export const stops: Stop[] = [
  // ---------------------------------------------------------------- R-01
  {
    id: "s-01-1", n: 1, routeId: "r-01", recipient: "Alhaji Musa Bello", phone: "0802 334 9911",
    area: "Ikeja GRA", address: "9 Oba Ogunji Road", window: "08:30–09:00", status: "delivered",
    deliveredAt: "08:42", pod: "photo+signature", codDue: 0, codCollected: 0, x: 26, y: 238,
  },
  {
    id: "s-01-2", n: 2, routeId: "r-01", recipient: "Chidinma Okeke", phone: "0803 661 2280",
    area: "Magodo Phase 1", address: "31 Ademola Adetokunbo Close", window: "09:00–09:30", status: "delivered",
    deliveredAt: "09:11", pod: "signature", codDue: 42000, codCollected: 42000, x: 58, y: 190,
  },
  {
    id: "s-01-3", n: 3, routeId: "r-01", recipient: "Dele Akinlade", phone: "0810 447 5523",
    area: "Magodo Phase 2", address: "4 Godwin Aro Close", window: "09:30–10:00", status: "delivered",
    deliveredAt: "09:38", pod: "photo+signature", codDue: 0, codCollected: 0, x: 98, y: 204,
  },
  {
    id: "s-01-4", n: 4, routeId: "r-01", recipient: "Fatima Bello", phone: "0903 220 6674",
    area: "Omole", address: "18 Omole Phase 1 Road", window: "09:45–10:15", status: "delivered",
    deliveredAt: "10:04", pod: "photo+signature", codDue: 18000, codCollected: 18000, x: 112, y: 152,
  },
  {
    id: "s-01-5", n: 5, routeId: "r-01", recipient: "Ireti Bankole", phone: "0802 919 3308",
    area: "Ikeja GRA", address: "2 Bode Akindele Street", window: "10:15–10:45", status: "delivered",
    deliveredAt: "10:36", pod: "photo+signature", codDue: 85000, codCollected: 73000,
    note: "₦12,000 short on the day — balance promised by transfer, not yet received.",
    x: 158, y: 140,
  },
  {
    id: "s-01-6", n: 6, routeId: "r-01", recipient: "Kunle Fabowale", phone: "0805 772 1188",
    area: "Magodo Phase 1", address: "7 Alhaja Kofoworola Street", window: "10:45–11:15", status: "delivered",
    deliveredAt: "11:12", pod: "signature", codDue: 0, codCollected: 0, x: 184, y: 96,
  },
  {
    id: "s-01-7", n: 7, routeId: "r-01", recipient: "Sekinat Lawal", phone: "0706 883 4490",
    area: "Omole", address: "55 Clontarf Close", window: "11:20–11:50", status: "delivered",
    deliveredAt: "11:47", pod: "photo+signature", codDue: 27500, codCollected: 27500, x: 228, y: 88,
  },
  {
    id: "s-01-8", n: 8, routeId: "r-01", recipient: "Tunde Adeyemi", phone: "0809 441 7752",
    area: "Ikeja GRA", address: "3 Isaac John Street", window: "14:00–14:30", status: "in_transit",
    codDue: 12000, codCollected: 0, note: "Driver arrived at the gate at 14:02.", x: 272, y: 106,
  },
  {
    id: "s-01-9", n: 9, routeId: "r-01", recipient: "Bisi Ogundimu", phone: "0812 660 3321",
    area: "Magodo Phase 2", address: "10 Akin Pele Avenue", window: "14:40–15:10", status: "pending",
    codDue: 0, codCollected: 0, x: 318, y: 72,
  },

  // ---------------------------------------------------------------- R-02
  {
    id: "s-02-1", n: 1, routeId: "r-02", recipient: "Nneka Obi", phone: "0803 221 9944",
    area: "Surulere", address: "22 Bode Thomas Street", window: "08:45–09:15", status: "delivered",
    deliveredAt: "09:02", pod: "photo+signature", codDue: 0, codCollected: 0, x: 24, y: 60,
  },
  {
    id: "s-02-2", n: 2, routeId: "r-02", recipient: "Bashir Suleiman", phone: "0810 338 7712",
    area: "Surulere", address: "8 Adeniran Ogunsanya Street", window: "09:15–09:45", status: "delivered",
    deliveredAt: "09:34", pod: "signature", codDue: 39000, codCollected: 39000, x: 64, y: 84,
  },
  {
    id: "s-02-3", n: 3, routeId: "r-02", recipient: "Gbenga Salako", phone: "0701 442 9087",
    area: "Surulere", address: "15 Oluwole Street", window: "09:50–10:20", status: "delivered",
    deliveredAt: "10:10", pod: "photo+signature", codDue: 0, codCollected: 0, x: 104, y: 72,
  },
  {
    id: "s-02-4", n: 4, routeId: "r-02", recipient: "Halima Musa", phone: "0805 667 1120",
    area: "Festac Town", address: "Flat 4B, 12 Road, Festac", window: "10:30–11:00", status: "failed",
    failReason: "recipient not available", failedAt: "10:52",
    failNote: "Neighbour refused to sign. Flat gate locked, no answer on the third call.",
    pod: "none", codDue: 64000, codCollected: 0,
    note: "Second attempt offered for Sat 21 Nov, 09:00–11:00.",
    x: 148, y: 96,
  },
  {
    id: "s-02-5", n: 5, routeId: "r-02", recipient: "Ola Adebayo", phone: "0802 556 8871",
    area: "Satellite Town", address: "3 Amuwo Road", window: "11:05–11:35", status: "delivered",
    deliveredAt: "11:26", pod: "photo+signature", codDue: 34000, codCollected: 34000, x: 196, y: 80,
  },
  {
    id: "s-02-6", n: 6, routeId: "r-02", recipient: "Chinyere Kalu", phone: "0813 990 2244",
    area: "Festac Town", address: "21 9 Road, Festac", window: "11:40–12:10", status: "delivered",
    deliveredAt: "12:02", pod: "signature", codDue: 21000, codCollected: 21000, x: 232, y: 112,
  },
  {
    id: "s-02-7", n: 7, routeId: "r-02", recipient: "Wale Sofela", phone: "0908 221 5590",
    area: "Festac Town", address: "6 17 Road, Festac", window: "14:10–14:40", status: "in_transit",
    codDue: 0, codCollected: 0, x: 276, y: 124,
  },
  {
    id: "s-02-8", n: 8, routeId: "r-02", recipient: "Mariam Danladi", phone: "0806 442 7719",
    area: "Satellite Town", address: "44 Festac Link Road", window: "15:00–15:30", status: "pending",
    codDue: 0, codCollected: 0, x: 316, y: 152,
  },

  // ---------------------------------------------------------------- R-03
  {
    id: "s-03-1", n: 1, routeId: "r-03", recipient: "Remi Adesanya", phone: "0802 445 1123",
    area: "Ikorodu", address: "14 Oriental Road", window: "08:20–08:50", status: "delivered",
    deliveredAt: "08:35", pod: "photo+signature", codDue: 0, codCollected: 0, x: 28, y: 232,
  },
  {
    id: "s-03-2", n: 2, routeId: "r-03", recipient: "Zainab Bello", phone: "0810 771 4436",
    area: "Igbogbo", address: "2 Igbogbo Road", window: "09:00–09:30", status: "delivered",
    deliveredAt: "09:22", pod: "signature", codDue: 33000, codCollected: 33000, x: 70, y: 214,
  },
  {
    id: "s-03-3", n: 3, routeId: "r-03", recipient: "Patrick Nwosu", phone: "0703 662 8874",
    area: "Ikorodu", address: "8 Ahotorho Street", window: "10:00–10:30", status: "delivered",
    deliveredAt: "10:14", pod: "photo+signature", codDue: 0, codCollected: 0, x: 108, y: 196,
  },
  {
    id: "s-03-4", n: 4, routeId: "r-03", recipient: "Aisha Garba", phone: "0809 220 6648",
    area: "Liadi", address: "5 Liadi Junction Road", window: "11:20–11:50", status: "delivered",
    deliveredAt: "11:48", pod: "photo+signature", codDue: 28500, codCollected: 28500, x: 150, y: 176,
  },
  {
    id: "s-03-5", n: 5, routeId: "r-03", recipient: "Ganiyu Sadiq", phone: "0803 440 9915",
    area: "Ejirin", address: "1 Ejirin Farm Road", window: "15:20–15:50", status: "pending",
    codDue: 45000, codCollected: 0,
    handoverTo: { routeId: "r-05", driverId: "d-buk", at: "13:40" }, x: 210, y: 140,
  },
  {
    id: "s-03-6", n: 6, routeId: "r-03", recipient: "Similoluwa Adeyemi", phone: "0902 775 3320",
    area: "Ejirin", address: "17 Off Ejirin Junction", window: "15:50–16:20", status: "pending",
    codDue: 0, codCollected: 0,
    handoverTo: { routeId: "r-05", driverId: "d-buk", at: "13:40" }, x: 252, y: 116,
  },
  {
    id: "s-03-7", n: 7, routeId: "r-03", recipient: "David Umeh", phone: "0811 903 5567",
    area: "Ikorodu", address: "40 Igbogbo Road, Ikorodu", window: "16:20–16:50", status: "pending",
    codDue: 0, codCollected: 0,
    handoverTo: { routeId: "r-05", driverId: "d-buk", at: "13:40" }, x: 300, y: 98,
  },

  // ---------------------------------------------------------------- R-04
  {
    id: "s-04-1", n: 1, routeId: "r-04", recipient: "Tobi Durojaiye", phone: "0802 661 7703",
    area: "Lekki Phase 1", address: "22 Admiralty Way", window: "09:10–09:40", status: "delivered",
    deliveredAt: "09:26", pod: "photo+signature", codDue: 52000, codCollected: 52000, x: 30, y: 70,
  },
  {
    id: "s-04-2", n: 2, routeId: "r-04", recipient: "Njideka Eze", phone: "0805 331 9926",
    area: "Lekki Phase 1", address: "9 Gerrard Road", window: "09:45–10:15", status: "delivered",
    deliveredAt: "10:03", pod: "photo+signature", codDue: 27000, codCollected: 27000, x: 80, y: 62,
  },
  {
    id: "s-04-3", n: 3, routeId: "r-04", recipient: "Yemi Akinyemi", phone: "0810 224 8830",
    area: "Osu", address: "3 Osu Road, off Lekki-Epe", window: "10:45–11:30", status: "delivered",
    deliveredAt: "11:19", pod: "signature", codDue: 0, codCollected: 0, x: 130, y: 88,
  },
  {
    id: "s-04-4", n: 4, routeId: "r-04", recipient: "Hadiza Bala", phone: "0706 441 2208",
    area: "Ajah", address: "14 Ajah Market Road", window: "13:50–14:30", status: "in_transit",
    codDue: 96000, codCollected: 0, note: "Held on the Lekki-Epe expressway — 2.4 km from the stop.",
    x: 186, y: 116,
  },
  {
    id: "s-04-5", n: 5, routeId: "r-04", recipient: "Emeka Obioma", phone: "0803 779 1140",
    area: "Ajah", address: "6 Idowu Taylor Street, Ajah", window: "15:10–15:40", status: "pending",
    codDue: 37500, codCollected: 0, x: 246, y: 130,
  },
  {
    id: "s-04-6", n: 6, routeId: "r-04", recipient: "Latifat Bakare", phone: "0812 335 7789",
    area: "Ajah", address: "2 Badore Road", window: "15:45–16:15", status: "pending",
    codDue: 0, codCollected: 0, x: 304, y: 148,
  },

  // ---------------------------------------------------------------- R-05
  {
    id: "s-05-1", n: 1, routeId: "r-05", recipient: "Folasade Adebayo", phone: "0802 887 4415",
    area: "Yaba", address: "19 Planet Road", window: "08:45–09:15", status: "delivered",
    deliveredAt: "08:58", pod: "photo+signature", codDue: 0, codCollected: 0, x: 26, y: 60,
  },
  {
    id: "s-05-2", n: 2, routeId: "r-05", recipient: "Ifeanyi Okoro", phone: "0806 552 3310",
    area: "Yaba", address: "7 Commercial Avenue", window: "09:15–09:45", status: "delivered",
    deliveredAt: "09:33", pod: "signature", codDue: 38000, codCollected: 38000, x: 62, y: 92,
  },
  {
    id: "s-05-3", n: 3, routeId: "r-05", recipient: "Motunrayo Silva", phone: "0811 440 9972",
    area: "Ikoyi", address: "5 Thompson Avenue", window: "10:00–10:30", status: "delivered",
    deliveredAt: "10:26", pod: "photo+signature", codDue: 0, codCollected: 0, x: 92, y: 132,
  },
  {
    id: "s-05-4", n: 4, routeId: "r-05", recipient: "Leke Adeyemi", phone: "0809 331 6650",
    area: "Victoria Island", address: "18 Ozumba Mbadiwe Road", window: "10:30–11:00", status: "delivered",
    deliveredAt: "11:02", pod: "photo+signature", codDue: 64000, codCollected: 64000, x: 128, y: 168,
  },
  {
    id: "s-05-5", n: 5, routeId: "r-05", recipient: "Chinedu Nwosu", phone: "0701 992 4478",
    area: "Victoria Island", address: "33 Adams Oshiomhole Road", window: "11:10–11:40", status: "delivered",
    deliveredAt: "11:44", pod: "signature", codDue: 0, codCollected: 0, x: 172, y: 192,
  },
  {
    id: "s-05-6", n: 6, routeId: "r-05", recipient: "Morenikeji Awosika", phone: "0802 774 1189",
    area: "Victoria Island", address: "8 Idejo Street", window: "12:00–12:30", status: "delivered",
    deliveredAt: "12:31", pod: "photo+signature", codDue: 71000, codCollected: 71000, x: 214, y: 214,
  },
  {
    id: "s-05-7", n: 7, routeId: "r-05", recipient: "Sani Abubakar", phone: "0813 660 2248",
    area: "Victoria Island", address: "2 Murtala Muhammed Way, VI", window: "12:30–13:00", status: "delivered",
    deliveredAt: "13:05", pod: "signature", codDue: 0, codCollected: 0,
    note: "Security desk signed. Left at reception, photo taken.",
    x: 268, y: 238,
  },

  // ---------------------------------------------------------------- R-06
  {
    id: "s-06-1", n: 1, routeId: "r-06", recipient: "Adeola Fakeye", phone: "0803 224 7790",
    area: "Agege", address: "12 Agege Motor Road", window: "08:10–08:40", status: "delivered",
    deliveredAt: "08:26", pod: "photo+signature", codDue: 0, codCollected: 0, x: 30, y: 220,
  },
  {
    id: "s-06-2", n: 2, routeId: "r-06", recipient: "Ibrahim Dikko", phone: "0805 661 3342",
    area: "Agege", address: "8 Obawole Street", window: "08:50–09:20", status: "delivered",
    deliveredAt: "09:04", pod: "signature", codDue: 15000, codCollected: 15000, x: 78, y: 196,
  },
  {
    id: "s-06-3", n: 3, routeId: "r-06", recipient: "Theresa Onwu", phone: "0810 995 2287",
    area: "Ogba", address: "5 Ogba Road", window: "09:30–10:00", status: "delivered",
    deliveredAt: "09:51", pod: "photo+signature", codDue: 0, codCollected: 0, x: 126, y: 170,
  },
  {
    id: "s-06-4", n: 4, routeId: "r-06", recipient: "Bolaji Williams", phone: "0708 331 7764",
    area: "Ogba", address: "21 Upple Road, Ogba", window: "10:10–10:40", status: "delivered",
    deliveredAt: "10:38", pod: "photo+signature", codDue: 22500, codCollected: 22500, x: 176, y: 150,
  },
  {
    id: "s-06-5", n: 5, routeId: "r-06", recipient: "Saidat Olowu", phone: "0802 449 6618",
    area: "Agege", address: "41 Ipodo Street, Agege", window: "11:00–11:30", status: "delivered",
    deliveredAt: "11:24", pod: "signature", codDue: 0, codCollected: 0, x: 232, y: 128,
  },
  {
    id: "s-06-6", n: 6, routeId: "r-06", recipient: "Joseph Aneke", phone: "0814 227 8830",
    area: "Ogba", address: "3 Magbon Alade Road", window: "12:30–13:00", status: "delivered",
    deliveredAt: "12:47", pod: "photo+signature", codDue: 8500, codCollected: 8500, x: 292, y: 104,
  },
];

export const routes: Route[] = [
  {
    id: "r-01",
    code: "R-01",
    corridor: "Ikeja GRA → Magodo",
    area: "Ikeja",
    driverId: "d-ada",
    status: "in_progress",
    startedAt: "08:10",
    plannedKm: 38,
    stops: stops.filter((s) => s.routeId === "r-01"),
  },
  {
    id: "r-02",
    code: "R-02",
    corridor: "Surulere → Festac",
    area: "Surulere / Amuwo-Odofin",
    driverId: "d-syl",
    status: "in_progress",
    startedAt: "08:30",
    plannedKm: 44,
    stops: stops.filter((s) => s.routeId === "r-02"),
    note: "One failed attempt at 10:52 — second visit offered for Saturday morning.",
  },
  {
    id: "r-03",
    code: "R-03",
    corridor: "Ikorodu → Ejirin",
    area: "Ikorodu",
    driverId: "d-god",
    status: "exception",
    startedAt: "08:05",
    plannedKm: 61,
    stops: stops.filter((s) => s.routeId === "r-03"),
    breakdown: {
      at: "12:40",
      place: "Ikorodu roundabout, by the Total filling station",
      vehicle: "Toyota HiAce, KJ-604GJ",
      cause: "Blown head gasket",
      note: "Last delivery was stop 4 (Liadi) at 11:48. The van was on the Ejirin leg when it stopped at 12:40; stops 5–7 were never served.",
      point: { x: 180, y: 158 },
      reassignedAt: "13:40",
      reassignedToDriverId: "d-buk",
      reassignedToRouteId: "r-05",
    },
  },
  {
    id: "r-04",
    code: "R-04",
    corridor: "Lekki Phase 1 → Ajah",
    area: "Lekki",
    driverId: "d-ngo",
    status: "in_progress",
    startedAt: "08:50",
    plannedKm: 33,
    stops: stops.filter((s) => s.routeId === "r-04"),
    note: "Traffic on the Lekki-Epe expressway is adding 20–30 minutes to the Ajah leg.",
  },
  {
    id: "r-05",
    code: "R-05",
    corridor: "Yaba → Victoria Island",
    area: "Lagos Mainland / VI",
    driverId: "d-buk",
    status: "in_progress",
    startedAt: "08:20",
    plannedKm: 29,
    stops: stops.filter((s) => s.routeId === "r-05"),
    note: "Taking over the three open Ejirin stops from R-03 after her own run finished.",
  },
  {
    id: "r-06",
    code: "R-06",
    corridor: "Agege → Ogba",
    area: "Agege / Ogba",
    driverId: "d-tun",
    status: "completed",
    startedAt: "08:00",
    plannedKm: 24,
    stops: stops.filter((s) => s.routeId === "r-06"),
  },
];

export const drivers: Driver[] = [
  {
    id: "d-ada", name: "Adaeze Nwosu", phone: "0802 114 7788",
    vehicle: "Toyota Hilux (pickup)", plate: "KJA-482XA", routeId: "r-01",
    hoursOnShift: "07:45–17:00",
  },
  {
    id: "d-buk", name: "Bukola Adeyemi", phone: "0803 552 1904",
    vehicle: "Honda Odyssey", plate: "KJB-771BA", routeId: "r-05",
    hoursOnShift: "08:00–17:30",
    footnote: "Own run complete at 13:05; received the three open R-03 stops at 13:40.",
  },
  {
    id: "d-god", name: "Godwin Okafor", phone: "0805 771 2263",
    vehicle: "Toyota HiAce (van)", plate: "KJ-604GJ", routeId: "r-03",
    hoursOnShift: "07:40–17:00",
    footnote: "Vehicle stopped at 12:40. Waiting on recovery checker at Ikorodu.",
  },
  {
    id: "d-syl", name: "Sylvanus Eze", phone: "0810 336 4402",
    vehicle: "Toyota Corolla (sedan)", plate: "KJC-204SE", routeId: "r-02",
    hoursOnShift: "08:15–17:15",
  },
  {
    id: "d-ngo", name: "Ngozi Okonkwo", phone: "0809 884 1177",
    vehicle: "Toyota Sienna", plate: "KJD-663NG", routeId: "r-04",
    hoursOnShift: "08:30–17:30",
  },
  {
    id: "d-tun", name: "Tunde Bakare", phone: "0706 220 8891",
    vehicle: "Isuzu KB", plate: "KJE-118TB", routeId: "r-06",
    hoursOnShift: "07:45–15:00",
    footnote: "Back at Depot 4, Ogba at 13:22 — load being reconciled.",
  },
];


