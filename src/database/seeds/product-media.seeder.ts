import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductMedia } from '../../modules/product-media/product-media.entity';
import { Product } from '../../modules/product/product.entity';
import { ProductVariant } from '../../modules/product-variant/product-variant.entity';
import { MediaType } from '../../common/enums/media-type.enum';

interface MediaSeed {
  type: MediaType;
  url: string;
  title: string;
  alt: string;
  productSlug?: string;
  variantSku?: string;
  sortOrder: number;
}

@Injectable()
export class ProductMediaSeeder {
  constructor(
    @InjectRepository(ProductMedia)
    private readonly mediaRepo: Repository<ProductMedia>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductVariant)
    private readonly variantRepo: Repository<ProductVariant>,
  ) {}

  async seed(): Promise<ProductMedia[]> {
    const media: MediaSeed[] = [
      {
        type: MediaType.IMAGE,
        url: 'https://images.example.com/verona-green-velvet-front.jpg',
        title: 'Mbl Verona - Sabz Mokhmal - Nama',
        alt: 'Mbl Verona sabz mokhmal se nafare',
        productSlug: 'mbl-verona',
        sortOrder: 0,
      },
      {
        type: MediaType.IMAGE,
        url: 'https://images.example.com/verona-green-velvet-side.jpg',
        title: 'Mbl Verona - Sabz Mokhmal - Kenar',
        alt: 'Neshaste kenari mbl Verona',
        productSlug: 'mbl-verona',
        sortOrder: 1,
      },
      {
        type: MediaType.VIDEO,
        url: 'https://videos.example.com/verona-showcase.mp4',
        title: 'Video Showcase Mbl Verona',
        alt: 'Video namayeshi mbl Verona',
        productSlug: 'mbl-verona',
        sortOrder: 2,
      },
      {
        type: MediaType.IMAGE,
        url: 'https://images.example.com/verona-green-variant.jpg',
        title: 'Tongvari Sabz',
        alt: 'Tongvari rangi sabz mbl Verona',
        variantSku: 'VRN-GRN-VL-3F',
        sortOrder: 0,
      },
      {
        type: MediaType.IMAGE,
        url: 'https://images.example.com/milano-cream-front.jpg',
        title: 'Mbl Milano - Kerm - Nama',
        alt: 'Mbl Milano kerm katan se nafare',
        productSlug: 'mbl-milano',
        sortOrder: 0,
      },
      {
        type: MediaType.VIDEO,
        url: 'https://videos.example.com/dining-table-tour.mp4',
        title: 'Tour Miz Ghazakhorri Royal',
        alt: 'Video tour miz ghazakhorri',
        productSlug: 'miz-ghazakhorri-royal',
        sortOrder: 0,
      },
      {
        type: MediaType.IMAGE,
        url: 'https://images.example.com/corner-chair-cream.jpg',
        title: 'Sandali Goshi Kerm',
        alt: 'Sandali goshi rang kerm',
        variantSku: 'SGD-CRM-VL-1F',
        sortOrder: 0,
      },
      {
        type: MediaType.IMAGE,
        url: 'https://images.example.com/crystal-lamp.jpg',
        title: 'Lamp Crystal',
        alt: 'Lamp saghfi crystal',
        productSlug: 'lamp-saghfi-crystal',
        sortOrder: 0,
      },
    ];

    const saved: ProductMedia[] = [];
    for (const item of media) {
      const product = item.productSlug
        ? await this.productRepo.findOne({ where: { slug: item.productSlug } })
        : null;
      const variant = item.variantSku
        ? await this.variantRepo.findOne({ where: { sku: item.variantSku } })
        : null;

      const where: Record<string, unknown> = { url: item.url };
      if (product) where.productId = product.id;
      if (variant) where.variantId = variant.id;

      const exists = await this.mediaRepo.findOne({ where });
      if (exists) {
        saved.push(exists);
        continue;
      }

      const entity: Partial<ProductMedia> = {
        type: item.type,
        url: item.url,
        title: item.title,
        alt: item.alt,
        isActive: true,
        sortOrder: item.sortOrder,
        productId: product?.id,
        variantId: variant?.id,
      };
      saved.push(await this.mediaRepo.save(this.mediaRepo.create(entity)));
    }

    console.log(`🌱 Product media seeded: ${saved.length}`);
    return saved;
  }
}
