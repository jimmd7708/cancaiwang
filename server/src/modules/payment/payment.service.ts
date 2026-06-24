import { Injectable } from '@nestjs/common';

@Injectable()
export class PaymentService {
  async createPayment(orderId: number, amount: number, method: string): Promise<any> {
    return {
      payParams: {
        orderId,
        amount,
        method,
      },
    };
  }

  async handleCallback(method: string, data: any): Promise<boolean> {
    console.log(`[Payment] ${method} 支付回调:`, data);
    return true;
  }
}
