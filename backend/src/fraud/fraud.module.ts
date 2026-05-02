import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FraudRule } from './entities/fraud-rule.entity';
import { FraudAlert } from './entities/fraud-alert.entity';
import { OtpToken } from './entities/otp-token.entity';
import { RuleEngineService } from './rule-engine.service';
import { OtpService } from './otp.service';
import { Transaction } from '../transactions/entities/transaction.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FraudRule, FraudAlert, OtpToken, Transaction])],
  providers: [RuleEngineService, OtpService],
  exports: [RuleEngineService, OtpService, TypeOrmModule],
})
export class FraudModule {}
