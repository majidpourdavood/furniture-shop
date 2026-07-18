import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductVariant } from './product-variant.entity';
import { VariantAttributeValue } from './variant-attribute-value.entity';
import { CreateProductVariantDto } from './dto/create-product-variant.dto';
import { UpdateProductVariantDto } from './dto/update-product-variant.dto';
import { ProductVariantMapper } from './mappers/product-variant.mapper';

@Injectable()
export class ProductVariantService {
  constructor(
    @InjectRepository(ProductVariant)
    private readonly variantRepo: Repository<ProductVariant>,
    @InjectRepository(VariantAttributeValue)
    private readonly vavRepo: Repository<VariantAttributeValue>,
  ) {}

  async findByProduct(productId: number) {
    const variants = await this.variantRepo.find({
      where: { productId },
      relations: {
        attributeValues: { attributeValue: { attribute: true } },
        media: true,
      },
    });
    return variants.map((v) => ProductVariantMapper.toListResponse(v));
  }

  async findOne(id: number) {
    const variant = await this.variantRepo.findOne({
      where: { id },
      relations: {
        attributeValues: { attributeValue: { attribute: true } },
        media: true,
      },
    });
    if (!variant) {
      throw new NotFoundException(`ProductVariant with ID ${id} not found`);
    }
    return ProductVariantMapper.toResponse(variant);
  }

  async findEntity(id: number): Promise<ProductVariant> {
    const variant = await this.variantRepo.findOne({
      where: { id },
      relations: {
        attributeValues: { attributeValue: { attribute: true } },
        media: true,
      },
    });
    if (!variant) {
      throw new NotFoundException(`ProductVariant with ID ${id} not found`);
    }
    return variant;
  }

  async create(dto: CreateProductVariantDto) {
    const { attributeValues, ...variantData } = dto;
    const variant = this.variantRepo.create(variantData);
    const saved = await this.variantRepo.save(variant);

    if (attributeValues && attributeValues.length > 0) {
      const vavs = attributeValues.map((av) =>
        this.vavRepo.create({
          variantId: saved.id,
          attributeValueId: av.attributeValueId,
        }),
      );
      await this.vavRepo.save(vavs);
    }

    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdateProductVariantDto) {
    await this.findEntity(id); // validate exists
    const { attributeValues, ...variantData } = dto;
    await this.variantRepo.update(id, variantData);

    if (attributeValues) {
      await this.vavRepo.delete({ variantId: id });
      if (attributeValues.length > 0) {
        const vavs = attributeValues.map((av) =>
          this.vavRepo.create({
            variantId: id,
            attributeValueId: av.attributeValueId,
          }),
        );
        await this.vavRepo.save(vavs);
      }
    }

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const variant = await this.findEntity(id);
    await this.variantRepo.remove(variant);
  }

  async decrementStock(id: number, quantity: number): Promise<void> {
    await this.variantRepo.decrement({ id }, 'stock', quantity);
  }

  async incrementStock(id: number, quantity: number): Promise<void> {
    await this.variantRepo.increment({ id }, 'stock', quantity);
  }
}
