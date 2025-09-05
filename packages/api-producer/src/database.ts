// arquivo: packages/api-producer/src/database.ts
import { MongoClient, Db } from 'mongodb';

let db: Db;

export async function connectDB() {
  if (db) return;

  const MONGODB_URI = process.env.MONGODB_URI || '';

  if (!MONGODB_URI) {
    console.error('Variável de ambiente MONGODB_URI não está definida.');
    process.exit(1);
  }
  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db();
    console.log('✅ Conectado ao MongoDB!');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
}

export function getDB() {
  if (!db) {
    throw new Error('Banco de dados não conectado.');
  }
  return db;
}