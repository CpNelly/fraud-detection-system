export enum TransactionType {
  SEND    = 'send',
  CASHOUT = 'cashout',
  DEPOSIT = 'deposit',
}

export enum TransactionStatus {
  PENDING   = 'pending',
  COMPLETED = 'completed',
  REJECTED  = 'rejected',
  BLOCKED   = 'blocked',
}

export enum TransactionSeverity {
  LOW     = 'LOW',
  MEDIUM  = 'MEDIUM',
  HIGH    = 'HIGH',
  BLOCKED = 'BLOCKED',
}
