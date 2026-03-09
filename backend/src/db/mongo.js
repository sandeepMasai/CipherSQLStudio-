import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

let db;

export async function connectMongo() {
  if (db) return db;
  await client.connect();
  db = client.db(process.env.MONGODB_DB || 'cipher_sql_studio');
  return db;
}

export function getDb() {
  if (!db) throw new Error('MongoDB not connected. Call connectMongo() first.');
  return db;
}
