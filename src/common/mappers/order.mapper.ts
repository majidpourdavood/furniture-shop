import { Injectable } from '@nestjs/common';
import { Order } from '../../modules/order/order.entity';
import { OrderItem } from '../../modules/order/order-item.entity';
import { Payment } from '../../modules/payment/payment.entity';
import {
  OrderResponse,
  OrderItemResponse,
  PaymentResponse,
} from './interfaces';

@Injectable()
export class OrderMapper {
  toPaymentResponse(
    payment: Payment | undefined | null,
  ): PaymentResponse | null {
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

  toOrderItemResponse(item: OrderItem): OrderItemResponse {
    return {
      id: item.id,
      variantId: item.variantId,
      sku: item.variant?.sku ?? '',
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      totalPrice: Number(item.totalPrice),
    };
  }

  toDetailResponse(order: Order): OrderResponse {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      totalAmount: Number(order.totalAmount),
      items: (order.items || []).map((item) => this.toOrderItemResponse(item)),
      payment: this.toPaymentResponse(order.payment),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }

  toListResponse(order: Order): OrderResponse {
    return this.toDetailResponse(order);
  }
}
