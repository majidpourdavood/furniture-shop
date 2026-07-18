import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async findAll(query: QueryProductDto) {
    const {
      page = 1,
      limit = 10,
      category,
      min_price,
      max_price,
      in_stock,
      sort_by,
      sort_order,
    } = query;

    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.variants', 'variant')
      .leftJoinAndSelect('variant.attributeValues', 'vav')
      .leftJoinAndSelect('vav.attributeValue', 'attrVal')
      .leftJoinAndSelect('attrVal.attribute', 'attr')
      .leftJoinAndSelect('product.media', 'productMedia')
      .where('product.isActive = :isActive', { isActive: true });

    if (category) {
      qb.andWhere('category.name = :category OR category.slug = :category', {
        category,
      });
    }

    if (min_price !== undefined) {
      qb.andWhere(
        `EXISTS (SELECT 1 FROM product_variants pv WHERE pv."productId" = product.id AND pv.price >= :minPrice)`,
        { minPrice: min_price },
      );
    }

    if (max_price !== undefined) {
      qb.andWhere(
        `EXISTS (SELECT 1 FROM product_variants pv WHERE pv."productId" = product.id AND pv.price <= :maxPrice)`,
        { maxPrice: max_price },
      );
    }

    if (in_stock === true) {
      qb.andWhere(
        `EXISTS (SELECT 1 FROM product_variants pv WHERE pv."productId" = product.id AND pv.stock > 0)`,
      );
    }

    const dynamicAttrs: string[] = [];
    const skipParams = [
      'page',
      'limit',
      'category',
      'min_price',
      'max_price',
      'in_stock',
      'sort_by',
      'sort_order',
    ];
    for (const key of Object.keys(query)) {
      if (
        !skipParams.includes(key) &&
        (query as Record<string, unknown>)[key]
      ) {
        dynamicAttrs.push(key);
      }
    }

    for (const attrName of dynamicAttrs) {
      const attrValue = (query as Record<string, string>)[attrName];
      qb.andWhere(
        `EXISTS (
          SELECT 1 FROM variant_attribute_values vav_sub
          INNER JOIN attribute_values av_sub ON av_sub.id = vav_sub."attributeValueId"
          INNER JOIN attributes a_sub ON a_sub.id = av_sub."attributeId"
          WHERE vav_sub."variantId" = variant.id
          AND a_sub.name = :attrName
          AND av_sub.value = :attrValue
        )`,
        { attrName, attrValue },
      );
    }

    if (sort_by === 'price') {
      qb.orderBy('variant.price', sort_order || 'ASC');
    } else if (sort_by === 'createdAt') {
      qb.orderBy('product.createdAt', sort_order || 'DESC');
    } else {
      qb.orderBy('product.id', 'DESC');
    }

    const total = await qb.getCount();
    const products = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: {
        category: true,
        variants: {
          attributeValues: { attributeValue: { attribute: true } },
          media: true,
        },
        media: true,
      },
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const product = this.productRepo.create(dto);
    return this.productRepo.save(product);
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    Object.assign(product, dto);
    return this.productRepo.save(product);
  }

  async remove(id: number): Promise<void> {
    const product = await this.findOne(id);
    await this.productRepo.remove(product);
  }
}
