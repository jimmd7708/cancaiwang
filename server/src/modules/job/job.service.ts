import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job, JobStatus, JobType } from './job.entity';

@Injectable()
export class JobService {
  constructor(
    @InjectRepository(Job)
    private jobRepository: Repository<Job>,
  ) {}

  async findById(id: number): Promise<Job> {
    const job = await this.jobRepository.findOne({ where: { id } });
    if (!job) {
      throw new NotFoundException('岗位不存在');
    }
    return job;
  }

  async create(userId: number, companyId: number, data: Partial<Job>): Promise<Job> {
    const job = this.jobRepository.create({
      ...data,
      user_id: userId,
      company_id: companyId,
      status: JobStatus.PENDING,
    });
    return this.jobRepository.save(job);
  }

  async update(id: number, userId: number, data: Partial<Job>): Promise<Job> {
    const job = await this.findById(id);
    if (job.user_id !== userId) {
      throw new ForbiddenException('无权修改该岗位');
    }
    Object.assign(job, data);
    return this.jobRepository.save(job);
  }

  async updateStatus(id: number, status: JobStatus, rejectReason?: string): Promise<void> {
    await this.findById(id);
    const updateData: any = { status };
    if (rejectReason) {
      updateData.reject_reason = rejectReason;
    }
    if (status === JobStatus.PUBLISHED) {
      updateData.published_at = new Date();
    }
    await this.jobRepository.update(id, updateData);
  }

  async list(params: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    categoryId?: number;
    city?: string;
    jobType?: JobType;
    salaryMin?: number;
    salaryMax?: number;
    status?: JobStatus;
    userId?: number;
    companyId?: number;
  }): Promise<{ list: Job[]; total: number }> {
    const { page = 1, pageSize = 20, keyword, categoryId, city, jobType, salaryMin, salaryMax, status, userId, companyId } = params;
    const pageNum = Number(page) || 1;
    const pageSizeNum = Number(pageSize) || 20;
    const qb = this.jobRepository.createQueryBuilder('job');

    if (keyword) {
      qb.andWhere('(job.title LIKE :keyword OR job.description LIKE :keyword)', {
        keyword: `%${keyword}%`,
      });
    }

    if (categoryId) {
      qb.andWhere('job.category_id = :categoryId', { categoryId });
    }

    if (city) {
      qb.andWhere('job.city = :city', { city });
    }

    if (jobType) {
      qb.andWhere('job.job_type = :jobType', { jobType });
    }

    if (salaryMin) {
      qb.andWhere('job.salary_max >= :salaryMin', { salaryMin });
    }

    if (salaryMax) {
      qb.andWhere('job.salary_min <= :salaryMax', { salaryMax });
    }

    if (status !== undefined) {
      qb.andWhere('job.status = :status', { status });
    }

    if (userId) {
      qb.andWhere('job.user_id = :userId', { userId });
    }

    if (companyId) {
      qb.andWhere('job.company_id = :companyId', { companyId });
    }

    qb.orderBy('job.created_at', 'DESC');
    qb.skip((pageNum - 1) * pageSizeNum).take(pageSizeNum);

    const [list, total] = await qb.getManyAndCount();
    return { list, total };
  }

  async delete(id: number, userId: number): Promise<void> {
    const job = await this.findById(id);
    if (job.user_id !== userId) {
      throw new ForbiddenException('无权删除该岗位');
    }
    await this.jobRepository.delete(id);
  }

  async incrementViewCount(id: number): Promise<void> {
    await this.jobRepository.increment({ id }, 'view_count', 1);
  }

  async incrementApplyCount(id: number): Promise<void> {
    await this.jobRepository.increment({ id }, 'apply_count', 1);
  }

  async getMyJobs(userId: number, page: number, pageSize: number): Promise<{ list: Job[]; total: number }> {
    return this.list({ userId, page, pageSize });
  }
}
