import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryModule } from './modules/category/category.module';
import { ProductModule } from './modules/product/product.module';
import { ProductVariantModule } from './modules/product-variant/product-variant.module';
import { AttributeModule } from './modules/attribute/attribute.module';
import { ProductMediaModule } from './modules/product-media/product-media.module';
import { OrderModule } from './modules/order/order.module';
import { PaymentModule } from './modules/payment/payment.module';
import { CategorySeeder } from './database/seeds/category.seeder';
import { AttributeSeeder } from './database/seeds/attribute.seeder';
import { ProductSeeder } from './database/seeds/product.seeder';
import { ProductVariantSeeder } from './database/seeds/product-variant.seeder';
import { ProductMediaSeeder } from './database/seeds/product-media.seeder';
import { Category } from './modules/category/category.entity';
import { Product } from './modules/product/product.entity';
import { ProductVariant } from './modules/product-variant/product-variant.entity';
import { VariantAttributeValue } from './modules/product-variant/variant-attribute-value.entity';
import { Attribute } from './modules/attribute/attribute.entity';
import { AttributeValue } from './modules/attribute/attribute-value.entity';
import { ProductMedia } from './modules/product-media/product-media.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USERNAME', 'furniture_user'),
        password: config.get<string>('DB_PASSWORD', 'furniture_pass'),
        database: config.get<string>('DB_DATABASE', 'furniture_db'),
        autoLoadEntities: true,
        synchronize: config.get<string>('NODE_ENV') !== 'production',
      }),
    }),
    TypeOrmModule.forFeature([
      Category,
      Product,
      ProductVariant,
      VariantAttributeValue,
      Attribute,
      AttributeValue,
      ProductMedia,
    ]),
    CategoryModule,
    ProductModule,
    ProductVariantModule,
    AttributeModule,
    ProductMediaModule,
    OrderModule,
    PaymentModule,
  ],
  providers: [
    CategorySeeder,
    AttributeSeeder,
    ProductSeeder,
    ProductVariantSeeder,
    ProductMediaSeeder,
  ],
})
export class AppModule {}
