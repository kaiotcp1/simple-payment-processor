import { Router } from 'express';
import { makePaymentController } from '../../factory/MakePaymentFactory';
const paymentRoutes = Router();

paymentRoutes.post('/payments', (req, res) => makePaymentController().create(req, res));
paymentRoutes.get('/payments/status/:transactionId', (req, res) => makePaymentController().getStatus(req, res));

export { paymentRoutes };