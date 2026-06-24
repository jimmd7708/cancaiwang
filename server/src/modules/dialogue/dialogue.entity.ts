import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system',
}

export enum MessageType {
  TEXT = 'text',
  VOICE = 'voice',
  CARD = 'card',
}

@Entity('conversations')
export class Conversation {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'int', nullable: true })
  @Index()
  user_id: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  device_id: string;

  @Column({ type: 'varchar', length: 50, default: 'worker' })
  role: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  title: string;

  @Column({ type: 'text', nullable: true })
  context: string;

  @Column({ type: 'json', nullable: true })
  extracted_data: any;

  @Column({ type: 'int', default: 0 })
  message_count: number;

  @Column({ type: 'datetime', nullable: true })
  last_message_at: Date;

  @CreateDateColumn({ type: 'datetime' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;
}

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'int' })
  @Index()
  conversation_id: number;

  @Column({ type: 'varchar', enum: MessageRole })
  role: MessageRole;

  @Column({ type: 'varchar', enum: MessageType, default: MessageType.TEXT })
  type: MessageType;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  audio_url: string;

  @Column({ type: 'json', nullable: true })
  cards: any;

  @Column({ type: 'varchar', length: 50, nullable: true })
  intent: string;

  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'int', default: 0 })
  tokens_input: number;

  @Column({ type: 'int', default: 0 })
  tokens_output: number;

  @CreateDateColumn({ type: 'datetime' })
  created_at: Date;
}
