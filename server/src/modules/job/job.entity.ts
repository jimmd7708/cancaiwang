import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum JobStatus {
  DRAFT = 0,
  PENDING = 1,
  PUBLISHED = 2,
  REJECTED = 3,
  OFFLINE = 4,
}

export enum SalaryType {
  MONTHLY = 'monthly',
  DAILY = 'daily',
  HOURLY = 'hourly',
  PIECE = 'piece',
}

export enum JobType {
  FULL_TIME = 'full_time',
  PART_TIME = 'part_time',
  TEMP = 'temp',
  INTERN = 'intern',
}

@Entity('jobs')
export class Job {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'int' })
  @Index()
  company_id: number;

  @Column({ type: 'int' })
  @Index()
  user_id: number;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  @Column({ type: 'int', nullable: true })
  @Index()
  category_id: number;

  @Column({ type: 'varchar', enum: JobType, default: JobType.FULL_TIME })
  @Index()
  job_type: JobType;

  @Column({ type: 'varchar', enum: SalaryType, default: SalaryType.MONTHLY })
  salary_type: SalaryType;

  @Column({ type: 'int', default: 0 })
  salary_min: number;

  @Column({ type: 'int', default: 0 })
  salary_max: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  salary_negotiable: string;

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

  @Column({ type: 'int', default: 0 })
  experience_years: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  education: string;

  @Column({ type: 'int', default: 0 })
  people_count: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  requirements: string;

  @Column({ type: 'json', nullable: true })
  benefits: any;

  @Column({ type: 'varchar', length: 50, nullable: true })
  contact_name: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  contact_phone: string;

  @Column({ type: 'varchar', enum: JobStatus, default: JobStatus.PENDING })
  @Index()
  status: JobStatus;

  @Column({ type: 'json', nullable: true, comment: '发布平台: ["app","wechat","douyin"]' })
  publish_platforms: any;

  @Column({ type: 'json', nullable: true, comment: '各平台审核状态' })
  platform_status: any;

  @Column({ type: 'json', nullable: true, comment: '各平台拒绝原因' })
  platform_reject_reason: any;

  @Column({ type: 'text', nullable: true })
  reject_reason: string;

  @Column({ type: 'int', default: 0 })
  view_count: number;

  @Column({ type: 'int', default: 0 })
  apply_count: number;

  @Column({ type: 'int', default: 0 })
  collect_count: number;

  @Column({ type: 'datetime', nullable: true })
  published_at: Date;

  @Column({ type: 'datetime', nullable: true })
  expired_at: Date;

  @CreateDateColumn({ type: 'datetime' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;
}
