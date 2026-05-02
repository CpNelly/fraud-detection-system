import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('otp_tokens')
export class OtpToken {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ name: 'user_id' })
  userId: string;

  @ApiProperty()
  @Column({ length: 6 })
  token: string;

  @ApiProperty({ nullable: true })
  @Column({ name: 'transaction_ref', nullable: true })
  transactionRef: string;

  @ApiProperty()
  @Column({ name: 'expires_at' })
  expiresAt: Date;

  @ApiProperty()
  @Column({ default: false })
  used: boolean;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
