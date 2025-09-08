import { Payment } from "../entities/Payment";

export interface IPaymentRepository {
  save(payment: Payment): Promise<void>
  findByTransactionId(transactionId: string): Promise<Payment | null>
}