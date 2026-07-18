import { Attribute } from '../attribute.entity';
import { AttributeValue } from '../attribute-value.entity';

export class AttributeMapper {
  static valueToResponse(value: AttributeValue) {
    return {
      id: value.id,
      value: value.value,
      attributeId: value.attributeId,
      createdAt: value.createdAt,
      updatedAt: value.updatedAt,
    };
  }

  static toResponse(attr: Attribute) {
    return {
      id: attr.id,
      name: attr.name,
      description: attr.description,
      values: attr.values?.map((v) => this.valueToResponse(v)) ?? [],
      createdAt: attr.createdAt,
      updatedAt: attr.updatedAt,
    };
  }

  static toListResponse(attr: Attribute) {
    return {
      id: attr.id,
      name: attr.name,
      description: attr.description,
      valuesCount: attr.values?.length ?? 0,
    };
  }
}
