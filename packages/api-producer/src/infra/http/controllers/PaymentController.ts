import { Request, Response } from 'express';
import { GetPaymentStatusUseCase } from '../../../application/use-cases/GetPaymentStatusUseCase';
import { CreatePaymentUseCase } from '../../../application/use-cases/CreatePaymentUseCase';

export class PaymentController {
  constructor(
    private createPaymentUseCase: CreatePaymentUseCase,
    private getPaymentStatusUseCase: GetPaymentStatusUseCase
  ) { }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const { amount, user, creditCard } = req.body;

      // Validação de entrada básica
      if (!amount || !user || !creditCard) {
        return res.status(400).json({ message: 'Dados de pagamento incompletos.' });
      }

      const payment = await this.createPaymentUseCase.execute({ amount, user, creditCard });

      return res.status(202).json({
        message: 'Pagamento recebido e está sendo processado.',
        data: payment,
      });
    } catch (error) {
      console.error('Erro no PaymentController:', error);
      return res.status(500).json({ message: 'Erro interno do servidor.' });
    }
  }

  // O método getStatus continua igual
  async getStatus(req: Request, res: Response): Promise<Response> {
    try {
      const { transactionId } = req.params;
      const result = await this.getPaymentStatusUseCase.execute(transactionId);
      if (!result.data) {
        return res.status(404).json({ message: 'Transação não encontrada.' });
      }
      return res.status(200).json(result);
    } catch (error) {
      console.error('Erro no PaymentController:', error);
      return res.status(500).json({ message: 'Erro interno do servidor.' });
    }
  }
}