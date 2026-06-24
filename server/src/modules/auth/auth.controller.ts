import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole, Platform } from '../user/user.entity';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('sms-code')
  async sendSmsCode(@Body('phone') phone: string) {
    await this.authService.sendSmsCode(phone);
    return { success: true };
  }

  @Public()
  @Post('login/sms')
  async loginBySms(
    @Body('phone') phone: string,
    @Body('code') code: string,
    @Body('role') role: UserRole,
    @Body('platform') platform: Platform = Platform.APP,
  ) {
    return this.authService.loginWithPhone(phone, code, role, platform);
  }

  @Public()
  @Post('login/password')
  async loginByPassword(
    @Body('phone') phone: string,
    @Body('password') password: string,
  ) {
    return this.authService.loginWithPassword(phone, password);
  }

  @Public()
  @Post('login/wx')
  async wxLogin(
    @Body('code') code: string,
    @Body('role') role: UserRole,
    @Body('phoneInfo') phoneInfo?: any,
  ) {
    return this.authService.wxLogin(code, role, phoneInfo);
  }

  @Public()
  @Post('login/dy')
  async dyLogin(
    @Body('code') code: string,
    @Body('role') role: UserRole,
    @Body('phoneInfo') phoneInfo?: any,
  ) {
    return this.authService.dyLogin(code, role, phoneInfo);
  }
}
