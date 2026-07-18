import { ProductVariant } from '../product-variant.entity';
import { ProductMedia } from '../../product-media/product-media.entity';
import { VariantAttributeValue } from '../variant-attribute-value.entity';

export class ProductVariantMapper {
  static toAttributes(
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

  static toMedia(media: ProductMedia[] | undefined) {
    if (!media) return [];
    return media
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

  static toResponse(variant: ProductVariant) {
    return {
      id: variant.id,
      sku: variant.sku,
      price: Number(variant.price),
      stock: variant.stock,
      isActive: variant.isActive,
      productId: variant.productId,
      attributes: this.toAttributes(variant.attributeValues),
      media: this.toMedia(variant.media),
      createdAt: variant.createdAt,
      updatedAt: variant.updatedAt,
    };
  }

  static toListResponse(variant: ProductVariant) {
    return this.toResponse(variant);
  }
}
