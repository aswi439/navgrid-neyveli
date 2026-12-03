import shopsData from "@/data/shops.json";
import templesData from "@/data/temples.json";
import schoolsData from "@/data/schools.json";

export interface Shop {
  id: string;
  name: string;
  address: string;
  phone: string;
  lat: number | null;
  lng: number | null;
  category: string;
}

export interface Temple {
  id: string;
  name: string;
  block: string;
  lat: number;
  lng: number;
  address: string;
}

export interface School {
  id: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
}

export const shops = shopsData as unknown as Shop[];
export const temples = templesData as unknown as Temple[];
export const schools = schoolsData as unknown as School[];

export function getCategories(): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const s of shops) map.set(s.category, (map.get(s.category) || 0) + 1);
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function getShopsByCategory(category: string): Shop[] {
  return shops
    .filter((s) => s.category === category)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function buildMapsLink(opts: {
  lat?: number | null;
  lng?: number | null;
  query?: string;
}): string {
  if (opts.lat != null && opts.lng != null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${opts.lat},${opts.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(opts.query || "")}`;
}

import churchesData from "@/data/churches.json";
import mosquesData from "@/data/mosques.json";
import parksData from "@/data/parks.json";
import communityHallsData from "@/data/community_halls.json";

export interface Church { id: string; name: string; block: string; lat: number; lng: number; }
export interface Mosque { id: string; name: string; block: string; lat: number; lng: number; }
export interface Park { id: string; name: string; lat: number; lng: number; }
export interface CommunityHall { id: string; name: string; lat: number; lng: number; }

export const churches = churchesData as unknown as Church[];
export const mosques = mosquesData as unknown as Mosque[];
export const parks = parksData as unknown as Park[];
export const communityHalls = communityHallsData as unknown as CommunityHall[];

import autosData from "@/data/autos.json";
import cabsData from "@/data/cabs.json";
import atmsData from "@/data/atms.json";
import fuelData from "@/data/fuel.json";

export interface Amenity { id: string; name: string; lat: number; lng: number; subtitle?: string; }

export const autos = autosData as unknown as Amenity[];
export const cabs = cabsData as unknown as Amenity[];
export const atms = atmsData as unknown as Amenity[];
export const fuel = fuelData as unknown as Amenity[];
