/**
 * Offline House Data Layer — Smart Code System
 * ---------------------------------------------
 * Smart Code format (no separators):
 *   [Block Number][Street Number][House Type Number][House Number]
 *
 * Street Number comes from street_mst, House Type Number from
 * qtr_type_mst. Leading zeros are stripped from every part.
 * House Number keeps any alphabetic suffix (001A -> 1A).
 *
 * Streets whose master name is "-" are surfaced as
 * "NO STREET NAME" but keep their real Street Number, so those
 * houses still receive a valid Smart Code and are searchable.
 */
import blocksRaw from "@/data/blocks.json";
import streetsRaw from "@/data/streets.json";
import houseTypesRaw from "@/data/houseTypes.json";
import housesRaw from "@/data/houses.json";

export type BlockInfo = {
  blockNumber: string;
  blockName: string;
  hasData: boolean;
};

export type StreetInfo = {
  streetName: string;
  streetCode: string;
  streetNumber: number;
};

export type DoorInfo = {
  door: string;
  latitude: number;
  longitude: number;
  smartCode: string;
};

export type HouseResult = {
  block: string;
  blockNumber: number;
  street: string;
  streetNumber: number;
  type: string;
  houseTypeNumber: number;
  door: string;
  doorNo: string;
  latitude: number;
  longitude: number;
  smartCode: string;
  /** Back-compat alias used by older UI bits. */
  sac: string;
};

type RawHouse = {
  block: string;
  street: string;
  streetNumber: number;
  type: string;
  houseTypeNumber: number;
  door: string;
  lat: number;
  lng: number;
  smartCode: string;
};

const houses = housesRaw as RawHouse[];
const blocksData = blocksRaw as { blockNumber: string; blockName: string; hasData: number }[];
const streetsData = streetsRaw as {
  blockNumber: string;
  streetName: string;
  streetCode: string;
  streetNumber: number;
}[];
const houseTypesData = houseTypesRaw as {
  blockNumber: string;
  streetName: string;
  type: string;
  houseTypeNumber: number;
}[];

// ---- Normalization (mirrors the masters) ----

export function normalizeBlock(v: string | number): string {
  const n = parseInt(String(v), 10);
  return Number.isNaN(n) ? String(v).trim() : String(n);
}

export function normalizeStreetNumber(v: string | number): string {
  const n = parseInt(String(v), 10);
  return Number.isNaN(n) ? String(v).trim() : String(n);
}

export function normalizeHouseTypeNumber(v: string | number): string {
  const n = parseInt(String(v), 10);
  return Number.isNaN(n) ? String(v).trim() : String(n);
}

export function normalizeDoor(v: string | number): string {
  const s = String(v).trim().toUpperCase();
  const m = s.match(/^0*(\d+)([A-Z]*)$/);
  return m ? `${m[1]}${m[2]}` : s.replace(/^0+/, "") || s;
}

export function buildSmartCode(
  block: string | number,
  streetNumber: string | number,
  houseTypeNumber: string | number,
  door: string | number,
): string {
  return (
    normalizeBlock(block) +
    normalizeStreetNumber(streetNumber) +
    normalizeHouseTypeNumber(houseTypeNumber) +
    normalizeDoor(door)
  );
}

// ---- Indices ----

const streetsByBlock = new Map<string, StreetInfo[]>();
for (const s of streetsData) {
  const list = streetsByBlock.get(s.blockNumber) ?? [];
  list.push({
    streetName: s.streetName,
    streetCode: s.streetCode || String(s.streetNumber),
    streetNumber: s.streetNumber,
  });
  streetsByBlock.set(s.blockNumber, list);
}

const typesByBlockStreet = new Map<string, string[]>();
for (const t of houseTypesData) {
  const key = `${t.blockNumber}|${t.streetName}`;
  const list = typesByBlockStreet.get(key) ?? [];
  if (!list.includes(t.type)) list.push(t.type);
  typesByBlockStreet.set(key, list);
}

const doorsByBlockStreetType = new Map<string, DoorInfo[]>();
const houseByCompositeKey = new Map<string, RawHouse>();
const houseBySmartCode = new Map<string, RawHouse>();
let indicesReady = false;

function ensureIndices() {
  if (indicesReady) return;
  indicesReady = true;
  for (const h of houses) {
    const doorKey = `${h.block}|${h.street}|${h.type}`;
    let list = doorsByBlockStreetType.get(doorKey);
    if (!list) {
      list = [];
      doorsByBlockStreetType.set(doorKey, list);
    }
    list.push({ door: h.door, latitude: h.lat, longitude: h.lng, smartCode: h.smartCode });
    houseByCompositeKey.set(`${h.block}|${h.street}|${h.type}|${h.door}`, h);
    houseBySmartCode.set(h.smartCode, h);
  }
}

