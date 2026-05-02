import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { FraudRule } from './entities/fraud-rule.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { TransactionSeverity } from '../transactions/enums';

export interface RuleContext {
  senderId: string;
  receiverId?: string;
  amount: number;
  senderBalance: number;
  transactionType: string;
}

export interface TriggeredRule {
  name: string;
  description: string;
  weight: number;
}

export interface RuleEngineResult {
  score: number;
  severity: TransactionSeverity;
  rulesTriggered: TriggeredRule[];
  isBlocked: boolean;
  requiresOtp: boolean;
}

@Injectable()
export class RuleEngineService {
  constructor(
    @InjectRepository(FraudRule)
    private readonly rulesRepo: Repository<FraudRule>,
    @InjectRepository(Transaction)
    private readonly txRepo: Repository<Transaction>,
  ) {}

  async evaluate(ctx: RuleContext, otpThreshold = 100000): Promise<RuleEngineResult> {
    const rules = await this.rulesRepo.find({ where: { isActive: true } });
    const triggered: TriggeredRule[] = [];
    let isBlocked = false;

    for (const rule of rules) {
      const hit = await this.checkRule(rule, ctx);
      if (hit) {
        triggered.push({ name: rule.ruleName, description: rule.description, weight: Number(rule.weight) });
        if (rule.isHardBlock) isBlocked = true;
      }
    }

    const score = Math.min(1.0, triggered.reduce((sum, r) => sum + r.weight, 0));
    const severity = this.scoreSeverity(score, isBlocked);

    return {
      score,
      severity,
      rulesTriggered: triggered,
      isBlocked: isBlocked || severity === TransactionSeverity.BLOCKED,
      requiresOtp: score >= 0.3 || ctx.amount > otpThreshold,
    };
  }

  private async checkRule(rule: FraudRule, ctx: RuleContext): Promise<boolean> {
    switch (rule.ruleName) {
      case 'MAX_TRANSACTION_AMOUNT':
        return ctx.amount > Number(rule.thresholdValue);

      case 'VELOCITY_LIMIT': {
        const since = new Date(Date.now() - rule.timeWindowMinutes * 60_000);
        const count = await this.txRepo.count({
          where: { senderId: ctx.senderId, createdAt: MoreThan(since) },
        });
        return count >= Number(rule.thresholdValue);
      }

      case 'DUPLICATE_TRANSACTION': {
        if (!ctx.receiverId) return false;
        const since = new Date(Date.now() - rule.timeWindowMinutes * 60_000);
        const count = await this.txRepo.count({
          where: {
            senderId: ctx.senderId,
            receiverId: ctx.receiverId,
            amount: ctx.amount,
            createdAt: MoreThan(since),
          },
        });
        return count > 0;
      }

      case 'BALANCE_DRAIN': {
        if (ctx.senderBalance <= 0) return false;
        const drainPct = (ctx.amount / ctx.senderBalance) * 100;
        return drainPct > Number(rule.thresholdValue);
      }

      case 'UNUSUAL_HOURS': {
        const hour = new Date().getUTCHours();
        return hour >= 2 && hour < 4;
      }

      case 'RAPID_SUCCESSION': {
        const since = new Date(Date.now() - rule.timeWindowMinutes * 60_000);
        const count = await this.txRepo.count({
          where: { senderId: ctx.senderId, createdAt: MoreThan(since) },
        });
        return count >= Number(rule.thresholdValue);
      }

      default:
        return false;
    }
  }

  private scoreSeverity(score: number, hardBlock: boolean): TransactionSeverity {
    if (hardBlock || score > 0.8) return TransactionSeverity.BLOCKED;
    if (score > 0.6) return TransactionSeverity.HIGH;
    if (score > 0.3) return TransactionSeverity.MEDIUM;
    return TransactionSeverity.LOW;
  }
}
