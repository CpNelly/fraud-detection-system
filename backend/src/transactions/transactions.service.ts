import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { Transaction } from './entities/transaction.entity';
import { FraudAlert } from '../fraud/entities/fraud-alert.entity';
import { RuleEngineService } from '../fraud/rule-engine.service';
import { OtpService } from '../fraud/otp.service';
import { UsersService } from '../users/users.service';
import { NotificationsService } from '../notifications/notifications.service';
import { AiService } from '../ai/ai.service';
import { buildBlockedError } from '../fraud/rule-messages';
import { SendMoneyDto } from './dto/send-money.dto';
import { CashOutDto } from './dto/cashout.dto';
import { DepositDto } from './dto/deposit.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { TransactionType, TransactionStatus, TransactionSeverity } from './enums';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly txRepo: Repository<Transaction>,
    @InjectRepository(FraudAlert)
    private readonly alertRepo: Repository<FraudAlert>,
    private readonly usersService: UsersService,
    private readonly ruleEngine: RuleEngineService,
    private readonly otpService: OtpService,
    private readonly notifications: NotificationsService,
    private readonly config: ConfigService,
    private readonly aiService: AiService,
  ) {}

  async sendMoney(senderId: string, dto: SendMoneyDto) {
    const sender = await this.usersService.findById(senderId);
    if (!sender) throw new NotFoundException('Sender not found');

    const pinOk = await bcrypt.compare(dto.pin, sender.pinHash);
    if (!pinOk) throw new UnauthorizedException('Incorrect PIN');

    const receiver = await this.usersService.findByPhone(dto.receiverPhone);
    if (!receiver) throw new NotFoundException('Recipient phone number not registered');
    if (receiver.id === sender.id) throw new BadRequestException('Cannot send money to yourself');

    if (Number(sender.balance) < dto.amount) {
      throw new BadRequestException('Insufficient balance');
    }

    const otpThreshold = this.config.get<number>('otp.threshold') ?? 100000;
    const senderBalanceBefore = Number(sender.balance);

    const [result, mlPrediction] = await Promise.all([
      this.ruleEngine.evaluate(
        { senderId: sender.id, receiverId: receiver.id, amount: dto.amount, senderBalance: senderBalanceBefore, transactionType: TransactionType.SEND },
        otpThreshold,
      ),
      this.aiService.predict({
        transactionId: 'pre-save',
        amount: dto.amount,
        transactionType: TransactionType.SEND,
        senderBalanceBefore,
        senderBalanceAfter: senderBalanceBefore - dto.amount,
        hourOfDay: new Date().getHours(),
      }),
    ]);

    const mlScore = mlPrediction?.fraudProbability ?? null;
    const aggregatedScore = mlScore !== null
      ? (result.score + mlScore) / 2
      : result.score;

    const tx = await this.txRepo.save(
      this.txRepo.create({
        senderId: sender.id,
        receiverId: receiver.id,
        amount: dto.amount,
        transactionType: TransactionType.SEND,
        description: dto.description,
        status: result.isBlocked ? TransactionStatus.BLOCKED : TransactionStatus.PENDING,
        severity: result.severity,
        otpRequired: result.requiresOtp,
      }),
    );

    if (result.rulesTriggered.length > 0 || mlPrediction?.isFraud) {
      await this.alertRepo.save(
        this.alertRepo.create({
          transactionId: tx.id,
          rulesTriggered: result.rulesTriggered,
          rulesScore: result.score,
          mlScore,
          shapValues: mlPrediction?.shapValues ?? {},
          topFeatures: mlPrediction?.topFeatures ?? [],
          aggregatedScore,
          severity: result.severity,
        }),
      );
    }

    const blockedInfo = buildBlockedError(result.rulesTriggered.map(r => r.name));

    if (result.isBlocked && !dto.forceOverride) {
      this.notifications.transactionBlocked(sender.id, dto.amount, blockedInfo.message, tx.id);
      throw new ForbiddenException({
        blocked: true,
        canOverride: blockedInfo.canOverride,
        message: blockedInfo.message,
        detail: blockedInfo.detail,
        rulesBreached: blockedInfo.rulesBreached,
        severity: result.severity,
        transactionId: tx.id,
      });
    }

    if (result.isBlocked && dto.forceOverride && !blockedInfo.canOverride) {
      throw new ForbiddenException({
        blocked: true,
        canOverride: false,
        message: blockedInfo.message,
        detail: blockedInfo.detail,
        rulesBreached: blockedInfo.rulesBreached,
        severity: result.severity,
        transactionId: tx.id,
      });
    }

    if (result.requiresOtp && !dto.forceOverride) {
      await this.otpService.generate(sender.id, tx.id);
      this.notifications.otpRequired(sender.id, dto.amount, tx.id);
      return { requiresOtp: true, transactionId: tx.id };
    }

    const senderAfter = await this.usersService.findById(sender.id);
    await this.completeTransfer(tx.id, sender.id, receiver.id, dto.amount);
    this.notifications.transactionCompleted(sender.id, dto.amount, tx.id);
    this.notifications.moneyReceived(receiver.id, dto.amount, sender.fullName, tx.id);
    return {
      requiresOtp: false,
      transactionId: tx.id,
      status: TransactionStatus.COMPLETED,
      amount: dto.amount,
      recipientPhone: receiver.phoneNumber,
      recipientName: receiver.fullName,
      newBalance: Number(senderAfter.balance) - dto.amount,
    };
  }

  async cashOut(userId: string, dto: CashOutDto) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const pinOk = await bcrypt.compare(dto.pin, user.pinHash);
    if (!pinOk) throw new UnauthorizedException('Incorrect PIN');

    if (Number(user.balance) < dto.amount) {
      throw new BadRequestException('Insufficient balance');
    }

    const otpThreshold = this.config.get<number>('otp.threshold') ?? 100000;
    const senderBalanceBefore = Number(user.balance);

    const [result, mlPrediction] = await Promise.all([
      this.ruleEngine.evaluate(
        { senderId: user.id, amount: dto.amount, senderBalance: senderBalanceBefore, transactionType: TransactionType.CASHOUT },
        otpThreshold,
      ),
      this.aiService.predict({
        transactionId: 'pre-save',
        amount: dto.amount,
        transactionType: TransactionType.CASHOUT,
        senderBalanceBefore,
        senderBalanceAfter: senderBalanceBefore - dto.amount,
        hourOfDay: new Date().getHours(),
      }),
    ]);

    const mlScore = mlPrediction?.fraudProbability ?? null;
    const aggregatedScore = mlScore !== null
      ? (result.score + mlScore) / 2
      : result.score;

    const tx = await this.txRepo.save(
      this.txRepo.create({
        senderId: user.id,
        amount: dto.amount,
        transactionType: TransactionType.CASHOUT,
        status: result.isBlocked ? TransactionStatus.BLOCKED : TransactionStatus.PENDING,
        severity: result.severity,
        otpRequired: result.requiresOtp,
      }),
    );

    if (result.rulesTriggered.length > 0 || mlPrediction?.isFraud) {
      await this.alertRepo.save(
        this.alertRepo.create({
          transactionId: tx.id,
          rulesTriggered: result.rulesTriggered,
          rulesScore: result.score,
          mlScore,
          shapValues: mlPrediction?.shapValues ?? {},
          topFeatures: mlPrediction?.topFeatures ?? [],
          aggregatedScore,
          severity: result.severity,
        }),
      );
    }

    const blockedInfoCashOut = buildBlockedError(result.rulesTriggered.map(r => r.name));

    if (result.isBlocked && !dto.forceOverride) {
      this.notifications.transactionBlocked(user.id, dto.amount, blockedInfoCashOut.message, tx.id);
      throw new ForbiddenException({
        blocked: true,
        canOverride: blockedInfoCashOut.canOverride,
        message: blockedInfoCashOut.message,
        detail: blockedInfoCashOut.detail,
        rulesBreached: blockedInfoCashOut.rulesBreached,
        severity: result.severity,
        transactionId: tx.id,
      });
    }

    if (result.isBlocked && dto.forceOverride && !blockedInfoCashOut.canOverride) {
      throw new ForbiddenException({
        blocked: true,
        canOverride: false,
        message: blockedInfoCashOut.message,
        detail: blockedInfoCashOut.detail,
        rulesBreached: blockedInfoCashOut.rulesBreached,
        severity: result.severity,
        transactionId: tx.id,
      });
    }

    if (result.requiresOtp && !dto.forceOverride) {
      await this.otpService.generate(user.id, tx.id);
      this.notifications.otpRequired(user.id, dto.amount, tx.id);
      return { requiresOtp: true, transactionId: tx.id };
    }

    const newBalance = Number(user.balance) - dto.amount;
    await this.usersService.updateBalance(user.id, newBalance);
    await this.txRepo.update(tx.id, { status: TransactionStatus.COMPLETED });
    this.notifications.cashOutCompleted(user.id, dto.amount, tx.id);
    this.notifications.balanceUpdated(user.id, newBalance);
    return { requiresOtp: false, transactionId: tx.id, status: TransactionStatus.COMPLETED, amount: dto.amount, newBalance };
  }

  async deposit(userId: string, dto: DepositDto) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const newBalance = Number(user.balance) + dto.amount;

    const tx = await this.txRepo.save(
      this.txRepo.create({
        senderId: userId,
        amount: dto.amount,
        transactionType: TransactionType.DEPOSIT,
        description: dto.description,
        status: TransactionStatus.COMPLETED,
        severity: TransactionSeverity.LOW,
      }),
    );

    await this.usersService.updateBalance(userId, newBalance);
    this.notifications.depositCompleted(userId, dto.amount, newBalance, tx.id);
    this.notifications.balanceUpdated(userId, newBalance);
    return { transactionId: tx.id, status: TransactionStatus.COMPLETED, amount: dto.amount, newBalance };
  }

  async verifyOtp(userId: string, dto: VerifyOtpDto) {
    await this.otpService.verify(userId, dto.transactionId, dto.otp);

    const tx = await this.txRepo.findOne({ where: { id: dto.transactionId } });
    if (!tx) throw new NotFoundException('Transaction not found');
    if (tx.senderId !== userId) throw new ForbiddenException('Transaction does not belong to this user');

    if (tx.transactionType === TransactionType.SEND) {
      const sender = await this.usersService.findById(tx.senderId);
      const receiver = await this.usersService.findById(tx.receiverId);
      const senderBefore = Number(sender.balance);
      await this.completeTransfer(tx.id, sender.id, receiver.id, Number(tx.amount));
      this.notifications.otpVerified(userId, Number(tx.amount), tx.id);
      this.notifications.moneyReceived(receiver.id, Number(tx.amount), sender.fullName, tx.id);
      return {
        status: TransactionStatus.COMPLETED,
        transactionId: tx.id,
        type: TransactionType.SEND,
        amount: Number(tx.amount),
        recipientPhone: receiver.phoneNumber,
        recipientName: receiver.fullName,
        newBalance: senderBefore - Number(tx.amount),
      };
    } else if (tx.transactionType === TransactionType.CASHOUT) {
      const user = await this.usersService.findById(tx.senderId);
      const newBalance = Number(user.balance) - Number(tx.amount);
      await this.usersService.updateBalance(user.id, newBalance);
      await this.txRepo.update(tx.id, { status: TransactionStatus.COMPLETED, otpVerified: true });
      this.notifications.otpVerified(userId, Number(tx.amount), tx.id);
      this.notifications.balanceUpdated(userId, newBalance);
      return {
        status: TransactionStatus.COMPLETED,
        transactionId: tx.id,
        type: TransactionType.CASHOUT,
        amount: Number(tx.amount),
        newBalance,
      };
    }

    return { status: TransactionStatus.COMPLETED, transactionId: tx.id, type: tx.transactionType, amount: Number(tx.amount) };
  }

  async getHistory(userId: string) {
    return this.txRepo.find({
      where: [{ senderId: userId }, { receiverId: userId }],
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  private async completeTransfer(txId: string, senderId: string, receiverId: string, amount: number) {
    const sender = await this.usersService.findById(senderId);
    const receiver = await this.usersService.findById(receiverId);
    await this.usersService.updateBalance(senderId, Number(sender.balance) - amount);
    await this.usersService.updateBalance(receiverId, Number(receiver.balance) + amount);
    await this.txRepo.update(txId, { status: TransactionStatus.COMPLETED, otpVerified: true });
  }
}
