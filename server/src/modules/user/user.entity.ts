import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum UserRole {
  WORKER = 'worker',
  EMPLOYER = 'employer',
}

export enum UserStatus {
  DISABLED = 0,
  NORMAL = 1,
}

export enum AuthStatus {
  UNAUTHENTICATED = 0,
  AUTHENTICATING = 1,
  AUTHENTICATED = 2,
  FAILED = 3,
}

export enum Platform {
  APP = 'app',
  WECHAT = 'wechat',
  DOUYIN = 'douyin',
  H5 = 'h5',
}

export enum MemberLevel {
  FREE = 'free',
  BASIC = 'basic',
  PRO = 'pro',
  ENTERPRISE = 'enterprise',
  WORKER_VIP = 'worker_vip',
}

export enum AiModelLevel {
  BASIC = 'basic',
  STANDARD = 'standard',
  ADVANCED = 'advanced',
  FLAGSHIP = 'flagship',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 20, unique: true, nullable: true })
  @Index()
  phone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  password: string;

  @Column({ type: 'varchar', enum: UserRole, default: UserRole.WORKER })
  @Index()
  role: UserRole;

  @Column({ type: 'varchar', length: 50, nullable: true })
  nickname: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  avatar: string;

  @Column({ type: 'tinyint', nullable: true, comment: '1男 2女' })
  gender: number;

  @Column({ type: 'int', nullable: true })
  age: number;

  @Column({ type: 'varchar', enum: Platform, nullable: true })
  register_platform: Platform;

  @Column({ type: 'varchar', enum: Platform, nullable: true })
  last_login_platform: Platform;

  @Column({ type: 'varchar', length: 100, unique: true, nullable: true })
  wx_openid: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  wx_unionid: string;

  @Column({ type: 'varchar', length: 100, unique: true, nullable: true })
  dy_openid: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  dy_unionid: string;

  @Column({ type: 'varchar', length: 20, default: MemberLevel.FREE })
  member_level: MemberLevel;

  @Column({ type: 'datetime', nullable: true })
  member_expire_at: Date;

  @Column({ type: 'varchar', length: 20, default: AiModelLevel.BASIC })
  ai_model_level: AiModelLevel;

  @Column({ type: 'int', default: 0, comment: '今日已推荐次数' })
  daily_recommend_count: number;

  @Column({ type: 'date', nullable: true, comment: '推荐计数重置日期' })
  recommend_count_reset_at: string;

  @Column({ type: 'tinyint', default: 1 })
  status: UserStatus;

  @Column({ type: 'varchar', length: 50, nullable: true })
  real_name: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  id_card: string;

  @Column({ type: 'tinyint', default: 0 })
  auth_status: AuthStatus;

  @Column({ type: 'datetime', nullable: true })
  last_login_at: Date;

  @CreateDateColumn({ type: 'datetime' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;
}
