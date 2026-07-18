import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attribute } from '../../modules/attribute/attribute.entity';
import { AttributeValue } from '../../modules/attribute/attribute-value.entity';

interface AttributeSeed {
  name: string;
  description: string;
  values: string[];
}

@Injectable()
export class AttributeSeeder {
  constructor(
    @InjectRepository(Attribute)
    private readonly attributeRepo: Repository<Attribute>,
    @InjectRepository(AttributeValue)
    private readonly attributeValueRepo: Repository<AttributeValue>,
  ) {}

  async seed(): Promise<Attribute[]> {
    const attributes: AttributeSeed[] = [
      {
        name: 'Color',
        description: 'Range mahsol',
        values: ['Sabz', 'Kerm', 'Khakestari'],
      },
      {
        name: 'Material',
        description: 'Jنس mahsol',
        values: ['Mokhmal', 'Katan', 'Charm'],
      },
      {
        name: 'Size',
        description: 'Andaze mahsol',
        values: ['SeNafare', 'DoNafare', 'TakNafare'],
      },
      {
        name: 'Brand',
        description: 'Brand mahsol',
        values: ['IBKO'],
      },
    ];

    const saved: Attribute[] = [];
    for (const attr of attributes) {
      const exists = await this.attributeRepo.findOne({
        where: { name: attr.name },
      });
      const attribute =
        exists ??
        (await this.attributeRepo.save(
          this.attributeRepo.create({
            name: attr.name,
            description: attr.description,
          }),
        ));

      for (const value of attr.values) {
        const valueExists = await this.attributeValueRepo.findOne({
          where: { value, attributeId: attribute.id },
        });
        if (!valueExists) {
          await this.attributeValueRepo.save(
            this.attributeValueRepo.create({
              value,
              attributeId: attribute.id,
            }),
          );
        }
      }

      saved.push(attribute);
    }

    console.log(`🌱 Attributes seeded: ${saved.length}`);
    return saved;
  }
}
