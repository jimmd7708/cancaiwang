import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MemberPlan, Subscription } from './member.entity';
import { UserService } from '../user/user.service';

@Injectable()
export class MemberService {
  constructor(
    @InjectRepository(MemberPlan)
    private memberPlanRepository: Repository<MemberPlan>,
    @InjectRepository(Subscription)
    private subscriptionRepository: Repository<Subscription>,
    private userService: UserService,
  ) {}

  async getPlans(role?: string) {
    const qb = this.memberPlanRepository.createQueryBuilder('plan');
    if (role) {
      qb.andWhere('plan.role = :role', { role });
    }
    qb.andWhere('plan.status = 1');
    qb.orderBy('plan.sort_order', 'ASC');
    const list = await qb.getMany();
    return { list };
  }

  async getMemberInfo(userId: number) {
    const user = await this.userService.findById(userId);
    return {
      level: user.member_level,
      levelName: this.getLevelName(user.member_level),
      expireAt: user.member_expire_at,
      aiModelLevel: user.ai_model_level,
    };
  }

  private getLevelName(level: string): string {
    const names: Record<string, string> = {
      free: '免费版',
      basic: '基础版',
      pro: '专业版',
      enterprise: '企业版',
      worker_vip: 'VIP会员',
    };
    return names[level] || '免费版';
  }

  async createPlan(data: any) {
    const plan = this.memberPlanRepository.create(data);
    return this.memberPlanRepository.save(plan);
  }
}
