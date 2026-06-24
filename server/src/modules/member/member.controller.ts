import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { MemberService } from './member.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { User } from '../user/user.entity';

@Controller('member')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @Public()
  @Get('plans')
  async getPlans(@Query('role') role?: string) {
    return this.memberService.getPlans(role);
  }

  @Get('info')
  async getInfo(@CurrentUser() user: User) {
    return this.memberService.getMemberInfo(user.id);
  }

  @Post('subscribe')
  async subscribe(
    @CurrentUser() user: User,
    @Body() body: any,
  ) {
    return { success: true, orderId: 0 };
  }
}
