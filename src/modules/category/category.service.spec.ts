import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CategoryService } from './category.service';
import { Category } from './category.entity';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('CategoryService', () => {
  let service: CategoryService;

  const mockCategory: Category = {
    id: 1,
    name: 'Mobl',
    description: 'Moblhat',
    slug: 'sofa',
    isActive: true,
    products: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRepo = {
    find: jest.fn(),
    findAndCount: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoryService,
        { provide: getRepositoryToken(Category), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<CategoryService>(CategoryService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return categories with pagination', async () => {
    mockRepo.findAndCount.mockResolvedValue([[mockCategory], 1]);

    const result = await service.findAll({ page: 1, limit: 10 });

    expect(result.data).toHaveLength(1);
    expect(result.meta.total).toBe(1);
    expect(result.data[0].name).toBe('Mobl');
  });

  it('should return a category by id', async () => {
    mockRepo.findOne.mockResolvedValue(mockCategory);

    const result = await service.findOne(1);

    expect(result.id).toBe(1);
    expect(result.name).toBe('Mobl');
  });

  it('should throw NotFoundException for non-existent category', async () => {
    mockRepo.findOne.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('should create a new category', async () => {
    const newCategory = { ...mockCategory, id: 2, name: 'Miz' };
    mockRepo.findOne.mockResolvedValue(null);
    mockRepo.create.mockReturnValue(newCategory);
    mockRepo.save.mockResolvedValue(newCategory);

    const result = await service.create({ name: 'Miz', slug: 'table' });

    expect(result.name).toBe('Miz');
    expect(mockRepo.create).toHaveBeenCalled();
    expect(mockRepo.save).toHaveBeenCalled();
  });

  it('should throw ConflictException when slug already exists on create', async () => {
    mockRepo.findOne.mockResolvedValue(mockCategory);

    await expect(
      service.create({ name: 'Test', slug: 'sofa' }),
    ).rejects.toThrow(ConflictException);
  });

  it('should update a category', async () => {
    mockRepo.findOne.mockResolvedValue(mockCategory);
    mockRepo.save.mockResolvedValue({ ...mockCategory, name: 'Moblat' });

    const result = await service.update(1, { name: 'Moblat' });

    expect(result.name).toBe('Moblat');
  });

  it('should delete a category', async () => {
    mockRepo.findOne.mockResolvedValue(mockCategory);
    mockRepo.remove.mockResolvedValue(undefined);

    await service.remove(1);

    expect(mockRepo.remove).toHaveBeenCalledWith(mockCategory);
  });
});
