import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProductVariant } from './product-variant.entity';
import { AttributeValue } from '../attribute/attribute-value.entity';

@Entity('variant_attribute_values')
export class VariantAttributeValue {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  variantId: number;

  @Column()
  attributeValueId: number;

  @ManyToOne(() => ProductVariant, (variant) => variant.attributeValues, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'variantId' })
  variant: ProductVariant;

  @ManyToOne(() => AttributeValue, (av) => av.variantAttributeValues)
  @JoinColumn({ name: 'attributeValueId' })
  attributeValue: AttributeValue;
}
