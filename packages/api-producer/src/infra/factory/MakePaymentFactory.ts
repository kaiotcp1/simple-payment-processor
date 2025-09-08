import { PaymentController } from '../http/controllers/PaymentController';
import { CreatePaymentUseCase } from '../../application/use-cases/CreatePaymentUseCase';
import { GetPaymentStatusUseCase } from '../../application/use-cases/GetPaymentStatusUseCase';
import { MongoPaymentRepository } from '../database/repositories/MongoPaymentRepository';

import { cacheService } from '../../index';
import { getRabbitMQChannel } from '../messaging/connection';
import { RabbitMQAdapter } from '../messaging/RabbitMQAdapter';

export const makePaymentController = (): PaymentController => {
  const paymentRepository = new MongoPaymentRepository();
  const rabbitMQChannel = getRabbitMQChannel();
  const messageBroker = new RabbitMQAdapter(rabbitMQChannel);
  const createPaymentUseCase = new CreatePaymentUseCase(paymentRepository, messageBroker);
  const getPaymentStatusUseCase = new GetPaymentStatusUseCase(paymentRepository, cacheService);

  const paymentController = new PaymentController(createPaymentUseCase, getPaymentStatusUseCase);

  return paymentController;
};