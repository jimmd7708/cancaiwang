import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole, UserStatus, MemberLevel, AiModelLevel, Platform } from './user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    return user;
  }

  async findByPhone(phone: string): Promise<User> {
    return this.userRepository.findOne({ where: { phone } });
  }

  async findByWxOpenid(wxOpenid: string): Promise<User> {
    return this.userRepository.findOne({ where: { wx_openid: wxOpenid } });
  }

  async findByDyOpenid(dyOpenid: string): Promise<User> {
    return this.userRepository.findOne({ where: { dy_openid: dyOpenid } });
  }

  async create(data: Partial<User>): Promise<User> {
    const user = this.userRepository.create(data);
    if (data.password) {
      user.password = await bcrypt.hash(data.password, 10);
    }
    user.member_level = data.member_level || MemberLevel.FREE;
    user.ai_model_level = data.ai_model_level || AiModelLevel.BASIC;
    return this.userRepository.save(user);
  }

  async update(id: number, data: Partial<User>): Promise<User> {
    const user = await this.findById(id);
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    Object.assign(user, data);
    return this.userRepository.save(user);
  }

  async updateStatus(id: number, status: UserStatus): Promise<void> {
    await this.findById(id);
    await this.userRepository.update(id, { status });
  }

  async updateRole(id: number, role: UserRole): Promise<void> {
    await this.findById(id);
    await this.userRepository.update(id, { role });
  }

  async list(params: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    role?: UserRole;
    status?: UserStatus;
  }): Promise<{ list: User[]; total: number }> {
    const { page = 1, pageSize = 20, keyword, role, status } = params;
    const pageNum = Number(page) || 1;
    const pageSizeNum = Number(pageSize) || 20;
    const qb = this.userRepository.createQueryBuilder('user');

    if (keyword) {
      qb.andWhere('(user.phone LIKE :keyword OR user.nickname LIKE :keyword OR user.real_name LIKE :keyword)', {
        keyword: `%${keyword}%`,
      });
    }

    if (role) {
      qb.andWhere('user.role = :role', { role });
    }

    if (status !== undefined) {
      qb.andWhere('user.status = :status', { status });
    }

    qb.orderBy('user.created_at', 'DESC');
    qb.skip((pageNum - 1) * pageSizeNum).take(pageSizeNum);

    const [list, total] = await qb.getManyAndCount();
    return { list, total };
  }

  async updateLastLogin(id: number, platform: Platform): Promise<void> {
    await this.userRepository.update(id, {
      last_login_at: new Date(),
      last_login_platform: platform,
    });
  }

  async bindPhone(id: number, phone: string): Promise<User> {
    const existing = await this.findByPhone(phone);
    if (existing && existing.id !== id) {
      throw new BadRequestException('该手机号已被注册');
    }
    await this.userRepository.update(id, { phone });
    return this.findById(id);
  }

  async checkPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  async incrementRecommendCount(userId: number): Promise<number> {
    const user = await this.findById(userId);
    const today = new Date().toISOString().split('T')[0];

    if (user.recommend_count_reset_at !== today) {
      user.daily_recommend_count = 1;
      user.recommend_count_reset_at = today;
    } else {
      user.daily_recommend_count += 1;
    }

    await this.userRepository.save(user);
    return user.daily_recommend_count;
  }

  async getRemainingRecommends(userId: number, dailyLimit: number): Promise<number> {
    const user = await this.findById(userId);
    const today = new Date().toISOString().split('T')[0];

    if (user.recommend_count_reset_at !== today) {
      return dailyLimit;
    }

    return Math.max(0, dailyLimit - user.daily_recommend_count);
  }
}
