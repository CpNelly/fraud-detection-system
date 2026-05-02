import { IsString, IsNumber, IsPositive, IsOptional, Matches, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendMoneyDto {
  @ApiProperty({ example: '+237612345678', description: 'Recipient phone number' })
  @IsString()
  @Matches(/^\+?[0-9]{9,15}$/, { message: 'Invalid phone number' })
  receiverPhone: string;

  @ApiProperty({ example: 5000, description: 'Amount in XAF' })
  @IsNumber()
  @IsPositive()
  @Min(1)
  amount: number;

  @ApiProperty({ example: '123456', description: 'Sender PIN' })
  @IsString()
  pin: string;

  @ApiPropertyOptional({ example: 'School fees' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: false, description: 'Set true to proceed despite soft fraud warnings' })
  @IsOptional()
  forceOverride?: boolean;
}
