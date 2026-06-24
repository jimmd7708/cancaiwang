import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { JobService } from './job.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { User } from '../user/user.entity';
import { JobStatus, JobType } from './job.entity';

@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @Public()
  @Get('list')
  async list(
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
    @Query('keyword') keyword?: string,
    @Query('categoryId') categoryId?: number,
    @Query('city') city?: string,
    @Query('jobType') jobType?: JobType,
    @Query('salaryMin') salaryMin?: number,
    @Query('salaryMax') salaryMax?: number,
  ) {
    return this.jobService.list({
      page,
      pageSize,
      keyword,
      categoryId,
      city,
      jobType,
      salaryMin,
      salaryMax,
      status: JobStatus.PUBLISHED,
    });
  }

  @Public()
  @Get(':id')
  async detail(@Param('id') id: number) {
    await this.jobService.incrementViewCount(id);
    return this.jobService.findById(id);
  }

  @Get('mine')
  async myJobs(
    @CurrentUser() user: User,
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
  ) {
    return this.jobService.getMyJobs(user.id, page, pageSize);
  }

  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() data: any,
  ) {
    const companyId = data.companyId || 0;
    return this.jobService.create(user.id, companyId, data);
  }

  @Put(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id') id: number,
    @Body() data: any,
  ) {
    return this.jobService.update(id, user.id, data);
  }

  @Put(':id/status')
  async updateStatus(
    @CurrentUser() user: User,
    @Param('id') id: number,
    @Body('status') status: JobStatus,
  ) {
    return this.jobService.updateStatus(id, status);
  }

  @Delete(':id')
  async delete(
    @CurrentUser() user: User,
    @Param('id') id: number,
  ) {
    await this.jobService.delete(id, user.id);
    return { success: true };
  }
}
