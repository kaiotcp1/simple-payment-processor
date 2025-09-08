import { Channel } from 'amqplib';
import { IMessageBroker } from '../../domain/services/IMessageBroker';

export class RabbitMQAdapter implements IMessageBroker {
  // A classe apenas recebe o canal pronto via injeção de dependência
  constructor(private channel: Channel) { }

  publish(queue: string, message: string): void {
    this.channel.assertQueue(queue, { durable: true });
    this.channel.sendToQueue(queue, Buffer.from(message), { persistent: true });
    console.log(`[RabbitMQ] Mensagem publicada na fila: ${queue}`);
  }
}