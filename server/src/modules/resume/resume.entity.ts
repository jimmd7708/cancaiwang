import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum ResumeStatus {
  DRAFT = 0,
  PUBLIC = 1,
  PRIVATE = 2,
}

@Entity('resumes')
export class Resume {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'int', unique: true })
  @Index()
  user_id: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  real_name: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'tinyint', default: 1, comment: '1男 2女' })
  gender: number;

  @Column({ type: 'int', nullable: true })
  age: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  avatar: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  wechat: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  district: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  address: string;

  @Column({ type: 'int', nullable: true })
  @Index()
  category_id: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  job_title: string;

  @Column({ type: 'int', default: 0 })
  salary_expect_min: number;

  @Column({ type: 'int', default: 0 })
  salary_expect_max: number;

  @Column({ type: 'int', default: 0 })
  experience_years: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  education: string;

  @Column({ type: 'text', nullable: true })
  skills: string;

  @Column({ type: 'text', nullable: true })
  work_experience: string;

  @Column({ type: 'text', nullable: true })
  education_experience: string;

  @Column({ type: 'text', nullable: true })
  self_introduction: string;

  @Column({ type: 'json', nullable: true })
  work_history: any;

  @Column({ type: 'json', nullable: true })
  education_history: any;

  @Column({ type: 'json', nullable: true })
  certificates: any;

  @Column({ type: 'varchar', enum: ResumeStatus, default: ResumeStatus.DRAFT })
  status: ResumeStatus;

  @Column({ type: 'int', default: 0 })
  view_count: number;

  @Column({ type: 'int', default: 0 })
  apply_count: number;

  @CreateDateColumn({ type: 'datetime' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;
}
