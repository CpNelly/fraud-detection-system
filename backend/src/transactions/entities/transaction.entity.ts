import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { TransactionType, TransactionStatus, TransactionSeverity } from '../enums';

@Entity('transactions')
export class Transaction {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ name: 'sender_id', nullable: true })
  senderId: string;

  @ApiProperty()
  @Column({ name: 'receiver_id', nullable: true })
  receiverId: string;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @ApiProperty({ enum: TransactionType })
  @Column({ name: 'transaction_type', type: 'varchar' })
  transactionType: TransactionType;

  @ApiProperty({ enum: TransactionStatus })
  @Column({ type: 'varchar', default: TransactionStatus.PENDING })
  status: TransactionStatus;

  @ApiProperty({ enum: TransactionSeverity, nullable: true })
  @Column({ type: 'varchar', nullable: true })
  severity: TransactionSeverity;

  @ApiProperty()
  @Column({ name: 'otp_required', default: false })
  otpRequired: boolean;

  @ApiProperty()
  @Column({ name: 'otp_verified', default: false })
  otpVerified: boolean;

  @ApiProperty({ nullable: true })
  @Column({ nullable: true })
  description: string;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