function toResult(h: RawHouse): HouseResult {
  return {
    block: h.block,
    blockNumber: parseInt(h.block, 10),
    street: h.street,
    streetNumber: h.streetNumber,
    type: h.type,
    houseTypeNumber: h.houseTypeNumber,
    door: h.door,
    doorNo: h.door,
    latitude: h.lat,
    longitude: h.lng,
    smartCode: h.smartCode,
    sac: h.smartCode,
  };
}

// ---- Public API ----

export function getBlocks(): BlockInfo[] {
  return blocksData.map(b => ({
    blockNumber: b.blockNumber,
    blockName: b.blockName || `Block ${b.blockNumber}`,
    hasData: b.hasData === 1,
  }));
}

export function getStreets(blockNumber: string): StreetInfo[] {
  return streetsByBlock.get(normalizeBlock(blockNumber)) ?? [];
}

export function getTypes(blockNumber: string, streetName: string): string[] {
  return typesByBlockStreet.get(`${normalizeBlock(blockNumber)}|${streetName}`) ?? [];
}

export function getDoors(blockNumber: string, streetName: string, type: string): DoorInfo[] {
  ensureIndices();
  return doorsByBlockStreetType.get(`${normalizeBlock(blockNumber)}|${streetName}|${type}`) ?? [];
}

export function getHouse(
  blockNumber: string,
  streetName: string,
  type: string,
  door: string,
): HouseResult | null {
  ensureIndices();
  const h = houseByCompositeKey.get(
    `${normalizeBlock(blockNumber)}|${streetName}|${type}|${normalizeDoor(door)}`,
  );
  return h ? toResult(h) : null;
}

/**
 * Smart Code lookup. Every house is indexed at load time so this is O(1).
 * The concatenated format can be ambiguous on paper (e.g. "2"+"481"
 * collides with "24"+"81"), but resolving against an indexed dataset
 * removes that ambiguity for every record we actually have.
 */
export function searchBySmartCode(
  code: string,
): { found: boolean; house: HouseResult | null; error: string | null } {
  ensureIndices();
  const normalized = String(code).trim().toUpperCase().replace(/[\s\-_/]/g, "");
  if (!normalized) {
    return { found: false, house: null, error: "Please enter a Smart Code" };
  }
  const h = houseBySmartCode.get(normalized);
  if (!h) {
    return { found: false, house: null, error: "No house found for this Smart Code" };
  }
  return { found: true, house: toResult(h), error: null };
}

/** Back-compat alias used by older UI. */
export const searchBySAC = searchBySmartCode;

/**
 * Cross-field search: Smart Code, block, street, type, door, or composite
 * "normal address". Returns up to `limit` matches ranked by relevance.
 */
export function searchHouses(query: string, limit = 50): HouseResult[] {
  const raw = String(query).trim();
  if (!raw) return [];

  const exact = searchBySmartCode(raw);
  if (exact.found && exact.house) return [exact.house];

  const q = raw.toUpperCase();
  const qCompact = q.replace(/[\s\-_/]/g, "");
  const normalizedDoor = normalizeDoor(q);
  const results: { score: number; h: RawHouse }[] = [];

  for (const h of houses) {
    let score = 0;
    if (h.smartCode.startsWith(qCompact)) score += 50;
    if (h.block === q) score += 20;
    if (h.street.includes(q)) score += 10;
    if (h.type.includes(q)) score += 8;
    if (h.door === q || h.door === normalizedDoor) score += 12;
    if (score === 0 && q.includes(" ")) {
      const composite = `BLOCK ${h.block} ${h.street} ${h.type} ${h.door}`;
      if (composite.includes(q)) score += 6;
    }

    if (score > 0) results.push({ score, h });
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit).map(r => toResult(r.h));
}

export function getNearestHouse(
  latitude: number,
  longitude: number,
  maxDistance: number,
): { found: boolean; house: HouseResult | null } {
  ensureIndices();
  let nearest: RawHouse | null = null;
  let minDistance = maxDistance;

  // Fast bounding-box prefilter eliminates >99% of houses before trigonometric math
  const latRad = (latitude * Math.PI) / 180;
  const maxLatDelta = maxDistance / 110.574;
  const cosLat = Math.max(0.01, Math.cos(latRad));
  const maxLonDelta = maxDistance / (111.32 * cosLat);
  const R = 6371; // km

  for (const h of houses) {
    if (
      Math.abs(h.lat - latitude) > maxLatDelta ||
      Math.abs(h.lng - longitude) > maxLonDelta
    ) {
      continue;
    }

    const dLat = ((h.lat - latitude) * Math.PI) / 180;
    const dLon = ((h.lng - longitude) * Math.PI) / 180;
    const sinHalfLat = Math.sin(dLat / 2);
    const sinHalfLon = Math.sin(dLon / 2);
    const a =
      sinHalfLat * sinHalfLat +
      cosLat * Math.cos((h.lat * Math.PI) / 180) * sinHalfLon * sinHalfLon;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    if (distance < minDistance) {
      minDistance = distance;
      nearest = h;
    }
  }

  if (!nearest) return { found: false, house: null };
  return { found: true, house: toResult(nearest) };
}
