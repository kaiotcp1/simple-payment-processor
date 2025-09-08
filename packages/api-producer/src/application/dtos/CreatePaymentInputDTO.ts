import { CreditCard } from "../../domain/entities/CreditCard";
import { User } from "../../domain/entities/User";

export interface CreatePaymentInputDTO {
  amount: number;
  user: User;
  creditCard: CreditCard;
}