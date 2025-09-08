import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import { connectDB } from './infra/database/database';
import { paymentRoutes } from './infra/http/routes/routes';

import { RedisCacheAdapter } from './infra/cache/RedisCacheAdapter';
import { connectRabbitMQ } from './infra/messaging/connection';

export const cacheService = new RedisCacheAdapter();

const PORT = process.env.API_PORT || 5001;

async function bootstrap() {
  await connectDB();
  await cacheService.connect();
  await connectRabbitMQ();
  const app = express();
  app.use(express.json());
  app.use(paymentRoutes);

  app.listen(PORT, () => {
    console.log(`🚀 API de pagamentos rodando na porta ${PORT}`);
  });
}

bootstrap();