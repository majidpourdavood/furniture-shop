import { IsString, IsBoolean, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Living Room Furniture' })
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ example: 'Furniture for your living room' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'living-room-furniture' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
