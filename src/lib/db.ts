import { Db, MongoClient } from "mongodb";

type MemoryRecord = Record<string, unknown> & { _id?: string };

type MemoryFilter = Record<string, unknown>;

class MemoryCollection {
  private documents: MemoryRecord[] = [];

  private matches(document: MemoryRecord, filter: MemoryFilter) {
    return Object.entries(filter).every(
      ([key, value]) => document[key] === value,
    );
  }

  async findOne(filter: MemoryFilter = {}) {
    return (
      this.documents.find((document) => this.matches(document, filter)) ?? null
    );
  }

  async insertOne(document: MemoryRecord) {
    const record = {
      ...document,
      _id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    };
    this.documents.push(record);
    return { insertedId: record._id, acknowledged: true };
  }

  async updateOne(
    filter: MemoryFilter,
    update: Record<string, unknown>,
    options: { upsert?: boolean } = {},
  ) {
    const existingIndex = this.documents.findIndex((document) =>
      this.matches(document, filter),
    );

    if (existingIndex === -1) {
      if (options.upsert) {
        const record = {
          ...filter,
          ...update,
          _id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        } as MemoryRecord;
        this.documents.push(record);
        return {
          matchedCount: 0,
          modifiedCount: 1,
          upsertedId: record._id,
          acknowledged: true,
        };
      }

      return { matchedCount: 0, modifiedCount: 0, acknowledged: true };
    }

    const current = this.documents[existingIndex] ?? {};
    const setPayload =
      (update as Record<string, unknown> & { $set?: MemoryRecord }).$set ?? {};
    const next = { ...current, ...setPayload } as MemoryRecord;
    this.documents[existingIndex] = next;

    return { matchedCount: 1, modifiedCount: 1, acknowledged: true };
  }

  find(filter: MemoryFilter = {}) {
    return {
      toArray: async () =>
        this.documents.filter((document) => this.matches(document, filter)),
    };
  }

  async countDocuments(filter: MemoryFilter = {}) {
    return this.documents.filter((document) => this.matches(document, filter))
      .length;
  }
}

class MemoryDb {
  private collections = new Map<string, MemoryCollection>();

  collection(name: string) {
    if (!this.collections.has(name)) {
      this.collections.set(name, new MemoryCollection());
    }

    return this.collections.get(name) as MemoryCollection;
  }
}

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
const dbName = process.env.MONGODB_DB || "neeyah-muse";

let cached: { client: MongoClient | null; db: Db | MemoryDb } | null = null;

export async function connectDB() {
  if (cached) {
    return cached;
  }

  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MongoDB URI not configured");
    }

    const client = new MongoClient(uri);
    await client.connect();
    const db = client.db(dbName);

    cached = { client, db };
    console.log("Connected to MongoDB");
    return cached;
  } catch (error) {
    console.warn(
      "MongoDB unavailable, using demo in-memory store:",
      error instanceof Error ? error.message : error,
    );
    const db = new MemoryDb();
    cached = { client: null, db };
    return cached;
  }
}

export async function getDB() {
  const { db } = await connectDB();
  return db;
}
