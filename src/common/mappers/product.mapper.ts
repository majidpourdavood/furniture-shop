import { Injectable } from '@nestjs/common';
import { Product } from '../../modules/product/product.entity';
import { ProductVariant } from '../../modules/product-variant/product-variant.entity';
import { VariantAttributeValue } from '../../modules/product-variant/variant-attribute-value.entity';
import { ProductMedia } from '../../modules/product-media/product-media.entity';
import {
  ProductResponse,
  ProductListResponse,
  VariantResponse,
  MediaResponse,
  CategoryResponse,
} from './interfaces';

@Injectable()
export class ProductMapper {
  toCategoryResponse(product: Product): CategoryResponse {
    return {
      id: product.category?.id ?? product.categoryId,
      name: product.category?.name ?? '',
      slug: product.category?.slug ?? '',
      description: product.category?.description ?? null,
    };
  }

  toMediaResponse(items: ProductMedia[] | undefined): MediaResponse[] {
    if (!items) return [];
    return items
      .filter((m) => m.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((m) => ({
        id: m.id,
        type: m.type,
        url: m.url,
        title: m.title ?? null,
        alt: m.alt ?? null,
        sortOrder: m.sortOrder,
      }));
  }

  toVariantAttributes(
    attributeValues: VariantAttributeValue[] | undefined,
  ): Record<string, string> {
    if (!attributeValues) return {};
    const attrs: Record<string, string> = {};
    for (const vav of attributeValues) {
      if (vav.attributeValue?.attribute && vav.attributeValue?.value) {
        attrs[vav.attributeValue.attribute.name] = vav.attributeValue.value;
      }
    }
    return attrs;
  }

  toVariantResponse(variant: ProductVariant): VariantResponse {
    return {
      id: variant.id,
      sku: variant.sku,
      price: Number(variant.price),
      stock: variant.stock,
      isActive: variant.isActive,
      attributes: this.toVariantAttributes(variant.attributeValues),
      media: this.toMediaResponse(variant.media),
    };
  }

  toVariantsResponse(
    variants: ProductVariant[] | undefined,
  ): VariantResponse[] {
    if (!variants) return [];
    return variants
      .filter((v) => v.isActive)
      .map((v) => this.toVariantResponse(v));
  }

  toDetailResponse(product: Product): ProductResponse {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      slug: product.slug,
      isActive: product.isActive,
      category: this.toCategoryResponse(product),
      variants: this.toVariantsResponse(product.variants),
      media: this.toMediaResponse(product.media),
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  toListResponse(product: Product): ProductListResponse {
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      category: this.toCategoryResponse(product),
      variants: this.toVariantsResponse(product.variants),
      media: this.toMediaResponse(product.media),
      createdAt: product.createdAt,
    };
  }
}
