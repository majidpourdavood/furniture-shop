import { ProductMedia } from '../product-media.entity';
import { MediaType } from '../../../common/enums/media-type.enum';

export class ProductMediaMapper {
  static toResponse(media: ProductMedia) {
    return {
      id: media.id,
      type: media.type,
      url: media.url,
      title: media.title,
      alt: media.alt,
      isActive: media.isActive,
      sortOrder: media.sortOrder,
      productId: media.productId,
      variantId: media.variantId,
      createdAt: media.createdAt,
      updatedAt: media.updatedAt,
    };
  }

  static toListResponse(media: ProductMedia) {
    return {
      id: media.id,
      type: media.type,
      url: media.url,
      title: media.title,
      sortOrder: media.sortOrder,
    };
  }

  static typeToLabel(type: MediaType): string {
    const labels: Record<MediaType, string> = {
      [MediaType.IMAGE]: 'تصویر',
      [MediaType.VIDEO]: 'ویدیو',
    };
    return labels[type] ?? type;
  }
}
