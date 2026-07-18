import { IsString, IsNumber, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentStatus } from '../../../common/enums/payment-status.enum';

export class CreatePaymentDto {
  @ApiProperty({ example: 'ORD-1234567890-ABC1' })
  @IsString()
  orderNumber: string;

  @ApiProperty({ example: 'TXN-' })
  @IsString()
  transactionId: string;

  @ApiProperty({ example: 30000000 })
  @IsNumber()
  amount: number;

  @ApiProperty({ enum: PaymentStatus, example: PaymentStatus.COMPLETED })
  @IsEnum(PaymentStatus)
  status: PaymentStatus;

  @ApiPropertyOptional({ example: 'zarinpal' })
  @IsString()
  @IsOptional()
  paymentMethod?: string;
}
