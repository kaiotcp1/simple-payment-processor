import { Payment } from "../../../domain/entities/Payment";
import { IPaymentRepository } from "../../../domain/repositories/IPaymentRepository";
import { getDB } from "../database";
import { WithId, Document } from 'mongodb';

function fromMongoToPayment(doc: WithId<Document>): Payment {
  return {
    transactionId: doc.transactionId,
    amount: doc.amount,
    creditCard: doc.creditCard,
    user: doc.user,
    status: doc.status,
    createdAt: doc.createdAt,
    processedAt: doc.processedAt
  };
}

export class MongoPaymentRepository implements IPaymentRepository {
  async save(payment: Payment): Promise<void> {
    const db = getDB();
    await db.collection('transactions').insertOne(payment);
  }

  async findByTransactionId(transactionId: string): Promise<Payment | null> {
    const db = getDB();
    const data = await db.collection('transactions').findOne({ transactionId });

    if (!data) return null;

    return fromMongoToPayment(data);
  }
}