import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../modules/product/product.entity';
import { Category } from '../../modules/category/category.entity';

interface ProductSeed {
  name: string;
  slug: string;
  description: string;
  categorySlug: string;
}

@Injectable()
export class ProductSeeder {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  async seed(): Promise<Product[]> {
    const products: ProductSeed[] = [
      {
        name: 'Mbl Verona',
        slug: 'mbl-verona',
        description: 'Mbl shen Verona ba parche mokhmal va design modern',
        categorySlug: 'sofa',
      },
      {
        name: 'Mbl Milano',
        slug: 'mbl-milano',
        description: 'Mbl shen Milano ba parche katan va payeh chobi',
        categorySlug: 'sofa',
      },
      {
        name: 'Miz Ghazakhorri Royal',
        slug: 'miz-ghazakhorri-royal',
        description: 'Miz ghazakhorri 8 nafare ba tamameh chobi',
        categorySlug: 'table',
      },
      {
        name: 'Sandali Goshi Deluxe',
        slug: 'sandali-goshi-deluxe',
        description: 'Sandali goshi baraye goshehay bozorg',
        categorySlug: 'chair',
      },
      {
        name: 'Lamp Saghfi Crystal',
        slug: 'lamp-saghfi-crystal',
        description: 'Lamp saghfi crystal baraye otagh neshin',
        categorySlug: 'lighting',
      },
    ];

    const saved: Product[] = [];
    for (const item of products) {
      const exists = await this.productRepo.findOne({
        where: { slug: item.slug },
      });
      if (exists) {
        saved.push(exists);
        continue;
      }
      const category = await this.categoryRepo.findOne({
        where: { slug: item.categorySlug },
      });
      const entity = this.productRepo.create({
        name: item.name,
        slug: item.slug,
        description: item.description,
        isActive: true,
        categoryId: category?.id ?? 1,
      });
      saved.push(await this.productRepo.save(entity));
    }

    console.log(`🌱 Products seeded: ${saved.length}`);
    return saved;
  }
}
