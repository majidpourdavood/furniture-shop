import { Order } from '../order.entity';
import { OrderItem } from '../order-item.entity';
import { Payment } from '../../payment/payment.entity';

export class OrderMapper {
  static paymentToResponse(payment: Payment | undefined | null) {
    if (!payment) return null;
    return {
      id: payment.id,
      transactionId: payment.transactionId,
      amount: Number(payment.amount),
      status: payment.status,
      paymentMethod: payment.paymentMethod ?? null,
      createdAt: payment.createdAt,
    };
  }

  static itemToResponse(item: OrderItem) {
    return {
      id: item.id,
      variantId: item.variantId,
      sku: item.variant?.sku ?? '',
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      totalPrice: Number(item.totalPrice),
    };
  }

  static toResponse(order: Order) {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      totalAmount: Number(order.totalAmount),
      userId: order.userId,
      items: (order.items || []).map((item) => this.itemToResponse(item)),
      payment: this.paymentToResponse(order.payment),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }

  static toListResponse(order: Order) {
    return this.toResponse(order);
  }
}
