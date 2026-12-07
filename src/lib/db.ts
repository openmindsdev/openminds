import { MongoClient } from "mongodb";

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is missing in .env.local");
}

const uri = process.env.MONGODB_URI;
const globalForMongo = globalThis as unknown as { _mongoClientPromise?: Promise<MongoClient> };

const clientPromise =
  globalForMongo._mongoClientPromise ??
  (globalForMongo._mongoClientPromise = new MongoClient(uri).connect());

export async function getReposCollection() {
  const client = await clientPromise;
  return client.db("openminds").collection("repositories");
}
