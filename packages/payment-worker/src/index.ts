import dotenv from 'dotenv';
dotenv.config();
import amqplib from 'amqplib';
import { connectDB, getDB } from './database';


const RABBITMQ_URL = process.env.RABBITMQ_URL || '';
const QUEUE_NAME = 'payment-queue';

interface PaymentInfo {
  transactionId: string;
  amount: number;
  user: string;
  status: string;
  createdAt: string;
}

async function connectAndConsume() {
  if (!RABBITMQ_URL) {
    console.error('Variável de ambiente RABBITMQ_URL não está definida.');
    process.exit(1);
  }

  try {
    await connectDB();
    const db = getDB();
    const connection = await amqplib.connect(RABBITMQ_URL);
    console.log('Conectado ao RabbitMQ');

    // Criar um canal
    const channel = await connection.createChannel();

    //Declara a fila (cria se não existir)
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log(`Aguardando mensagens na fila: ${QUEUE_NAME}`);

    channel.consume(QUEUE_NAME, async (msg) => {
      if (msg === null) return;

      const messageData = JSON.parse(msg.content.toString()) as PaymentInfo;
      console.log(`[x] Pagamento recebido: ${messageData.transactionId}`);

      try {
        // 1. SIMULAMOS o tempo que o processamento leva
        console.log(`[|] Processando pagamento ${messageData.transactionId}...`);
        await new Promise(resolve => setTimeout(resolve, 2000));

        const isApproved = Math.random() > 0.2;
        const newStatus = isApproved ? 'APPROVED' : 'DECLINED';

        // 2. ATUALIZAMOS o banco de dados
        await db.collection('transactions').updateOne(
          { transactionId: messageData.transactionId },
          { $set: { status: newStatus, processedAt: new Date().toISOString() } }
        );

        // 3. SÓ ENTÃO confirmamos que a mensagem foi processada com sucesso
        channel.ack(msg);
        console.log(`[✓] Pagamento ${messageData.transactionId} processado. Status: ${newStatus}`);

      } catch (error) {
        console.error(`[!] Erro ao processar ${messageData.transactionId}:`, error);
        // 4. AVISAMOS ao RabbitMQ que deu erro (nack) e não re-enfileiramos a mensagem
        channel.nack(msg, false, false);
      }
    }, { noAck: false }); // `noAck: false` nos obriga a confirmar a mensagem
  } catch (error) {
    console.error('Erro ao conectar ou consumir mensagens:', error);
  };
};

connectAndConsume();