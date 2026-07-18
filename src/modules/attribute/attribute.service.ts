import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Attribute } from './attribute.entity';
import { AttributeValue } from './attribute-value.entity';
import { CreateAttributeDto } from './dto/create-attribute.dto';
import { CreateAttributeValueDto } from './dto/create-attribute-value.dto';
import { QueryAttributeDto } from './dto/query-attribute.dto';

@Injectable()
export class AttributeService {
  constructor(
    @InjectRepository(Attribute)
    private readonly attributeRepository: Repository<Attribute>,
    @InjectRepository(AttributeValue)
    private readonly attributeValueRepository: Repository<AttributeValue>,
  ) {}

  async findAll(
    query: QueryAttributeDto,
  ): Promise<{ data: Attribute[]; total: number }> {
    const { name, page = 1, limit = 10 } = query;

    const where: Record<string, any> = {};

    if (name) {
      where.name = Like(`%${name}%`);
    }

    const [data, total] = await this.attributeRepository.findAndCount({
      where,
      relations: { values: true },
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { data, total };
  }

  async findOne(id: number): Promise<Attribute> {
    const attribute = await this.attributeRepository.findOne({
      where: { id },
      relations: { values: true },
    });

    if (!attribute) {
      throw new NotFoundException(`Attribute with ID ${id} not found`);
    }

    return attribute;
  }

  async create(createAttributeDto: CreateAttributeDto): Promise<Attribute> {
    const existing = await this.attributeRepository.findOne({
      where: { name: createAttributeDto.name },
    });

    if (existing) {
      throw new ConflictException(
        `Attribute with name "${createAttributeDto.name}" already exists`,
      );
    }

    const attribute = this.attributeRepository.create(createAttributeDto);
    return this.attributeRepository.save(attribute);
  }

  async update(
    id: number,
    createAttributeDto: Partial<CreateAttributeDto>,
  ): Promise<Attribute> {
    const attribute = await this.findOne(id);

    if (createAttributeDto.name && createAttributeDto.name !== attribute.name) {
      const existing = await this.attributeRepository.findOne({
        where: { name: createAttributeDto.name },
      });

      if (existing) {
        throw new ConflictException(
          `Attribute with name "${createAttributeDto.name}" already exists`,
        );
      }
    }

    Object.assign(attribute, createAttributeDto);
    return this.attributeRepository.save(attribute);
  }

  async remove(id: number): Promise<void> {
    const attribute = await this.findOne(id);
    await this.attributeRepository.remove(attribute);
  }

  async addValue(
    attributeId: number,
    createAttributeValueDto: CreateAttributeValueDto,
  ): Promise<AttributeValue> {
    await this.findOne(attributeId);

    const existingValue = await this.attributeValueRepository.findOne({
      where: {
        attributeId,
        value: createAttributeValueDto.value,
      },
    });

    if (existingValue) {
      throw new ConflictException(
        `Value "${createAttributeValueDto.value}" already exists for attribute ${attributeId}`,
      );
    }

    const attributeValue = this.attributeValueRepository.create({
      ...createAttributeValueDto,
      attributeId,
    });

    return this.attributeValueRepository.save(attributeValue);
  }

  async removeValue(attributeId: number, valueId: number): Promise<void> {
    await this.findOne(attributeId);

    const attributeValue = await this.attributeValueRepository.findOne({
      where: { id: valueId, attributeId },
    });

    if (!attributeValue) {
      throw new NotFoundException(
        `Value with ID ${valueId} not found for attribute ${attributeId}`,
      );
    }

    await this.attributeValueRepository.remove(attributeValue);
  }
}
