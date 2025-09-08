import amqplib from 'amqplib';

let channel: amqplib.Channel | null = null;

export async function connectRabbitMQ(): Promise<void> {
  if (channel) return; // Garante conexão única

  const RABBITMQ_URL = process.env.RABBITMQ_URL;
  if (!RABBITMQ_URL) {
    throw new Error('Variável de ambiente RABBITMQ_URL não está definida.');
  }

  try {
    const connection = await amqplib.connect(RABBITMQ_URL);
    channel = await connection.createChannel();
    console.log('✅ Conectado ao RabbitMQ!');
  } catch (error) {
    console.error('❌ Erro ao conectar ao RabbitMQ:', error);
    process.exit(1);
  }
}

export function getRabbitMQChannel(): amqplib.Channel {
  if (!channel) {
    throw new Error('Canal do RabbitMQ não conectado. Chame connectRabbitMQ primeiro.');
  }
  return channel;
}