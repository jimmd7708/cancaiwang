import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum OrderType {
  SUBSCRIPTION = 'subscription',
  VALUE_ADDED = 'value_added',
}

export enum PayStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  @Index()
  order_no: string;

  @Column({ type: 'int' })
  @Index()
  user_id: number;

  @Column({ type: 'varchar', enum: OrderType })
  order_type: OrderType;

  @Column({ type: 'int' })
  item_id: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  item_key: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  item_name: string;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total_amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount_amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  pay_amount: number;

  @Column({ type: 'varchar', enum: PayStatus, default: PayStatus.PENDING })
  @Index()
  pay_status: PayStatus;

  @Column({ type: 'varchar', length: 20, nullable: true })
  pay_method: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  pay_transaction_id: string;

  @Column({ type: 'datetime', nullable: true })
  paid_at: Date;

  @Column({ type: 'datetime', nullable: true })
  expire_at: Date;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @CreateDateColumn({ type: 'datetime' })
  @Index()
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;
}
