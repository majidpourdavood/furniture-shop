import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductMedia } from './product-media.entity';
import { CreateProductMediaDto } from './dto/create-product-media.dto';

@Injectable()
export class ProductMediaService {
  constructor(
    @InjectRepository(ProductMedia)
    private readonly mediaRepo: Repository<ProductMedia>,
  ) {}

  async findByProduct(productId: number): Promise<ProductMedia[]> {
    return this.mediaRepo.find({
      where: { productId },
      order: { sortOrder: 'ASC' },
    });
  }

  async findByVariant(variantId: number): Promise<ProductMedia[]> {
    return this.mediaRepo.find({
      where: { variantId },
      order: { sortOrder: 'ASC' },
    });
  }

  async create(dto: CreateProductMediaDto): Promise<ProductMedia> {
    const media = this.mediaRepo.create(dto);
    return this.mediaRepo.save(media);
  }

  async remove(id: number): Promise<void> {
    const media = await this.mediaRepo.findOneBy({ id });
    if (!media) {
      throw new NotFoundException(`ProductMedia with ID ${id} not found`);
    }
    await this.mediaRepo.remove(media);
  }
}
