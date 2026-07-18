import { Payment } from '../payment.entity';
import { Order } from '../../order/order.entity';

export class PaymentMapper {
  static toResponse(payment: Payment) {
    return {
      id: payment.id,
      transactionId: payment.transactionId,
      stripePaymentIntentId: payment.stripePaymentIntentId,
      orderId: payment.orderId,
      amount: Number(payment.amount),
      status: payment.status,
      paymentMethod: payment.paymentMethod,
      order: payment.order ? this.orderToResponse(payment.order) : null,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    };
  }

  static toListResponse(payment: Payment) {
    return {
      id: payment.id,
      transactionId: payment.transactionId,
      stripePaymentIntentId: payment.stripePaymentIntentId,
      orderNumber: payment.order?.orderNumber ?? '',
      amount: Number(payment.amount),
      status: payment.status,
      paymentMethod: payment.paymentMethod,
      createdAt: payment.createdAt,
    };
  }

  private static orderToResponse(order: Order) {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      totalAmount: Number(order.totalAmount),
    };
  }
}
