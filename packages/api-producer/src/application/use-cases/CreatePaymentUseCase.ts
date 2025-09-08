import { IPaymentRepository } from "../../domain/repositories/IPaymentRepository";
import { IMessageBroker } from "../../domain/services/IMessageBroker";
import { CreatePaymentInputDTO } from '../dtos/CreatePaymentInputDTO';
import { Payment } from "../../domain/entities/Payment";
import { randomUUID } from 'crypto';

export class CreatePaymentUseCase {
  constructor(
    private paymentRepository: IPaymentRepository,
    private messageBroker: IMessageBroker
  ) { }

  async execute(input: CreatePaymentInputDTO): Promise<Payment> {
    const payment: Payment = {
      transactionId: randomUUID(),
      amount: input.amount,
      user: input.user,
      creditCard: {
        holderName: input.creditCard.holderName,
        lastFourDigits: input.creditCard.number.slice(-4),
        expiryMonth: input.creditCard.expiryMonth,
        expiryYear: input.creditCard.expiryYear,
      },
      status: "PENDING",
      createdAt: new Date(),
    };

    await this.paymentRepository.save(payment);

    this.messageBroker.publish('payment_queue', JSON.stringify(payment));

    return payment;
  }
}