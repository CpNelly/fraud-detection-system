import { Injectable } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';

export type NotificationType =
  | 'transaction.completed'
  | 'transaction.received'
  | 'transaction.blocked'
  | 'transaction.pending_otp'
  | 'transaction.otp_verified'
  | 'balance.updated'
  | 'deposit.completed';

export interface NotificationPayload {
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  timestamp: string;
}

@Injectable()
export class NotificationsService {
  constructor(private readonly gateway: NotificationsGateway) {}

  notify(userId: string, type: NotificationType, title: string, message: string, data?: Record<string, unknown>) {
    const payload: NotificationPayload = {
      type,
      title,
      message,
      data,
      timestamp: new Date().toISOString(),
    };
    this.gateway.emitToUser(userId, 'notification', payload);
  }

  transactionCompleted(senderId: string, amount: number, transactionId: string) {
    this.notify(senderId, 'transaction.completed', 'Transfer Sent', `Your transfer of ${amount.toLocaleString()} XAF was completed.`, { transactionId, amount });
  }

  moneyReceived(receiverId: string, amount: number, senderName: string, transactionId: string) {
    this.notify(receiverId, 'transaction.received', 'Money Received', `You received ${amount.toLocaleString()} XAF from ${senderName}.`, { transactionId, amount, senderName });
  }

  transactionBlocked(userId: string, amount: number, reason: string, transactionId: string) {
    this.notify(userId, 'transaction.blocked', 'Transaction Blocked', `Your transaction of ${amount.toLocaleString()} XAF was blocked: ${reason}`, { transactionId, amount, reason });
  }

  otpRequired(userId: string, amount: number, transactionId: string) {
    this.notify(userId, 'transaction.pending_otp', 'OTP Required', `Enter the OTP sent to your registered contact to complete your ${amount.toLocaleString()} XAF transaction.`, { transactionId, amount });
  }

  otpVerified(userId: string, amount: number, transactionId: string) {
    this.notify(userId, 'transaction.otp_verified', 'Transaction Verified', `Your ${amount.toLocaleString()} XAF transaction has been verified and completed.`, { transactionId, amount });
  }

  depositCompleted(userId: string, amount: number, newBalance: number, transactionId: string) {
    this.notify(userId, 'deposit.completed', 'Deposit Successful', `${amount.toLocaleString()} XAF has been added to your account.`, { transactionId, amount, newBalance });
  }

  cashOutCompleted(userId: string, amount: number, transactionId: string) {
    this.notify(userId, 'transaction.completed', 'Cash Out Successful', `${amount.toLocaleString()} XAF has been cashed out from your account.`, { transactionId, amount });
  }

  balanceUpdated(userId: string, newBalance: number) {
    this.notify(userId, 'balance.updated', 'Balance Updated', `Your new balance is ${newBalance.toLocaleString()} XAF.`, { newBalance });
  }
}
