import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company, CompanyAuthStatus } from './company.entity';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
  ) {}

  async findById(id: number): Promise<Company> {
    const company = await this.companyRepository.findOne({ where: { id } });
    if (!company) {
      throw new NotFoundException('企业不存在');
    }
    return company;
  }

  async findByUserId(userId: number): Promise<Company> {
    return this.companyRepository.findOne({ where: { user_id: userId } });
  }

  async create(userId: number, data: Partial<Company>): Promise<Company> {
    const company = this.companyRepository.create({
      ...data,
      user_id: userId,
      auth_status: CompanyAuthStatus.UNAUTHENTICATED,
    });
    return this.companyRepository.save(company);
  }

  async updateByUserId(userId: number, data: Partial<Company>): Promise<Company> {
    let company = await this.findByUserId(userId);
    if (!company) {
      company = this.companyRepository.create({ user_id: userId });
    }
    Object.assign(company, data);
    return this.companyRepository.save(company);
  }

  async submitAuth(userId: number, data: Partial<Company>): Promise<Company> {
    const company = await this.updateByUserId(userId, {
      ...data,
      auth_status: CompanyAuthStatus.AUTHENTICATING,
    });
    return company;
  }

  async audit(id: number, pass: boolean, reason?: string): Promise<void> {
    await this.findById(id);
    const updateData: any = {
      auth_status: pass ? CompanyAuthStatus.AUTHENTICATED : CompanyAuthStatus.FAILED,
    };
    if (pass) {
      updateData.auth_time = new Date();
    }
    if (reason) {
      updateData.auth_reject_reason = reason;
    }
    await this.companyRepository.update(id, updateData);
  }

  async list(params: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    city?: string;
    authStatus?: CompanyAuthStatus;
  }): Promise<{ list: Company[]; total: number }> {
    const { page = 1, pageSize = 20, keyword, city, authStatus } = params;
    const pageNum = Number(page) || 1;
    const pageSizeNum = Number(pageSize) || 20;
    const qb = this.companyRepository.createQueryBuilder('company');

    if (keyword) {
      qb.andWhere('(company.name LIKE :keyword OR company.short_name LIKE :keyword)', {
        keyword: `%${keyword}%`,
      });
    }

    if (city) {
      qb.andWhere('company.city = :city', { city });
    }

    if (authStatus !== undefined) {
      qb.andWhere('company.auth_status = :authStatus', { authStatus });
    }

    qb.orderBy('company.created_at', 'DESC');
    qb.skip((pageNum - 1) * pageSizeNum).take(pageSizeNum);

    const [list, total] = await qb.getManyAndCount();
    return { list, total };
  }

  async getPendingAuthList(page: number, pageSize: number): Promise<{ list: Company[]; total: number }> {
    return this.list({
      page,
      pageSize,
      authStatus: CompanyAuthStatus.AUTHENTICATING,
    });
  }

  async incrementJobCount(id: number): Promise<void> {
    await this.companyRepository.increment({ id }, 'job_count', 1);
  }

  async incrementViewCount(id: number): Promise<void> {
    await this.companyRepository.increment({ id }, 'view_count', 1);
  }
}
