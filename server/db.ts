import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, houses, blocks, streets, houseTypes } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ House Locator Queries ============

export async function getBlocksWithData() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(blocks);
}

export async function getStreetsByBlock(blockNumber: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(streets).where(eq(streets.blockNumber, blockNumber));
}

export async function getTypesByBlockAndStreet(blockNumber: string, streetName: string) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.select().from(houseTypes).where(
    and(eq(houseTypes.blockNumber, blockNumber), eq(houseTypes.streetName, streetName))
  );
  return result.map(t => t.type);
}

export async function getDoorsByBlockStreetAndType(blockNumber: string, streetName: string, type: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(houses).where(
    and(eq(houses.block, blockNumber), eq(houses.street, streetName), eq(houses.type, type))
  );
}

export async function getHouseByBlockStreetTypeAndDoor(blockNumber: string, streetName: string, type: string, door: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(houses).where(
    and(eq(houses.block, blockNumber), eq(houses.street, streetName), eq(houses.type, type), eq(houses.door, door))
  ).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getHousesByBlock(blockNumber: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(houses).where(eq(houses.block, blockNumber));
}

export async function getAllHouses() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(houses);
}

export async function getNearestHouse(latitude: number, longitude: number, maxDistance: number) {
  const db = await getDb();
  if (!db) return null;
  
  const allHouses = await db.select().from(houses);
  
  let nearest = null;
  let minDistance = maxDistance;
  
  for (const h of allHouses) {
    const lat1 = latitude;
    const lon1 = longitude;
    const lat2 = parseFloat(h.latitude as any);
    const lon2 = parseFloat(h.longitude as any);
    
    // Haversine formula
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    if (distance < minDistance) {
      minDistance = distance;
      nearest = h;
    }
  }
  
  return nearest;
}
