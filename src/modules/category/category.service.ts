import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Category } from './category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import { CategoryMapper } from './mappers/category.mapper';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async findAll(query: QueryCategoryDto) {
    const { name, isActive, page = 1, limit = 10 } = query;

    const where: Record<string, any> = {};

    if (name) {
      where.name = Like(`%${name}%`);
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [data, total] = await this.categoryRepository.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data: data.map((c) => CategoryMapper.toListResponse(c)),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number) {
    const category = await this.findEntityById(id);
    return CategoryMapper.toResponse(category);
  }

  async findEntityById(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({ where: { id } });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async create(createCategoryDto: CreateCategoryDto) {
    if (createCategoryDto.slug) {
      const existing = await this.categoryRepository.findOne({
        where: { slug: createCategoryDto.slug },
      });

      if (existing) {
        throw new ConflictException(
          `Category with slug "${createCategoryDto.slug}" already exists`,
        );
      }
    }

    const category = this.categoryRepository.create(createCategoryDto);
    const saved = await this.categoryRepository.save(category);
    return CategoryMapper.toResponse(saved);
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.findEntityById(id);

    if (updateCategoryDto.slug && updateCategoryDto.slug !== category.slug) {
      const existing = await this.categoryRepository.findOne({
        where: { slug: updateCategoryDto.slug },
      });

      if (existing) {
        throw new ConflictException(
          `Category with slug "${updateCategoryDto.slug}" already exists`,
        );
      }
    }

    Object.assign(category, updateCategoryDto);
    const saved = await this.categoryRepository.save(category);
    return CategoryMapper.toResponse(saved);
  }

  async remove(id: number): Promise<void> {
    const category = await this.findEntityById(id);
    await this.categoryRepository.remove(category);
  }
}
