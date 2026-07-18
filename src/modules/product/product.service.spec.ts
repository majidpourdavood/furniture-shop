import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductService } from './product.service';
import { Product } from './product.entity';

describe('ProductService', () => {
  let service: ProductService;

  const mockProduct: Product = {
    id: 1,
    name: 'Mbl Verona',
    description: 'Mbl shen Verona',
    slug: 'mbl-verona',
    isActive: true,
    categoryId: 1,
    category: null,
    variants: [],
    media: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockQueryBuilder = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    andExists: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getCount: jest.fn().mockResolvedValue(1),
    getMany: jest.fn().mockResolvedValue([mockProduct]),
    subQuery: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    from: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
    getQuery: jest.fn().mockReturnValue('subquery'),
  };

  const mockRepo = {
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        { provide: getRepositoryToken(Product), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockRepo.createQueryBuilder.mockReturnValue(mockQueryBuilder);
  });

  it('should return paginated products', async () => {
    const result = await service.findAll({ page: 1, limit: 10 });

    expect(result.data).toHaveLength(1);
    expect(result.meta.total).toBe(1);
    expect(result.meta.page).toBe(1);
  });

  it('should filter products by category', async () => {
    const result = await service.findAll({
      page: 1,
      limit: 10,
      category: 'sofa',
    });

    expect(result.data).toBeDefined();
    expect(mockQueryBuilder.andWhere).toHaveBeenCalled();
  });

  it('should filter products by price range', async () => {
    const result = await service.findAll({
      page: 1,
      limit: 10,
      min_price: 1000,
      max_price: 5000,
    });

    expect(result.data).toBeDefined();
  });

  it('should filter in-stock products', async () => {
    const result = await service.findAll({
      page: 1,
      limit: 10,
      in_stock: true,
    });

    expect(result.data).toBeDefined();
  });

  it('should return product with full relations', async () => {
    mockRepo.findOne.mockResolvedValue({
      ...mockProduct,
      variants: [{ id: 1, sku: 'VRN-GRN-VL-3F', price: 45000000, stock: 15 }],
    });

    const result = await service.findOne(1);

    expect(result.id).toBe(1);
    expect(result.name).toBe('Mbl Verona');
    expect(result.variants).toHaveLength(1);
  });

  it('should throw NotFoundException for non-existent product', async () => {
    mockRepo.findOne.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow('not found');
  });

  it('should create a product', async () => {
    mockRepo.create.mockReturnValue(mockProduct);
    mockRepo.save.mockResolvedValue(mockProduct);

    const result = await service.create({
      name: 'Mbl Verona',
      categoryId: 1,
    });

    expect(result.name).toBe('Mbl Verona');
  });
});
