import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { ProductVariant } from '../product-variant/product-variant.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderStatus } from '../../common/enums/order-status.enum';
import { PaymentStatus } from '../../common/enums/payment-status.enum';
import { OrderMapper } from './mappers/order.mapper';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(ProductVariant)
    private readonly variantRepo: Repository<ProductVariant>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateOrderDto) {
    return this.dataSource.transaction(async (manager) => {
      const variantIds = dto.items.map((i) => i.variantId);
      const variants = await manager
        .getRepository(ProductVariant)
        .find({ where: { id: In(variantIds) } });

      if (variants.length !== variantIds.length) {
        throw new BadRequestException('One or more variants not found');
      }

      const variantMap = new Map(variants.map((v) => [v.id, v]));

      for (const item of dto.items) {
        const variant = variantMap.get(item.variantId);
        if (!variant) {
          throw new BadRequestException(`Variant ${item.variantId} not found`);
        }
        if (variant.stock < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for variant ${variant.sku}. Available: ${variant.stock}, Requested: ${item.quantity}`,
          );
        }
        if (!variant.isActive) {
          throw new BadRequestException(
            `Variant ${variant.sku} is not available`,
          );
        }
      }

      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

      const order = manager.create(Order, {
        orderNumber,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
        userId: 1,
      });
      const savedOrder = await manager.save(Order, order);

      let totalAmount = 0;
      const orderItems: OrderItem[] = [];

      for (const item of dto.items) {
        const variant = variantMap.get(item.variantId)!;
        const unitPrice = Number(variant.price);
        const itemTotal = unitPrice * item.quantity;
        totalAmount += itemTotal;

        const orderItem = manager.create(OrderItem, {
          orderId: savedOrder.id,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice,
          totalPrice: itemTotal,
        });
        orderItems.push(orderItem);

        await manager
          .getRepository(ProductVariant)
          .decrement({ id: item.variantId }, 'stock', item.quantity);
      }

      await manager.save(OrderItem, orderItems);

      savedOrder.totalAmount = totalAmount;
      await manager.save(Order, savedOrder);

      const createdOrder = await manager.findOne(Order, {
        where: { id: savedOrder.id },
        relations: {
          items: {
            variant: {
              attributeValues: { attributeValue: { attribute: true } },
            },
          },
          payment: true,
        },
      });

      if (!createdOrder) {
        throw new NotFoundException(`Order with ID ${savedOrder.id} not found`);
      }

      return OrderMapper.toResponse(createdOrder);
    });
  }

  async findOne(id: number) {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: {
        items: {
          variant: {
            attributeValues: { attributeValue: { attribute: true } },
          },
        },
        payment: true,
      },
    });
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    return OrderMapper.toResponse(order);
  }

  async findByOrderNumber(orderNumber: string) {
    const order = await this.orderRepo.findOne({
      where: { orderNumber },
      relations: {
        items: { variant: true },
        payment: true,
      },
    });
    if (!order) {
      throw new NotFoundException(`Order ${orderNumber} not found`);
    }
    return OrderMapper.toResponse(order);
  }

  async findAll(page = 1, limit = 10) {
    const [orders, total] = await this.orderRepo.findAndCount({
      relations: { items: true, payment: true },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      data: orders.map((o) => OrderMapper.toResponse(o)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateStatus(id: number, status: OrderStatus) {
    // findOne returns mapped object, need to get entity for update
    const entity = await this.orderRepo.findOneBy({ id });
    if (!entity) throw new NotFoundException(`Order ${id} not found`);
    entity.status = status;
    await this.orderRepo.save(entity);
    return this.findOne(id);
  }
}
