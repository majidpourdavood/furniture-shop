import { IsString, IsBoolean, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'Mbl Verona' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Mbl shen Verona ba parche mokhmal' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'mbl-verona' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ example: 1 })
  @IsNumber()
  categoryId: number;
}
