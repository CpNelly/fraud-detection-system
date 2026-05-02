import { IsNumber, IsPositive, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DepositDto {
  @ApiProperty({ example: 25000, description: 'Amount to deposit in XAF' })
  @IsNumber()
  @IsPositive()
  @Min(1)
  amount: number;

  @ApiPropertyOptional({ example: 'Monthly top-up' })
  @IsOptional()
  @IsString()
  description?: string;
}
