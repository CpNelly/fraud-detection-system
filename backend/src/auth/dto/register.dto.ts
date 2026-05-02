import { IsString, IsNotEmpty, IsOptional, IsEmail, Length, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'Jane Doe' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: '+237612345678' })
  @IsString()
  @Matches(/^\+?[0-9]{9,15}$/, { message: 'Invalid phone number' })
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'jane@example.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: '123456', description: '4–6 digit numeric PIN' })
  @IsString()
  @Length(4, 6, { message: 'PIN must be 4–6 digits' })
  @Matches(/^[0-9]+$/, { message: 'PIN must contain digits only' })
  pin: string;
}
