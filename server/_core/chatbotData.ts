/**
 * Loads every JSON dataset under client/src/data and builds fuzzy
 * search indexes (Fuse.js) used by the online AI chatbot.
 *
 * Everything here is computed ONCE at module load and cached.
 */
import Fuse from "fuse.js";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
// Resolve dataset directory cleanly in both local dev and Vercel serverless builds.
const CANDIDATE_DATA_DIRS = [
  join(process.cwd(), "client", "src", "data"),
  join(__dirname, "..", "..", "client", "src", "data"),
  join(__dirname, "..", "client", "src", "data"),
];
const DATA_DIR =
  CANDIDATE_DATA_DIRS.find((dir) => existsSync(dir)) ?? CANDIDATE_DATA_DIRS[0];

function load<T>(name: string): T[] {
  try {
    const raw = readFileSync(join(DATA_DIR, name), "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch (e) {
    console.warn(`[chatbotData] failed to load ${name}:`, (e as Error).message);
    return [];
  }
}

// ---------- Types ----------
export type House = {
  block: string;
  street: string;
  streetNumber?: number;
  type: string;
  houseTypeNumber?: number;
  door: string;
  lat: number;
  lng: number;
  smartCode: string;
};

export type Place = {
  id?: string;
  name: string;
  block?: string;
  address?: string;
  phone?: string;
  category?: string;
  lat: number | null;
  lng: number | null;
};

// ---------- Load datasets ----------
const houses = load<House>("houses.json");
const shops = load<Place>("shops.json");
const temples = load<Place>("temples.json");
const churches = load<Place>("churches.json");
const mosques = load<Place>("mosques.json");
const halls = load<Place>("community_halls.json");
const parks = load<Place>("parks.json");
const schools = load<Place>("schools.json");
const adminOffices = load<Place>("administrative_offices.json");
const maintOffices = load<Place>("maintenance_offices.json");

type Categorized = Place & { kind: string };

const allPlaces: Categorized[] = [
  ...shops.map((p) => ({ ...p, kind: "shop" })),
  ...temples.map((p) => ({ ...p, kind: "temple" })),
  ...churches.map((p) => ({ ...p, kind: "church" })),
  ...mosques.map((p) => ({ ...p, kind: "mosque" })),
  ...halls.map((p) => ({ ...p, kind: "community_hall" })),
  ...parks.map((p) => ({ ...p, kind: "park" })),
  ...schools.map((p) => ({ ...p, kind: "school" })),
  ...adminOffices.map((p) => ({ ...p, kind: "administrative_office" })),
  ...maintOffices.map((p) => ({ ...p, kind: "maintenance_office" })),
];

// ---------- Indexes ----------
const placeFuse = new Fuse(allPlaces, {
  keys: [
    { name: "name", weight: 0.7 },
    { name: "category", weight: 0.15 },
    { name: "address", weight: 0.1 },
    { name: "block", weight: 0.05 },
  ],
  threshold: 0.42, // tolerate typos
  ignoreLocation: true,
  minMatchCharLength: 2,
});

// House street fuzzy index (use unique streets to keep it small)
const uniqueStreets = Array.from(
  new Map(houses.map((h) => [h.street + "|" + h.block, h])).values(),
).map((h) => ({ street: h.street, block: h.block }));

const streetFuse = new Fuse(uniqueStreets, {
  keys: ["street"],
  threshold: 0.4,
  ignoreLocation: true,
  minMatchCharLength: 2,
});

// Smart-code direct index
const smartCodeMap = new Map<string, House>();
for (const h of houses) {
  if (h.smartCode) smartCodeMap.set(String(h.smartCode).toUpperCase(), h);
}

// ---------- Helpers ----------
function mapsLink(lat: number | null | undefined, lng: number | null | undefined) {
  if (lat == null || lng == null) return null;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

function formatPlace(p: Categorized) {
  const link = mapsLink(p.lat, p.lng);
  return {
    kind: p.kind,
    name: p.name,
    block: p.block ?? null,
    address: p.address ?? null,
    phone: p.phone ?? null,
    category: p.category ?? null,
    lat: p.lat,
    lng: p.lng,
    mapsUrl: link,
  };
}

function formatHouse(h: House) {
  return {
    kind: "house",
    block: h.block,
    street: h.street,
    type: h.type,
    door: h.door,
    smartCode: h.smartCode,
    lat: h.lat,
    lng: h.lng,
    mapsUrl: mapsLink(h.lat, h.lng),
  };
}

// ---------- Public API ----------
export type RetrievedContext = {
  smartCodeHit: ReturnType<typeof formatHouse> | null;
  houses: ReturnType<typeof formatHouse>[];
  places: ReturnType<typeof formatPlace>[];
  streets: { street: string; block: string }[];
};

/**
 * Pull the most relevant items from every dataset for a free-form query.
 * Forgives spelling mistakes.
 */
export function retrieveContext(query: string): RetrievedContext {
  const q = (query || "").trim();
  if (!q) {
    return { smartCodeHit: null, houses: [], places: [], streets: [] };
  }

  // 1) Smart code? e.g. "251251" or "NVY-19-AMB-E-13"
  let smartCodeHit: ReturnType<typeof formatHouse> | null = null;
  const codeCandidates = [
    q.toUpperCase(),
    q.replace(/[^0-9A-Z]/gi, "").toUpperCase(),
    ...(q.match(/\b\d{4,8}\b/g) ?? []).map((s) => s.toUpperCase()),
  ];
  for (const c of codeCandidates) {
    const hit = smartCodeMap.get(c);
    if (hit) {
      smartCodeHit = formatHouse(hit);
      break;
    }
  }

  // 2) Places — fuzzy across name/category/address
  const placeResults = placeFuse.search(q, { limit: 6 }).map((r) => formatPlace(r.item));

  // 3) Streets — fuzzy for house-locator hints
  const streetResults = streetFuse.search(q, { limit: 5 }).map((r) => r.item);

  // 4) Houses — narrow by detected block + street + door if present
  const blockMatch = q.match(/block[-\s]*([0-9A-Za-z]+)/i);
  const doorMatch = q.match(/\b(?:door|d[#-]?)\s*([0-9]+[A-Za-z]?)/i)
    ?? q.match(/\b([0-9]{1,4}[A-Za-z]?)\b/);
  const typeMatch = q.match(/type[-\s]*([A-Za-z0-9]+)/i);

  let houseMatches: House[] = [];
  if (streetResults[0]) {
    houseMatches = houses.filter((h) => h.street === streetResults[0].street);
    if (blockMatch) {
      houseMatches = houseMatches.filter(
        (h) => String(h.block).toLowerCase() === blockMatch[1].toLowerCase(),
      );
    }
    if (typeMatch) {
      const t = typeMatch[1].toUpperCase();
      houseMatches = houseMatches.filter((h) =>
        String(h.type).toUpperCase().includes(t),
      );
    }
    if (doorMatch) {
      const d = doorMatch[1].toUpperCase();
      const exact = houseMatches.filter((h) => String(h.door).toUpperCase() === d);
      if (exact.length) houseMatches = exact;
    }
  }
  houseMatches = houseMatches.slice(0, 6);

  return {
    smartCodeHit,
    houses: houseMatches.map(formatHouse),
    places: placeResults,
    streets: streetResults,
  };
}

/** Render the retrieved context as a compact text block for the LLM prompt. */
export function contextToPrompt(ctx: RetrievedContext): string {
  const parts: string[] = [];

  if (ctx.smartCodeHit) {
    parts.push(`SMART_CODE_MATCH:\n${JSON.stringify(ctx.smartCodeHit)}`);
  }
  if (ctx.places.length) {
    parts.push(
      `PLACES (top fuzzy matches across shops/temples/churches/mosques/halls/parks/schools/admin/maintenance):\n` +
        ctx.places.map((p) => JSON.stringify(p)).join("\n"),
    );
  }
  if (ctx.houses.length) {
    parts.push(
      `HOUSES (filtered by detected block/street/type/door):\n` +
        ctx.houses.map((h) => JSON.stringify(h)).join("\n"),
    );
  }
  if (ctx.streets.length && !ctx.houses.length) {
    parts.push(
      `STREET_SUGGESTIONS (fuzzy street matches the user may have meant):\n` +
        ctx.streets.map((s) => `${s.street} (Block ${s.block})`).join("; "),
    );
  }
  if (!parts.length) {
    parts.push("NO_DIRECT_MATCHES");
  }
  return parts.join("\n\n");
}
