import { CreditCard } from "./CreditCard";
import { User } from "./User";

export type PaymentStatus = 'PENDING' | 'APPROVED' | 'DECLINED';

export interface Payment {
  transactionId: string;
  amount: number;
  creditCard: Omit<CreditCard, 'cvv' | 'number'> & { lastFourDigits: string };
  user: User;
  status: PaymentStatus;
  createdAt: Date;
  processedAt?: Date;
}