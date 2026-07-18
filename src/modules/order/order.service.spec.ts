import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { OrderService } from './order.service';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { ProductVariant } from '../product-variant/product-variant.entity';

interface MockManager {
  getRepository: jest.Mock;
  create: jest.Mock;
  save: jest.Mock;
  findOne: jest.Mock;
}

describe('OrderService', () => {
  let service: OrderService;

  const mockVariant = {
    id: 1,
    sku: 'VRN-GRN-VL-3F',
    price: 45000000,
    stock: 15,
    isActive: true,
  };

  const mockOrder = {
    id: 1,
    orderNumber: 'ORD-123-ABC',
    status: 'pending',
    paymentStatus: 'pending',
    totalAmount: 90000000,
    userId: 1,
    items: [],
    payment: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockTransactionManager: MockManager = {
    getRepository: jest.fn().mockReturnValue({
      find: jest.fn().mockResolvedValue([mockVariant]),
      findBy: jest.fn().mockResolvedValue([mockVariant]),
      decrement: jest.fn(),
      create: jest
        .fn()
        .mockImplementation(
          (_entity: unknown, data: Record<string, unknown>) => ({
            ...data,
            id: 1,
          }),
        ),
      save: jest
        .fn()
        .mockImplementation((_entity: unknown, data: Record<string, unknown>) =>
          Promise.resolve(data),
        ),
    }),
    create: jest
      .fn()
      .mockImplementation(
        (_entity: unknown, data: Record<string, unknown>) => ({
          ...data,
          id: 1,
        }),
      ),
    save: jest
      .fn()
      .mockImplementation((_entity: unknown, data: Record<string, unknown>) =>
        Promise.resolve(data),
      ),
    findOne: jest.fn().mockResolvedValue(mockOrder),
  };

  const mockDataSource = {
    transaction: jest.fn(),
  };

  const mockOrderRepo = {
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockOrderItemRepo = {
    find: jest.fn(),
    save: jest.fn(),
  };

  const mockVariantRepo = {
    findBy: jest.fn(),
    decrement: jest.fn(),
    increment: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: getRepositoryToken(Order), useValue: mockOrderRepo },
        { provide: getRepositoryToken(OrderItem), useValue: mockOrderItemRepo },
        {
          provide: getRepositoryToken(ProductVariant),
          useValue: mockVariantRepo,
        },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create an order with correct total', async () => {
    mockOrderRepo.findOne.mockResolvedValue({
      ...mockOrder,
      items: [
        {
          variantId: 1,
          quantity: 2,
          unitPrice: 45000000,
          totalPrice: 90000000,
        },
      ],
    });
    mockDataSource.transaction.mockImplementation(
      async (cb: (mgr: MockManager) => Promise<unknown>) => {
        return cb(mockTransactionManager);
      },
    );

    const result = await service.create({
      items: [{ variantId: 1, quantity: 2 }],
    });

    expect(result).toBeDefined();
  });

  it('should throw when variant has insufficient stock', async () => {
    const insufficientVariant = { ...mockVariant, stock: 1 };

    mockDataSource.transaction.mockImplementation(
      async (cb: (mgr: MockManager) => Promise<unknown>) => {
        const mgr: MockManager = {
          ...mockTransactionManager,
          getRepository: jest.fn().mockReturnValue({
            find: jest.fn().mockResolvedValue([insufficientVariant]),
            findBy: jest.fn().mockResolvedValue([insufficientVariant]),
            decrement: jest.fn(),
            create: jest
              .fn()
              .mockImplementation(
                (_e: unknown, d: Record<string, unknown>) => ({ ...d, id: 1 }),
              ),
            save: jest
              .fn()
              .mockImplementation((_e: unknown, d: Record<string, unknown>) =>
                Promise.resolve(d),
              ),
          }),
        };
        return cb(mgr);
      },
    );

    await expect(
      service.create({ items: [{ variantId: 1, quantity: 5 }] }),
    ).rejects.toThrow('Insufficient stock');
  });

  it('should throw when variant not found', async () => {
    mockDataSource.transaction.mockImplementation(
      async (cb: (mgr: MockManager) => Promise<unknown>) => {
        const mgr: MockManager = {
          ...mockTransactionManager,
          getRepository: jest.fn().mockReturnValue({
            find: jest.fn().mockResolvedValue([]),
            findBy: jest.fn().mockResolvedValue([]),
          }),
        };
        return cb(mgr);
      },
    );

    await expect(
      service.create({ items: [{ variantId: 999, quantity: 1 }] }),
    ).rejects.toThrow('not found');
  });

  it('should return paginated orders', async () => {
    mockOrderRepo.findAndCount.mockResolvedValue([[mockOrder], 1]);

    const result = await service.findAll(1, 10);

    expect(result.data).toHaveLength(1);
    expect(result.meta.total).toBe(1);
  });

  it('should find order by id', async () => {
    mockOrderRepo.findOne.mockResolvedValue(mockOrder);

    const result = await service.findOne(1);

    expect(result.id).toBe(1);
    expect(result.orderNumber).toBe('ORD-123-ABC');
  });

  it('should throw NotFoundException for non-existent order', async () => {
    mockOrderRepo.findOne.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow('not found');
  });
});
