import { Db, MongoClient } from "mongodb";

type MongoCache = {
  client: MongoClient | null;
  db: Db | null;
  promise: Promise<{ client: MongoClient; db: Db }> | null;
};

const globalForMongo = globalThis as typeof globalThis & {
  mongoCache?: MongoCache;
};

const cache = (globalForMongo.mongoCache ??= {
  client: null,
  db: null,
  promise: null,
});

export async function connectDB(): Promise<{ client: MongoClient; db: Db }> {
  if (cache.client && cache.db) {
    return { client: cache.client, db: cache.db };
  }

  if (!cache.promise) {
    const uri = process.env.MONGODB_URI;
    const dbName = process.env.MONGODB_DB;
    if (!uri || !dbName) {
      throw new Error("MONGODB_URI and MONGODB_DB must be configured.");
    }

    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 10_000,
      maxPoolSize: 20,
    });
    cache.promise = client
      .connect()
      .then((connectedClient) => {
        const db = connectedClient.db(dbName);
        cache.client = connectedClient;
        cache.db = db;
        return { client: connectedClient, db };
      })
      .catch((error: unknown) => {
        cache.promise = null;
        throw new Error(
          `MongoDB connection failed: ${error instanceof Error ? error.message : "unknown error"}`,
        );
      });
  }

  return cache.promise;
}

export async function getDB(): Promise<Db> {
  return (await connectDB()).db;
}