import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductVariant } from '../../modules/product-variant/product-variant.entity';
import { VariantAttributeValue } from '../../modules/product-variant/variant-attribute-value.entity';
import { Product } from '../../modules/product/product.entity';
import { AttributeValue } from '../../modules/attribute/attribute-value.entity';

interface VariantSeed {
  sku: string;
  price: number;
  stock: number;
  productSlug: string;
  attributeValueNames: string[];
}

@Injectable()
export class ProductVariantSeeder {
  constructor(
    @InjectRepository(ProductVariant)
    private readonly variantRepo: Repository<ProductVariant>,
    @InjectRepository(VariantAttributeValue)
    private readonly vavRepo: Repository<VariantAttributeValue>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(AttributeValue)
    private readonly attrValueRepo: Repository<AttributeValue>,
  ) {}

  async seed(): Promise<ProductVariant[]> {
    const variants: VariantSeed[] = [
      {
        sku: 'VRN-GRN-VL-3F',
        price: 45000000,
        stock: 15,
        productSlug: 'mbl-verona',
        attributeValueNames: ['Sabz', 'Mokhmal', 'SeNafare'],
      },
      {
        sku: 'VRN-KRM-LN-3F',
        price: 42000000,
        stock: 8,
        productSlug: 'mbl-verona',
        attributeValueNames: ['Kerm', 'Katan', 'SeNafare'],
      },
      {
        sku: 'VRN-GRN-VL-2F',
        price: 35000000,
        stock: 0,
        productSlug: 'mbl-verona',
        attributeValueNames: ['Sabz', 'Mokhmal', 'DoNafare'],
      },
      {
        sku: 'MLN-KRM-LN-3F',
        price: 38000000,
        stock: 12,
        productSlug: 'mbl-milano',
        attributeValueNames: ['Kerm', 'Katan', 'SeNafare'],
      },
      {
        sku: 'MLN-GRY-LN-2F',
        price: 32000000,
        stock: 5,
        productSlug: 'mbl-milano',
        attributeValueNames: ['Khakestari', 'Katan', 'DoNafare'],
      },
      {
        sku: 'MGR-WD-8F',
        price: 28000000,
        stock: 6,
        productSlug: 'miz-ghazakhorri-royal',
        attributeValueNames: [],
      },
      {
        sku: 'SGD-CRM-VL-1F',
        price: 15000000,
        stock: 20,
        productSlug: 'sandali-goshi-deluxe',
        attributeValueNames: ['Kerm', 'Mokhmal'],
      },
      {
        sku: 'LSC-WHT-GL',
        price: 8500000,
        stock: 3,
        productSlug: 'lamp-saghfi-crystal',
        attributeValueNames: [],
      },
    ];

    const saved: ProductVariant[] = [];
    for (const item of variants) {
      const exists = await this.variantRepo.findOne({
        where: { sku: item.sku },
      });
      const variant =
        exists ??
        (await this.variantRepo.save(
          this.variantRepo.create({
            sku: item.sku,
            price: item.price,
            stock: item.stock,
            isActive: true,
            productId: (
              await this.productRepo.findOne({
                where: { slug: item.productSlug },
              })
            )?.id,
          }),
        ));

      if (!exists) {
        for (const name of item.attributeValueNames) {
          const attrValue = await this.attrValueRepo.findOne({
            where: { value: name },
          });
          if (attrValue) {
            await this.vavRepo.save(
              this.vavRepo.create({
                variantId: variant.id,
                attributeValueId: attrValue.id,
              }),
            );
          }
        }
      }

      saved.push(variant);
    }

    console.log(`🌱 Product variants seeded: ${saved.length}`);
    return saved;
  }
}
