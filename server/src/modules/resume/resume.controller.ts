import { Controller, Get, Post, Put, Body, Param, Query } from '@nestjs/common';
import { ResumeService } from './resume.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { User } from '../user/user.entity';
import { ResumeStatus } from './resume.entity';

@Controller('resume')
export class ResumeController {
  constructor(private readonly resumeService: ResumeService) {}

  @Public()
  @Get('list')
  async list(
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
    @Query('keyword') keyword?: string,
    @Query('categoryId') categoryId?: number,
    @Query('city') city?: string,
    @Query('salaryMin') salaryMin?: number,
    @Query('salaryMax') salaryMax?: number,
    @Query('experience') experience?: number,
  ) {
    return this.resumeService.list({
      page,
      pageSize,
      keyword,
      categoryId,
      city,
      salaryMin,
      salaryMax,
      experience,
      status: ResumeStatus.PUBLIC,
    });
  }

  @Public()
  @Get(':id')
  async detail(@Param('id') id: number) {
    await this.resumeService.incrementViewCount(id);
    return this.resumeService.findById(id);
  }

  @Get('mine')
  async myResume(@CurrentUser() user: User) {
    const resume = await this.resumeService.findByUserId(user.id);
    return resume || {};
  }

  @Put('mine')
  async updateMyResume(
    @CurrentUser() user: User,
    @Body() data: any,
  ) {
    return this.resumeService.updateByUserId(user.id, data);
  }

  @Post('mine')
  async createMyResume(
    @CurrentUser() user: User,
    @Body() data: any,
  ) {
    return this.resumeService.create(user.id, data);
  }
}
