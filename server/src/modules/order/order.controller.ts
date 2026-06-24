import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { OrderService } from './order.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../user/user.entity';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post('create')
  async create(@CurrentUser() user: User, @Body() body: any) {
    return this.orderService.create({
      user_id: user.id,
      order_type: body.orderType,
      item_id: body.itemId,
      item_key: body.itemKey,
      item_name: body.itemName,
      quantity: body.quantity || 1,
      total_amount: body.amount || 0,
      pay_amount: body.amount || 0,
    });
  }

  @Get('my')
  async myOrders(
    @CurrentUser() user: User,
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
    @Query('orderType') orderType?: string,
    @Query('payStatus') payStatus?: string,
  ) {
    return this.orderService.myOrders(user.id, { page, pageSize, orderType, payStatus });
  }

  @Get(':id')
  async detail(@Param('id') id: number) {
    return this.orderService.findById(id);
  }
}
