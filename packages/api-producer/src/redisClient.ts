import { createClient } from 'redis';

// O tipo `RedisClientType` nos dá o autocomplete para os comandos do Redis
export type RedisClientType = ReturnType<typeof createClient>;
let redisClient: RedisClientType;

export async function connectRedis() {
  const REDIS_URI = process.env.REDIS_URI;
  if (!REDIS_URI) {
    console.error('❌ Variável de ambiente REDIS_URI não definida.');
    process.exit(1);
  }

  // Cria o cliente Redis
  redisClient = createClient({ url: REDIS_URI });

  redisClient.on('error', (err) => console.error('❌ Erro no Cliente Redis:', err));

  try {
    await redisClient.connect();
    console.log('✅ Conectado ao Redis!');
  } catch (error) {
    console.error('❌ Falha ao conectar ao Redis:', error);
    process.exit(1);
  }
}

export function getRedisClient(): RedisClientType {
  if (!redisClient) {
    throw new Error('Cliente Redis não conectado. Chame connectRedis primeiro.');
  }
  return redisClient;
}