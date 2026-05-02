import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('fraud_rules')
export class FraudRule {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ name: 'rule_name', unique: true })
  ruleName: string;

  @ApiProperty()
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ nullable: true })
  @Column({ name: 'threshold_value', type: 'decimal', precision: 15, scale: 2, nullable: true })
  thresholdValue: number;

  @ApiProperty({ nullable: true })
  @Column({ name: 'time_window_minutes', nullable: true })
  timeWindowMinutes: number;

  @ApiProperty()
  @Column({ name: 'is_hard_block', default: false })
  isHardBlock: boolean;

  @ApiProperty()
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @ApiProperty()
  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0.5 })
  weight: number;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
