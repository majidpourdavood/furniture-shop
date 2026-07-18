import { Category } from '../category.entity';

export class CategoryMapper {
  static toResponse(category: Category) {
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      isActive: category.isActive,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }

  static toListResponse(category: Category) {
    return this.toResponse(category);
  }
}
