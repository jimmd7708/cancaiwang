import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum CompanyAuthStatus {
  UNAUTHENTICATED = 0,
  AUTHENTICATING = 1,
  AUTHENTICATED = 2,
  FAILED = 3,
}

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'int', unique: true })
  @Index()
  user_id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  short_name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  logo: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  industry: string;

  @Column({ type: 'int', default: 0 })
  scale_min: number;

  @Column({ type: 'int', default: 0 })
  scale_max: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  district: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  address: string;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
  longitude: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  benefits: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  contact_name: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  contact_phone: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  business_license_no: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  business_license: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  legal_person: string;

  @Column({ type: 'varchar', enum: CompanyAuthStatus, default: CompanyAuthStatus.UNAUTHENTICATED })
  @Index()
  auth_status: CompanyAuthStatus;

  @Column({ type: 'text', nullable: true })
  auth_reject_reason: string;

  @Column({ type: 'datetime', nullable: true })
  auth_time: Date;

  @Column({ type: 'int', default: 0 })
  job_count: number;

  @Column({ type: 'int', default: 0 })
  view_count: number;

  @Column({ type: 'int', default: 0 })
  store_count: number;

  @CreateDateColumn({ type: 'datetime' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;
}
