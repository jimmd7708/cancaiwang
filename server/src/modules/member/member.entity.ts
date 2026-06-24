import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('member_plans')
export class MemberPlan {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  plan_key: string;

  @Column({ type: 'varchar', length: 100 })
  plan_name: string;

  @Column({ type: 'varchar', length: 20 })
  role: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  price_monthly: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  price_yearly: number;

  @Column({ type: 'varchar', length: 20, default: 'basic' })
  ai_model_level: string;

  @Column({ type: 'int', default: 0 })
  daily_recommend_limit: number;

  @Column({ type: 'int', default: 0 })
  monthly_job_post_limit: number;

  @Column({ type: 'int', default: 1 })
  store_limit: number;

  @Column({ type: 'json', nullable: true })
  features: any;

  @Column({ type: 'int', default: 0 })
  sort_order: number;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn({ type: 'datetime' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;
}

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  plan_id: number;

  @Column({ type: 'varchar', length: 50 })
  plan_key: string;

  @Column({ type: 'int', nullable: true })
  order_id: number;

  @Column({ type: 'datetime' })
  start_at: Date;

  @Column({ type: 'datetime' })
  end_at: Date;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: string;

  @Column({ type: 'tinyint', default: 0 })
  auto_renew: number;

  @CreateDateColumn({ type: 'datetime' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;
}
