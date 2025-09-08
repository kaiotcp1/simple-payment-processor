import { RedisClientType, createClient } from "redis";
import { ICacheService } from "../../domain/services/ICacheService";

export class RedisCacheAdapter implements ICacheService {
  private client: RedisClientType;
  private isConnected = false;

  constructor() {
    const REDIS_URI = process.env.REDIS_URI;
    if (!REDIS_URI) {
      throw new Error('Variável de ambiente REDIS_URI não definida.');
    }
    this.client = createClient({ url: REDIS_URI });
    this.client.on('error', (err) => console.error('❌ Erro no Cliente Redis:', err));
  }

  async connect(): Promise<void> {
    if (!this.isConnected) {
      await this.client.connect();
      this.isConnected = true;
      console.log('✅ Conectado ao Redis!');
    }
  }

  async get<T>(key: string): Promise<T | null> {
    const data = await this.client.get(key);
    return data ? JSON.parse(data) as T : null;
  }

  async set(key: string, value: any, ttlInSeconds: number): Promise<void> {
    await this.client.set(key, JSON.stringify(value), { EX: ttlInSeconds });
  }
}