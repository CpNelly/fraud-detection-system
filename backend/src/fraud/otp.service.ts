import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { OtpToken } from './entities/otp-token.entity';

@Injectable()
export class OtpService {
  constructor(
    @InjectRepository(OtpToken)
    private readonly otpRepo: Repository<OtpToken>,
    private readonly config: ConfigService,
  ) {}

  async generate(userId: string, transactionId: string): Promise<string> {
    const token = Math.floor(100000 + Math.random() * 900000).toString();
    const expiryMinutes = this.config.get<number>('otp.expiryMinutes') ?? 5;
    const expiresAt = new Date(Date.now() + expiryMinutes * 60_000);

    await this.otpRepo.save(
      this.otpRepo.create({ userId, token, transactionRef: transactionId, expiresAt }),
    );

    // In production this would send SMS; console log for development
    console.log(`[OTP] User ${userId} → Transaction ${transactionId} → Code: ${token}`);
    return token;
  }

  async verify(userId: string, transactionId: string, token: string): Promise<void> {
    const record = await this.otpRepo.findOne({
      where: { userId, transactionRef: transactionId, token, used: false },
    });

    if (!record) throw new BadRequestException('Invalid OTP code');
    if (record.expiresAt < new Date()) throw new BadRequestException('OTP has expired');

    await this.otpRepo.update(record.id, { used: true });
  }
}
