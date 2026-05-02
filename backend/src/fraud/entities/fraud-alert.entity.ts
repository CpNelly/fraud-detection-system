import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('fraud_alerts')
export class FraudAlert {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({ name: 'transaction_id' })
  transactionId: string;

  @ApiProperty()
  @Column({ name: 'rules_triggered', type: 'jsonb', default: [] })
  rulesTriggered: object[];

  @ApiProperty()
  @Column({ name: 'rules_score', type: 'decimal', precision: 5, scale: 4, default: 0 })
  rulesScore: number;

  @ApiProperty({ nullable: true })
  @Column({ name: 'ml_score', type: 'decimal', precision: 5, scale: 4, nullable: true })
  mlScore: number;

  @ApiProperty()
  @Column({ name: 'shap_values', type: 'jsonb', default: {} })
  shapValues: object;

  @ApiProperty()
  @Column({ name: 'top_features', type: 'jsonb', default: [] })
  topFeatures: object[];

  @ApiProperty({ nullable: true })
  @Column({ name: 'gnn_score', type: 'decimal', precision: 5, scale: 4, nullable: true })
  gnnScore: number;

  @ApiProperty()
  @Column({ name: 'attention_weights', type: 'jsonb', default: [] })
  attentionWeights: object[];

  @ApiProperty()
  @Column({ name: 'subgraph', type: 'jsonb', default: {} })
  subgraph: object;

  @ApiProperty({ nullable: true })
  @Column({ name: 'aggregated_score', type: 'decimal', precision: 5, scale: 4, nullable: true })
  aggregatedScore: number;

  @ApiProperty()
  @Column()
  severity: string;

  @ApiProperty()
  @Column({ name: 'admin_action', default: 'pending' })
  adminAction: string;

  @ApiProperty({ nullable: true })
  @Column({ name: 'admin_id', nullable: true })
  adminId: string;

  @ApiProperty({ nullable: true })
  @Column({ name: 'admin_note', nullable: true })
  adminNote: string;

  @ApiProperty({ nullable: true })
  @Column({ name: 'reviewed_at', nullable: true })
  reviewedAt: Date;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
