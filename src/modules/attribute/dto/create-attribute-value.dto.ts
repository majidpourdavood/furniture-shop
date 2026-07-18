import { IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAttributeValueDto {
  @ApiProperty({ example: 'Red' })
  @IsString()
  @MaxLength(255)
  value: string;
}
