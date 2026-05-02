import { IsNumber, IsPositive, IsString, Min, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CashOutDto {
  @ApiProperty({ example: 10000, description: 'Amount to cash out in XAF' })
  @IsNumber()
  @IsPositive()
  @Min(1)
  amount: number;

  @ApiProperty({ example: '123456', description: 'Account PIN' })
  @IsString()
  pin: string;

  @ApiPropertyOptional({ example: false, description: 'Set true to proceed despite soft fraud warnings' })
  @IsOptional()
  forceOverride?: boolean;
}
