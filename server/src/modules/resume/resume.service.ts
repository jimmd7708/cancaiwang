import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Resume, ResumeStatus } from './resume.entity';

@Injectable()
export class ResumeService {
  constructor(
    @InjectRepository(Resume)
    private resumeRepository: Repository<Resume>,
  ) {}

  async findById(id: number): Promise<Resume> {
    const resume = await this.resumeRepository.findOne({ where: { id } });
    if (!resume) {
      throw new NotFoundException('简历不存在');
    }
    return resume;
  }

  async findByUserId(userId: number): Promise<Resume> {
    return this.resumeRepository.findOne({ where: { user_id: userId } });
  }

  async create(userId: number, data: Partial<Resume>): Promise<Resume> {
    const resume = this.resumeRepository.create({
      ...data,
      user_id: userId,
      status: ResumeStatus.PUBLIC,
    });
    return this.resumeRepository.save(resume);
  }

  async updateByUserId(userId: number, data: Partial<Resume>): Promise<Resume> {
    let resume = await this.findByUserId(userId);
    if (!resume) {
      resume = this.resumeRepository.create({ user_id: userId });
    }
    Object.assign(resume, data);
    return this.resumeRepository.save(resume);
  }

  async updateStatus(id: number, status: ResumeStatus): Promise<void> {
    await this.findById(id);
    await this.resumeRepository.update(id, { status });
  }

  async list(params: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    categoryId?: number;
    city?: string;
    salaryMin?: number;
    salaryMax?: number;
    experience?: number;
    status?: ResumeStatus;
  }): Promise<{ list: Resume[]; total: number }> {
    const { page = 1, pageSize = 20, keyword, categoryId, city, salaryMin, salaryMax, experience, status } = params;
    const pageNum = Number(page) || 1;
    const pageSizeNum = Number(pageSize) || 20;
    const qb = this.resumeRepository.createQueryBuilder('resume');

    if (keyword) {
      qb.andWhere('(resume.real_name LIKE :keyword OR resume.job_title LIKE :keyword OR resume.skills LIKE :keyword)', {
        keyword: `%${keyword}%`,
      });
    }

    if (categoryId) {
      qb.andWhere('resume.category_id = :categoryId', { categoryId });
    }

    if (city) {
      qb.andWhere('resume.city = :city', { city });
    }

    if (salaryMin) {
      qb.andWhere('resume.salary_expect_max >= :salaryMin', { salaryMin });
    }

    if (salaryMax) {
      qb.andWhere('resume.salary_expect_min <= :salaryMax', { salaryMax });
    }

    if (experience) {
      qb.andWhere('resume.experience_years >= :experience', { experience });
    }

    if (status !== undefined) {
      qb.andWhere('resume.status = :status', { status });
    } else {
      qb.andWhere('resume.status = :status', { status: ResumeStatus.PUBLIC });
    }

    qb.orderBy('resume.updated_at', 'DESC');
    qb.skip((pageNum - 1) * pageSizeNum).take(pageSizeNum);

    const [list, total] = await qb.getManyAndCount();
    return { list, total };
  }

  async incrementViewCount(id: number): Promise<void> {
    await this.resumeRepository.increment({ id }, 'view_count', 1);
  }

  async incrementApplyCount(id: number): Promise<void> {
    await this.resumeRepository.increment({ id }, 'apply_count', 1);
  }
}
