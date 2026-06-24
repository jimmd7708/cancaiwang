import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { User, UserRole, Platform } from '../user/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async generateToken(user: User) {
    const payload = { sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      expires_in: '7d',
    };
  }

  async loginWithPhone(phone: string, code: string, role: UserRole, platform: Platform = Platform.APP) {
    if (!code || code.length !== 6) {
      throw new BadRequestException('验证码格式不正确');
    }

    let user = await this.userService.findByPhone(phone);

    if (!user) {
      user = await this.userService.create({
        phone,
        role,
        nickname: `用户${phone.slice(-4)}`,
        register_platform: platform,
      });
    } else if (user.role !== role) {
      await this.userService.updateRole(user.id, role);
      user.role = role;
    }

    if (user.status === 0) {
      throw new UnauthorizedException('账号已被禁用');
    }

    await this.userService.updateLastLogin(user.id, platform);
    const token = await this.generateToken(user);

    return {
      token,
      user: this.sanitizeUser(user),
    };
  }

  async loginWithPassword(phone: string, password: string) {
    const user = await this.userService.findByPhone(phone);
    if (!user) {
      throw new UnauthorizedException('手机号或密码错误');
    }

    const isValid = await this.userService.checkPassword(user, password);
    if (!isValid) {
      throw new UnauthorizedException('手机号或密码错误');
    }

    if (user.status === 0) {
      throw new UnauthorizedException('账号已被禁用');
    }

    await this.userService.updateLastLogin(user.id, Platform.APP);
    const token = await this.generateToken(user);

    return {
      token,
      user: this.sanitizeUser(user),
    };
  }

  async wxLogin(code: string, role: UserRole, phoneInfo?: any) {
    let user = null;

    if (phoneInfo?.phoneNumber) {
      user = await this.userService.findByPhone(phoneInfo.phoneNumber);
    }

    if (!user) {
      user = await this.userService.create({
        phone: phoneInfo?.phoneNumber,
        role,
        wx_openid: phoneInfo?.openid,
        wx_unionid: phoneInfo?.unionid,
        nickname: `微信用户${Math.floor(Math.random() * 10000)}`,
        register_platform: Platform.WECHAT,
      });
    } else {
      if (!user.wx_openid && phoneInfo?.openid) {
        await this.userService.update(user.id, {
          wx_openid: phoneInfo.openid,
          wx_unionid: phoneInfo.unionid,
        });
      }
    }

    await this.userService.updateLastLogin(user.id, Platform.WECHAT);
    const token = await this.generateToken(user);

    return {
      token,
      user: this.sanitizeUser(user),
      needBindPhone: !user.phone,
    };
  }

  async dyLogin(code: string, role: UserRole, phoneInfo?: any) {
    let user = null;

    if (phoneInfo?.phoneNumber) {
      user = await this.userService.findByPhone(phoneInfo.phoneNumber);
    }

    if (!user) {
      user = await this.userService.create({
        phone: phoneInfo?.phoneNumber,
        role,
        dy_openid: phoneInfo?.openid,
        dy_unionid: phoneInfo?.unionid,
        nickname: `抖音用户${Math.floor(Math.random() * 10000)}`,
        register_platform: Platform.DOUYIN,
      });
    } else {
      if (!user.dy_openid && phoneInfo?.openid) {
        await this.userService.update(user.id, {
          dy_openid: phoneInfo.openid,
          dy_unionid: phoneInfo.unionid,
        });
      }
    }

    await this.userService.updateLastLogin(user.id, Platform.DOUYIN);
    const token = await this.generateToken(user);

    return {
      token,
      user: this.sanitizeUser(user),
      needBindPhone: !user.phone,
    };
  }

  async sendSmsCode(phone: string): Promise<boolean> {
    console.log(`[SMS] 发送验证码到 ${phone}, 验证码: 123456`);
    return true;
  }

  private sanitizeUser(user: User) {
    const { password, ...result } = user;
    return result;
  }
}
