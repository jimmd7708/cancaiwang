import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from './user.entity';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('profile')
  async getProfile(@CurrentUser() user: User) {
    const userInfo = await this.userService.findById(user.id);
    const { password, ...result } = userInfo;
    return result;
  }

  @Put('profile')
  async updateProfile(
    @CurrentUser() user: User,
    @Body() data: Partial<User>,
  ) {
    const updated = await this.userService.update(user.id, data);
    const { password, ...result } = updated;
    return result;
  }
}
