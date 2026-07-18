import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Attribute } from './attribute.entity';
import { VariantAttributeValue } from '../product-variant/variant-attribute-value.entity';

@Entity('attribute_values')
export class AttributeValue {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  value: string;

  @Column()
  attributeId: number;

  @ManyToOne(() => Attribute, (attr) => attr.values)
  @JoinColumn({ name: 'attributeId' })
  attribute: Attribute;

  @OneToMany(() => VariantAttributeValue, (vav) => vav.attributeValue)
  variantAttributeValues: VariantAttributeValue[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
