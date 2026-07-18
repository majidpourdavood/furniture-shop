import {
  IsString,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateVariantAttributeValueDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  attributeValueId: number;
}

export class CreateProductVariantDto {
  @ApiProperty({ example: 'VRN-GRN-VL-3F' })
  @IsString()
  sku: string;

  @ApiProperty({ example: 15000000 })
  @IsNumber()
  price: number;

  @ApiPropertyOptional({ example: 10 })
  @IsNumber()
  @IsOptional()
  stock?: number;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ example: 1 })
  @IsNumber()
  productId: number;

  @ApiPropertyOptional({ type: [CreateVariantAttributeValueDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateVariantAttributeValueDto)
  @IsOptional()
  attributeValues?: CreateVariantAttributeValueDto[];
}
