import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../../modules/category/category.entity';

@Injectable()
export class CategorySeeder {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  async seed(): Promise<Category[]> {
    const categories = [
      {
        name: 'Mobl',
        slug: 'sofa',
        description: 'Moblhay rahat baraye neshastan',
        isActive: true,
      },
      {
        name: 'Miz',
        slug: 'table',
        description: 'Mizhay Ghazakhorri va Kary',
        isActive: true,
      },
      {
        name: 'Sandali',
        slug: 'chair',
        description: 'Sandalihay takhtahai va goshe',
        isActive: true,
      },
      {
        name: 'Roshanai',
        slug: 'lighting',
        description: 'Cheragh va lamp hastane',
        isActive: true,
      },
    ];

    const saved: Category[] = [];
    for (const item of categories) {
      const exists = await this.categoryRepo.findOne({
        where: { slug: item.slug },
      });
      if (exists) {
        saved.push(exists);
        continue;
      }
      const entity = this.categoryRepo.create(item);
      saved.push(await this.categoryRepo.save(entity));
    }

    console.log(`🌱 Categories seeded: ${saved.length}`);
    return saved;
  }
}
