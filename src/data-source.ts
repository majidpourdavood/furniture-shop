import { DataSource } from 'typeorm';
import { Category } from './modules/category/category.entity';
import { Product } from './modules/product/product.entity';
import { ProductVariant } from './modules/product-variant/product-variant.entity';
import { VariantAttributeValue } from './modules/product-variant/variant-attribute-value.entity';
import { Attribute } from './modules/attribute/attribute.entity';
import { AttributeValue } from './modules/attribute/attribute-value.entity';
import { ProductMedia } from './modules/product-media/product-media.entity';
import { Order } from './modules/order/order.entity';
import { OrderItem } from './modules/order/order-item.entity';
import { Payment } from './modules/payment/payment.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'furniture_user',
  password: process.env.DB_PASSWORD || 'furniture_pass',
  database: process.env.DB_DATABASE || 'furniture_db',
  entities: [
    Category,
    Product,
    ProductVariant,
    VariantAttributeValue,
    Attribute,
    AttributeValue,
    ProductMedia,
    Order,
    OrderItem,
    Payment,
  ],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});
