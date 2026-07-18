import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PaymentService } from './payment.service';
import { Payment } from './payment.entity';
import { Order } from '../order/order.entity';
import { PaymentStatus } from '../../common/enums/payment-status.enum';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('PaymentService', () => {
  let service: PaymentService;

  const mockOrder = {
    id: 1,
    orderNumber: 'ORD-123-ABC',
    totalAmount: 90000000,
    status: 'pending',
    paymentStatus: 'pending',
  };

  const mockPayment = {
    id: 1,
    transactionId: 'TXN-123',
    orderId: 1,
    amount: 90000000,
    status: PaymentStatus.COMPLETED,
    paymentMethod: 'test',
    order: { ...mockOrder },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockOrderRepo = {
    findOne: jest.fn(),
    save: jest.fn(),
  };

  const mockPaymentRepo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        { provide: getRepositoryToken(Payment), useValue: mockPaymentRepo },
        { provide: getRepositoryToken(Order), useValue: mockOrderRepo },
      ],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should process a successful payment', async () => {
    mockOrderRepo.findOne.mockResolvedValue(mockOrder);
    mockPaymentRepo.findOne.mockResolvedValue(null);
    mockPaymentRepo.create.mockReturnValue(mockPayment);
    mockPaymentRepo.save.mockResolvedValue(mockPayment);
    mockOrderRepo.save.mockResolvedValue({
      ...mockOrder,
      paymentStatus: PaymentStatus.COMPLETED,
    });

    const result = await service.processPayment({
      orderNumber: 'ORD-123-ABC',
      transactionId: 'TXN-123',
      amount: 90000000,
      status: PaymentStatus.COMPLETED,
      paymentMethod: 'test',
    });

    expect(result.status).toBe(PaymentStatus.COMPLETED);
    expect(mockOrderRepo.save).toHaveBeenCalled();
  });

  it('should throw when order not found', async () => {
    mockOrderRepo.findOne.mockResolvedValue(null);

    await expect(
      service.processPayment({
        orderNumber: 'INVALID',
        transactionId: 'TXN-123',
        amount: 90000000,
        status: PaymentStatus.COMPLETED,
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw when payment amount does not match order total', async () => {
    mockOrderRepo.findOne.mockResolvedValue(mockOrder);

    await expect(
      service.processPayment({
        orderNumber: 'ORD-123-ABC',
        transactionId: 'TXN-123',
        amount: 50000000,
        status: PaymentStatus.COMPLETED,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw when order is already paid', async () => {
    mockOrderRepo.findOne.mockResolvedValue(mockOrder);
    mockPaymentRepo.findOne.mockResolvedValue(mockPayment);

    await expect(
      service.processPayment({
        orderNumber: 'ORD-123-ABC',
        transactionId: 'TXN-456',
        amount: 90000000,
        status: PaymentStatus.COMPLETED,
      }),
    ).rejects.toThrow('already paid');
  });

  it('should process a failed payment and update order', async () => {
    mockOrderRepo.findOne.mockResolvedValue(mockOrder);
    mockPaymentRepo.findOne.mockResolvedValue(null);
    const failedPayment = {
      ...mockPayment,
      status: PaymentStatus.FAILED,
      order: { ...mockOrder },
    };
    mockPaymentRepo.create.mockReturnValue(failedPayment);
    mockPaymentRepo.save.mockResolvedValue(failedPayment);
    mockOrderRepo.save.mockResolvedValue({
      ...mockOrder,
      paymentStatus: PaymentStatus.FAILED,
    });

    const result = await service.processPayment({
      orderNumber: 'ORD-123-ABC',
      transactionId: 'TXN-FAIL',
      amount: 90000000,
      status: PaymentStatus.FAILED,
    });

    expect(result.status).toBe(PaymentStatus.FAILED);
  });

  it('should find payments by order', async () => {
    mockPaymentRepo.find.mockResolvedValue([
      { ...mockPayment, order: { ...mockOrder } },
    ]);

    const result = await service.findByOrder(1);

    expect(result).toHaveLength(1);
    expect(result[0].orderNumber).toBe('ORD-123-ABC');
  });
});
