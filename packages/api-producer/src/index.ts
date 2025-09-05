import express, { Request, Response } from 'express';
const result = dotenv.config();
import amqplib from 'amqplib';
import dotenv from 'dotenv';
import { randomUUID } from 'crypto';
import { connectDB, getDB } from './database';
import { connectRedis, getRedisClient } from './redisClient';


if (result.error) {
  console.error('❌ Erro fatal ao carregar o arquivo .env:', result.error);
}
const PORT = process.env.PORT || 3000;
const RABBITMQ_URL = process.env.RABBITMQ_URL || '';
const QUEUE_NAME = 'payment-queue';

let channel: amqplib.Channel | null = null

async function setupRabbitMQ() {
  if (!RABBITMQ_URL) {
    console.error('Variável de ambiente RABBITMQ_URL não está definida.');
    process.exit(1);
  }

  try {
    const connection = await amqplib.connect(RABBITMQ_URL);
    channel = await connection.createChannel();
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log('Conectado ao RabbitMQ e fila declarada');
  } catch (error) {
    console.error('Erro ao conectar ou configurar o RabbitMQ:', error);
    process.exit(1);
  }
}

const app = express();
app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.status(200).send('A API de pagamentos está viva!');
});

app.post('/payments', async (req: Request, res: Response) => {
  if (!channel) {
    return res.status(503).json({
      success: false,
      error: true,
      message: 'Serviço indisponível. Tente novamente mais tarde.'
    })
  }

  const { amount, user } = req.body;
  if (!amount || !user) {
    return res.status(400).json({
      success: false,
      error: true,
      message: 'Requisição inválida. Campos amount e user são obrigatórios.'
    })
  }

  const paymentInfo = {
    transactionId: randomUUID(),
    amount,
    user,
    status: 'PENDING',
    createdAt: new Date().toISOString()
  };

  try {
    await connectDB();
    const db = getDB();
    await db.collection('transactions').insertOne(paymentInfo);
    console.log(`Pagamento ${paymentInfo.transactionId} salvo no banco de dados`);

    const message = Buffer.from(JSON.stringify(paymentInfo));
    channel.sendToQueue(QUEUE_NAME, message, { persistent: true });
    console.log(`Pagamento ${paymentInfo.transactionId} enviado para a fila`)

    res.status(202).json({
      success: true,
      error: false,
      message: 'Pagamento recebido e está sendo processado.',
      data: paymentInfo
    });

  } catch (error) {
    console.error('Erro ao processar pagamento:', error);
    res.status(500).json({ success: false, error: true, message: 'Erro interno do servidor.' });
  }
});

app.get('/payments/status/:transactionId', async (req: Request, res: Response) => {
  const { transactionId } = req.params;
  const cacheKey = `transaction:${transactionId}`;

  try {
    await connectRedis();
    const redisClient = getRedisClient();

    // 2.1. TENTA BUSCAR DO CACHE (REDIS)
    const cachedStatus = await redisClient.get(cacheKey);

    if (cachedStatus) {
      console.log(`[CACHE HIT] Status para ${transactionId} encontrado no Redis.`);
      return res.status(200).json({
        success: true,
        source: 'cache',
        data: JSON.parse(cachedStatus)
      });
    }

    // 2.2. SE NÃO ACHOU NO CACHE, BUSCA DO BANCO (MONGODB)
    console.log(`[CACHE MISS] Status para ${transactionId} não encontrado no Redis. Buscando no DB...`);
    await connectDB();
    const db = getDB();
    const transaction = await db.collection('transactions').findOne({ transactionId });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transação não encontrada.' });
    }

    // 2.3. SALVA O RESULTADO NO CACHE PARA A PRÓXIMA VEZ
    // Define um tempo de expiração de 5 minutos (300 segundos)
    await redisClient.set(cacheKey, JSON.stringify(transaction), { EX: 300 });

    return res.status(200).json({
      success: true,
      source: 'database',
      data: transaction
    });

  } catch (error) {
    console.error('Erro ao consultar status:', error);
    res.status(500).json({ success: false, message: 'Erro interno do servidor.' });
  }
});

async function startServer() {
  await setupRabbitMQ();
  app.listen(PORT, () => {
    console.log(`🚀 API de pagamentos rodando na porta ${PORT}`);
  });
}

startServer();
