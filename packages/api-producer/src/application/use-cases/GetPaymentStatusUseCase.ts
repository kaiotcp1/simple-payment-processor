import { IPaymentRepository } from '../../domain/repositories/IPaymentRepository';
import { ICacheService } from '../../domain/services/ICacheService';
import { Payment } from '../../domain/entities/Payment';

export class GetPaymentStatusUseCase {
  constructor(
    private paymentRepository: IPaymentRepository,
    private cacheService: ICacheService
  ) { }

  async execute(transactionId: string): Promise<{ source: 'cache' | 'database', data: Payment | null }> {
    const cacheKey = `transaction:${transactionId}`;

    const cachedPayment = await this.cacheService.get<Payment>(cacheKey);
    if (cachedPayment) {
      return { source: 'cache', data: cachedPayment };
    }

    const payment = await this.paymentRepository.findByTransactionId(transactionId);
    if (payment) {
      await this.cacheService.set(cacheKey, payment, 300); // 5 min TTL
    }

    return { source: 'database', data: payment };
  }
}