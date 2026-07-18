import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductVariantService } from './product-variant.service';
import { ProductVariant } from './product-variant.entity';
import { VariantAttributeValue } from './variant-attribute-value.entity';
import { NotFoundException } from '@nestjs/common';

describe('ProductVariantService', () => {
  let service: ProductVariantService;

  const mockVariant: ProductVariant = {
    id: 1,
    sku: 'VRN-GRN-VL-3F',
    price: 45000000,
    stock: 15,
    isActive: true,
    productId: 1,
    product: null,
    media: [],
    attributeValues: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockVariantRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    decrement: jest.fn(),
    increment: jest.fn(),
  };

  const mockVavRepo = {
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductVariantService,
        {
          provide: getRepositoryToken(ProductVariant),
          useValue: mockVariantRepo,
        },
        {
          provide: getRepositoryToken(VariantAttributeValue),
          useValue: mockVavRepo,
        },
      ],
    }).compile();

    service = module.get<ProductVariantService>(ProductVariantService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should find variants by product', async () => {
    mockVariantRepo.find.mockResolvedValue([mockVariant]);

    const result = await service.findByProduct(1);

    expect(result).toHaveLength(1);
    expect(result[0].sku).toBe('VRN-GRN-VL-3F');
  });

  it('should find variant by id', async () => {
    mockVariantRepo.findOne.mockResolvedValue(mockVariant);

    const result = await service.findOne(1);

    expect(result.id).toBe(1);
    expect(result.price).toBe(45000000);
  });

  it('should throw NotFoundException for non-existent variant', async () => {
    mockVariantRepo.findOne.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('should create a variant with attribute values', async () => {
    mockVariantRepo.create.mockReturnValue(mockVariant);
    mockVariantRepo.save.mockResolvedValue({ ...mockVariant, id: 1 });
    mockVavRepo.create.mockImplementation((d: VariantAttributeValue) => d);
    mockVavRepo.save.mockResolvedValue([] as VariantAttributeValue[]);
    mockVariantRepo.findOne.mockResolvedValue({
      ...mockVariant,
      attributeValues: [
        {
          id: 1,
          attributeValue: {
            id: 1,
            value: 'Sabz',
            attribute: { name: 'Color' },
          },
        },
      ],
    });

    const result = await service.create({
      sku: 'VRN-GRN-VL-3F',
      price: 45000000,
      stock: 15,
      productId: 1,
      attributeValues: [{ attributeValueId: 1 }],
    });

    expect(result).toBeDefined();
    expect(mockVavRepo.save).toHaveBeenCalled();
  });

  it('should decrement stock', async () => {
    mockVariantRepo.decrement.mockResolvedValue(undefined);

    await service.decrementStock(1, 2);

    expect(mockVariantRepo.decrement).toHaveBeenCalledWith(
      { id: 1 },
      'stock',
      2,
    );
  });

  it('should increment stock', async () => {
    mockVariantRepo.increment.mockResolvedValue(undefined);

    await service.incrementStock(1, 5);

    expect(mockVariantRepo.increment).toHaveBeenCalledWith(
      { id: 1 },
      'stock',
      5,
    );
  });
});
