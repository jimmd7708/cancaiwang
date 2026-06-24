import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './order.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async create(data: Partial<Order>): Promise<Order> {
    const order = this.orderRepository.create(data);
    order.order_no = this.generateOrderNo();
    return this.orderRepository.save(order);
  }

  async findById(id: number): Promise<Order> {
    return this.orderRepository.findOne({ where: { id } });
  }

  async findByOrderNo(orderNo: string): Promise<Order> {
    return this.orderRepository.findOne({ where: { order_no: orderNo } });
  }

  async myOrders(userId: number, params: any): Promise<{ list: Order[]; total: number }> {
    const { page = 1, pageSize = 20, orderType, payStatus } = params;
    const pageNum = Number(page) || 1;
    const pageSizeNum = Number(pageSize) || 20;
    const qb = this.orderRepository.createQueryBuilder('order');
    qb.andWhere('order.user_id = :userId', { userId });

    if (orderType) {
      qb.andWhere('order.order_type = :orderType', { orderType });
    }
    if (payStatus) {
      qb.andWhere('order.pay_status = :payStatus', { payStatus });
    }

    qb.orderBy('order.created_at', 'DESC');
    qb.skip((pageNum - 1) * pageSizeNum).take(pageSizeNum);

    const [list, total] = await qb.getManyAndCount();
    return { list, total };
  }

  async updatePayStatus(orderId: number, status: string, transactionId?: string): Promise<void> {
    const updateData: any = { pay_status: status };
    if (transactionId) {
      updateData.pay_transaction_id = transactionId;
      updateData.paid_at = new Date();
    }
    await this.orderRepository.update(orderId, updateData);
  }

  private generateOrderNo(): string {
    const now = new Date();
    const date = now.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    return `CC${date}${random}`;
  }
}
