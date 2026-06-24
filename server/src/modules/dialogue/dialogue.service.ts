import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation, Message, MessageRole, MessageType } from './dialogue.entity';
import { LlmService } from '../llm/llm.service';
import { VoiceService } from '../voice/voice.service';
import { JobService } from '../job/job.service';
import { UserService } from '../user/user.service';

@Injectable()
export class DialogueService {
  constructor(
    @InjectRepository(Conversation)
    private conversationRepository: Repository<Conversation>,
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
    private llmService: LlmService,
    private voiceService: VoiceService,
    private jobService: JobService,
    private userService: UserService,
  ) {}

  async createConversation(userId: number | null, deviceId: string, role: string): Promise<Conversation> {
    const conversation = this.conversationRepository.create({
      user_id: userId,
      device_id: deviceId,
      role,
      title: '新对话',
    });
    return this.conversationRepository.save(conversation);
  }

  async getOrCreateConversation(userId: number | null, deviceId: string, role: string): Promise<Conversation> {
    let conversation = null;

    if (userId) {
      conversation = await this.conversationRepository.findOne({
        where: { user_id: userId },
        order: { created_at: 'DESC' },
      });
    } else if (deviceId) {
      conversation = await this.conversationRepository.findOne({
        where: { device_id: deviceId },
        order: { created_at: 'DESC' },
      });
    }

    if (!conversation) {
      conversation = await this.createConversation(userId, deviceId, role);
    }

    return conversation;
  }

  async sendMessage(
    conversationId: number,
    content: string,
    type: MessageType = MessageType.TEXT,
  ): Promise<{ reply: string; cards?: any[]; audioUrl?: string; needLogin?: boolean; loginAction?: string }> {
    const conversation = await this.conversationRepository.findOne({ where: { id: conversationId } });
    if (!conversation) {
      throw new Error('会话不存在');
    }

    await this.addMessage(conversationId, MessageRole.USER, type, content);

    const messages = await this.getMessageHistory(conversationId, 20);

    const reply = await this.llmService.chat(messages.map(m => ({
      role: m.role === MessageRole.USER ? 'user' : m.role === MessageRole.ASSISTANT ? 'assistant' : 'system',
      content: m.content,
    })));

    let cards: any[] = [];
    let needLogin = false;
    let loginAction: string | undefined;

    if (reply.includes('推荐') || content.includes('推荐') || content.includes('找工作')) {
      const jobs = await this.jobService.list({ page: 1, pageSize: 3 });
      cards = jobs.list.map(job => ({
        type: 'job',
        data: {
          id: job.id,
          title: job.title,
          salary: `${job.salary_min}-${job.salary_max}`,
          city: job.city,
          company: '',
        },
      }));
    }

    await this.addMessage(conversationId, MessageRole.ASSISTANT, MessageType.TEXT, reply, cards);

    conversation.message_count += 1;
    conversation.last_message_at = new Date();
    await this.conversationRepository.save(conversation);

    return {
      reply,
      cards: cards.length > 0 ? cards : undefined,
      needLogin,
      loginAction,
    };
  }

  async sendVoiceMessage(
    conversationId: number,
    audioBuffer: Buffer,
  ): Promise<{ recognizedText: string; reply: string; cards?: any[]; audioUrl: string }> {
    const recognizedText = await this.voiceService.recognize(audioBuffer);
    const result = await this.sendMessage(conversationId, recognizedText, MessageType.VOICE);

    const audioUrl = '';

    return {
      recognizedText,
      reply: result.reply,
      cards: result.cards,
      audioUrl,
    };
  }

  async addMessage(
    conversationId: number,
    role: MessageRole,
    type: MessageType,
    content: string,
    cards?: any[],
  ): Promise<Message> {
    const message = this.messageRepository.create({
      conversation_id: conversationId,
      role,
      type,
      content,
      cards,
    });
    return this.messageRepository.save(message);
  }

  async getMessageHistory(conversationId: number, limit: number = 50): Promise<Message[]> {
    const messages = await this.messageRepository.find({
      where: { conversation_id: conversationId },
      order: { created_at: 'DESC' },
      take: limit,
    });
    return messages.reverse();
  }

  async getConversationList(userId: number, page: number, pageSize: number): Promise<{ list: Conversation[]; total: number }> {
    const [list, total] = await this.conversationRepository.findAndCount({
      where: { user_id: userId },
      order: { last_message_at: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { list, total };
  }

  async getWelcomeMessage(role: string): Promise<{ message: string }> {
    if (role === 'employer') {
      return { message: '你好呀老板！我是你的AI招聘助手～想招什么岗位？直接告诉我就行！比如"我要招一个川菜厨师，在成都，月薪8000"。' };
    }
    return { message: '你好呀～我是你的AI求职助手！想找什么工作？直接告诉我就行！比如"我想找厨师的工作，在北京，月薪6000以上"。' };
  }

  async mergeGuestToUser(deviceId: string, userId: number): Promise<void> {
    await this.conversationRepository.update(
      { device_id: deviceId },
      { user_id: userId, device_id: null },
    );
  }
}
