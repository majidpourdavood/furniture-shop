import { INestApplication } from '@nestjs/common';
import { CategorySeeder } from './seeds/category.seeder';
import { AttributeSeeder } from './seeds/attribute.seeder';
import { ProductSeeder } from './seeds/product.seeder';
import { ProductVariantSeeder } from './seeds/product-variant.seeder';
import { ProductMediaSeeder } from './seeds/product-media.seeder';

export async function runSeeders(app: INestApplication): Promise<void> {
  const runSeedFlag = process.env.RUN_SEED?.trim().toLowerCase();
  const shouldRunSeed = runSeedFlag === 'true' || runSeedFlag === '1';
  if (!shouldRunSeed) return;

  const seeders = [
    app.get(CategorySeeder),
    app.get(AttributeSeeder),
    app.get(ProductSeeder),
    app.get(ProductVariantSeeder),
    app.get(ProductMediaSeeder),
  ];

  for (const seeder of seeders) {
    await seeder.seed();
  }

  console.log('🌱 All seeders completed successfully!');
}
