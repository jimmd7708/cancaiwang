import { Controller, Get, Post, Put, Body, Param, Query } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { User } from '../user/user.entity';
import { CompanyAuthStatus } from './company.entity';

@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Public()
  @Get('list')
  async list(
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
    @Query('keyword') keyword?: string,
    @Query('city') city?: string,
  ) {
    return this.companyService.list({
      page,
      pageSize,
      keyword,
      city,
      authStatus: CompanyAuthStatus.AUTHENTICATED,
    });
  }

  @Public()
  @Get(':id')
  async detail(@Param('id') id: number) {
    await this.companyService.incrementViewCount(id);
    return this.companyService.findById(id);
  }

  @Get('mine')
  async myCompany(@CurrentUser() user: User) {
    const company = await this.companyService.findByUserId(user.id);
    return company || {};
  }

  @Put('mine')
  async updateMyCompany(
    @CurrentUser() user: User,
    @Body() data: any,
  ) {
    return this.companyService.updateByUserId(user.id, data);
  }

  @Post('auth')
  async submitAuth(
    @CurrentUser() user: User,
    @Body() data: any,
  ) {
    return this.companyService.submitAuth(user.id, data);
  }
}
