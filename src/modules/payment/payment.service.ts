import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Stripe from 'stripe';
import { Payment } from './payment.entity';
import { Order } from '../order/order.entity';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';
import { PaymentStatus } from '../../common/enums/payment-status.enum';
import { OrderStatus } from '../../common/enums/order-status.enum';
import { PaymentMapper } from './mappers/payment.mapper';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  private readonly stripe: Stripe;

  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
  ) {
    const key = process.env.STRIPE_SECRET_KEY || 'sk_test_mock';
    this.stripe = new Stripe(key);
  }

  async createPaymentIntent(dto: CreatePaymentIntentDto) {
    const order = await this.orderRepo.findOne({ where: { id: dto.orderId } });
    if (!order) {
      throw new NotFoundException(`Order ${dto.orderId} not found`);
    }

    const existing = await this.paymentRepo.findOne({
      where: { orderId: order.id, status: PaymentStatus.COMPLETED },
    });
    if (existing) {
      throw new BadRequestException('Order is already paid');
    }

    const amountInCents = Math.round(Number(order.totalAmount));
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'usd',
      metadata: { orderId: String(order.id), orderNumber: order.orderNumber },
    });

    const payment = this.paymentRepo.create({
      transactionId: paymentIntent.id,
      stripePaymentIntentId: paymentIntent.id,
      orderId: order.id,
      amount: order.totalAmount,
      status: PaymentStatus.PENDING,
      paymentMethod: 'stripe',
    });
    const saved = await this.paymentRepo.save(payment);

    return {
      clientSecret: paymentIntent.client_secret,
      paymentId: saved.id,
      stripePaymentIntentId: paymentIntent.id,
    };
  }

  async handleWebhook(rawBody: Buffer, sig: string) {
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_mock';
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(rawBody, sig, endpointSecret);
    } catch (err) {
      this.logger.error(
        `Webhook signature verification failed: ${(err as Error).message}`,
      );
      throw new BadRequestException('Invalid webhook signature');
    }

    this.logger.log(`Stripe webhook received: ${event.type}`);

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const pi = event.data.object;
        await this.handlePaymentSucceeded(pi);
        break;
      }
      case 'payment_intent.payment_failed': {
        const pi = event.data.object;
        await this.handlePaymentFailed(pi);
        break;
      }
    }

    return { received: true };
  }

  private async handlePaymentSucceeded(pi: Stripe.PaymentIntent) {
    const payment = await this.paymentRepo.findOne({
      where: { stripePaymentIntentId: pi.id },
    });
    if (!payment) {
      this.logger.warn(`No payment record for PaymentIntent ${pi.id}`);
      return;
    }

    payment.status = PaymentStatus.COMPLETED;
    await this.paymentRepo.save(payment);

    const order = await this.orderRepo.findOne({
      where: { id: payment.orderId },
    });
    if (order) {
      order.paymentStatus = PaymentStatus.COMPLETED;
      order.status = OrderStatus.CONFIRMED;
      await this.orderRepo.save(order);
    }
  }

  private async handlePaymentFailed(pi: Stripe.PaymentIntent) {
    const payment = await this.paymentRepo.findOne({
      where: { stripePaymentIntentId: pi.id },
    });
    if (!payment) return;

    payment.status = PaymentStatus.FAILED;
    await this.paymentRepo.save(payment);

    const order = await this.orderRepo.findOne({
      where: { id: payment.orderId },
    });
    if (order) {
      order.paymentStatus = PaymentStatus.FAILED;
      await this.orderRepo.save(order);
    }
  }

  async processPayment(dto: {
    orderNumber: string;
    transactionId: string;
    amount: number;
    status: PaymentStatus;
    paymentMethod?: string;
  }) {
    const order = await this.orderRepo.findOne({
      where: { orderNumber: dto.orderNumber },
    });
    if (!order)
      throw new NotFoundException(`Order ${dto.orderNumber} not found`);

    if (dto.amount !== Number(order.totalAmount)) {
      throw new BadRequestException(`Payment amount mismatch`);
    }

    const existingPayment = await this.paymentRepo.findOne({
      where: { orderId: order.id, status: PaymentStatus.COMPLETED },
    });
    if (existingPayment) throw new BadRequestException('Order is already paid');

    const payment = this.paymentRepo.create({
      transactionId: dto.transactionId,
      orderId: order.id,
      amount: dto.amount,
      status: dto.status,
      paymentMethod: dto.paymentMethod || 'test',
    });
    const saved = await this.paymentRepo.save(payment);

    if (dto.status === PaymentStatus.COMPLETED) {
      order.paymentStatus = PaymentStatus.COMPLETED;
      order.status = OrderStatus.CONFIRMED;
      await this.orderRepo.save(order);
    } else if (dto.status === PaymentStatus.FAILED) {
      order.paymentStatus = PaymentStatus.FAILED;
      await this.orderRepo.save(order);
    }

    return PaymentMapper.toResponse(saved);
  }

  async findByOrder(orderId: number) {
    const payments = await this.paymentRepo.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });
    return payments.map((p) => PaymentMapper.toListResponse(p));
  }

  async findOne(id: number) {
    const payment = await this.paymentRepo.findOne({
      where: { id },
      relations: { order: true },
    });
    if (!payment)
      throw new NotFoundException(`Payment with ID ${id} not found`);
    return PaymentMapper.toResponse(payment);
  }
}
