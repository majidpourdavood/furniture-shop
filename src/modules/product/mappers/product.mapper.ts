import { Product } from '../product.entity';
import { ProductVariant } from '../../product-variant/product-variant.entity';
import { ProductMedia } from '../../product-media/product-media.entity';

export class ProductMapper {
  static toResponse(product: Product) {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      slug: product.slug,
      isActive: product.isActive,
      category: product.category
        ? {
            id: product.category.id,
            name: product.category.name,
            slug: product.category.slug,
          }
        : null,
      variants: product.variants?.map((v) => this.variantToResponse(v)) ?? [],
      media: product.media?.map((m) => this.mediaToResponse(m)) ?? [],
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  static toListResponse(product: Product) {
    const minPrice = product.variants?.reduce(
      (min, v) => (v.price < min ? v.price : min),
      Infinity,
    );
    const maxPrice = product.variants?.reduce(
      (max, v) => (v.price > max ? v.price : max),
      -Infinity,
    );
    const inStock = product.variants?.some((v) => v.stock > 0) ?? false;

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      isActive: product.isActive,
      category: product.category
        ? {
            id: product.category.id,
            name: product.category.name,
            slug: product.category.slug,
          }
        : null,
      priceRange: {
        min: minPrice === Infinity ? 0 : minPrice,
        max: maxPrice === -Infinity ? 0 : maxPrice,
      },
      inStock,
      thumbnail: product.media?.[0]?.url ?? null,
      createdAt: product.createdAt,
    };
  }

  private static variantToResponse(variant: ProductVariant) {
    return {
      id: variant.id,
      sku: variant.sku,
      price: variant.price,
      stock: variant.stock,
      isActive: variant.isActive,
      attributes:
        variant.attributeValues?.map((av) => ({
          name: av.attributeValue?.attribute?.name,
          value: av.attributeValue?.value,
        })) ?? [],
      media: variant.media?.map((m) => this.mediaToResponse(m)) ?? [],
    };
  }

  private static mediaToResponse(media: ProductMedia) {
    return {
      id: media.id,
      type: media.type,
      url: media.url,
      title: media.title,
      alt: media.alt,
      sortOrder: media.sortOrder,
    };
  }
}
