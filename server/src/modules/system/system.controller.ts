import { Controller, Get, Put, Post, Body, Param, Query } from '@nestjs/common';
import { SystemService } from './system.service';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole, UserStatus } from '../user/user.entity';
import { JobStatus } from '../job/job.entity';
import { CompanyAuthStatus } from '../company/company.entity';

@Controller('admin')
export class SystemController {
  constructor(private readonly systemService: SystemService) {}

  @Public()
  @Post('login')
  async login(@Body() body: { username: string; password: string }) {
    const { username, password } = body;
    if (username === 'admin' && password === 'admin123') {
      return {
        token: 'admin-token-' + Date.now(),
        admin: { id: 1, username: 'admin', nickname: '超级管理员' },
      };
    }
    return { code: 401, message: '用户名或密码错误', data: null };
  }

  @Public()
  @Get('stats/overview')
  async getOverviewStats() {
    return this.systemService.getOverviewStats();
  }

  @Public()
  @Get('user/list')
  async getUserList(
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
    @Query('keyword') keyword?: string,
    @Query('role') role?: UserRole,
    @Query('status') status?: UserStatus,
  ) {
    return this.systemService.getUserList({ page, pageSize, keyword, role, status });
  }

  @Public()
  @Put('user/:id/status')
  async updateUserStatus(
    @Param('id') id: number,
    @Body('status') status: UserStatus,
  ) {
    return this.systemService.updateUserStatus(id, status);
  }

  @Public()
  @Get('job/list')
  async getJobList(
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
    @Query('keyword') keyword?: string,
    @Query('status') status?: JobStatus,
  ) {
    return this.systemService.getJobList({ page, pageSize, keyword, status });
  }

  @Public()
  @Put('job/:id/audit')
  async auditJob(
    @Param('id') id: number,
    @Body('pass') pass: boolean,
    @Body('reason') reason?: string,
  ) {
    return this.systemService.auditJob(id, pass, reason);
  }

  @Public()
  @Put('job/:id/offline')
  async offlineJob(@Param('id') id: number) {
    return this.systemService.offlineJob(id);
  }

  @Public()
  @Put('job/:id/platform')
  async updatePlatformStatus(
    @Param('id') id: number,
    @Body('platform') platform: string,
    @Body('enabled') enabled: boolean,
  ) {
    return this.systemService.updatePlatformStatus(id, platform, enabled);
  }

  @Public()
  @Get('company/list')
  async getCompanyList(
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
    @Query('keyword') keyword?: string,
    @Query('authStatus') authStatus?: CompanyAuthStatus,
  ) {
    return this.systemService.getCompanyList({ page, pageSize, keyword, authStatus });
  }

  @Public()
  @Put('company/:id/audit')
  async auditCompany(
    @Param('id') id: number,
    @Body('pass') pass: boolean,
    @Body('reason') reason?: string,
  ) {
    return this.systemService.auditCompany(id, pass, reason);
  }
}