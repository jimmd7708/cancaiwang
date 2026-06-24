import { Controller, Post, Body, Param } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { Public } from '../../common/decorators/public.decorator';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('pay')
  async pay(@Body() body: { orderId: number; payMethod: string }) {
    return this.paymentService.createPayment(body.orderId, 0, body.payMethod);
  }

  @Public()
  @Post('callback/:method')
  async callback(@Param('method') method: string, @Body() data: any) {
    await this.paymentService.handleCallback(method, data);
    return 'success';
  }
}
