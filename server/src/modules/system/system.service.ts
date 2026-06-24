import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole, UserStatus } from '../user/user.entity';
import { Job, JobStatus } from '../job/job.entity';
import { Resume } from '../resume/resume.entity';
import { Company, CompanyAuthStatus } from '../company/company.entity';

@Injectable()
export class SystemService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(Job) private jobRepository: Repository<Job>,
    @InjectRepository(Resume) private resumeRepository: Repository<Resume>,
    @InjectRepository(Company) private companyRepository: Repository<Company>,
  ) {}

  async getOverviewStats() {
    const [totalUsers, totalJobs, totalResumes, totalCompanies] = await Promise.all([
      this.userRepository.count(),
      this.jobRepository.count(),
      this.resumeRepository.count(),
      this.companyRepository.count(),
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayUsers, todayJobs, todayCompanies] = await Promise.all([
      this.userRepository.createQueryBuilder().where('created_at >= :today', { today }).getCount(),
      this.jobRepository.createQueryBuilder().where('created_at >= :today', { today }).getCount(),
      this.companyRepository.createQueryBuilder().where('created_at >= :today', { today }).getCount(),
    ]);

    const pendingJobs = await this.jobRepository.count({ where: { status: JobStatus.PENDING } });
    const pendingCompanies = await this.companyRepository.count({ where: { auth_status: CompanyAuthStatus.AUTHENTICATING } });

    return {
      total: {
        users: totalUsers,
        jobs: totalJobs,
        resumes: totalResumes,
        companies: totalCompanies,
      },
      today: {
        users: todayUsers,
        jobs: todayJobs,
        companies: todayCompanies,
      },
      pending: {
        jobs: pendingJobs,
        companies: pendingCompanies,
      },
    };
  }

  async getUserList(params: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    role?: UserRole;
    status?: UserStatus;
  }) {
    const { page = 1, pageSize = 20, keyword, role, status } = params;
    const pageNum = Number(page) || 1;
    const pageSizeNum = Number(pageSize) || 20;
    const qb = this.userRepository.createQueryBuilder('user');

    if (keyword) {
      qb.andWhere('(user.phone LIKE :keyword OR user.nickname LIKE :keyword OR user.real_name LIKE :keyword)', {
        keyword: `%${keyword}%`,
      });
    }

    if (role) {
      qb.andWhere('user.role = :role', { role });
    }

    if (status !== undefined) {
      qb.andWhere('user.status = :status', { status });
    }

    qb.orderBy('user.created_at', 'DESC');
    qb.skip((pageNum - 1) * pageSizeNum).take(pageSizeNum);

    const [list, total] = await qb.getManyAndCount();
    const sanitizedList = list.map(user => {
      const { password, ...rest } = user;
      return rest;
    });

    return { list: sanitizedList, total };
  }

  async updateUserStatus(id: number, status: UserStatus) {
    await this.userRepository.update(id, { status });
    return { success: true };
  }

  async getJobList(params: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    status?: JobStatus;
  }) {
    const { page = 1, pageSize = 20, keyword, status } = params;
    const pageNum = Number(page) || 1;
    const pageSizeNum = Number(pageSize) || 20;
    const qb = this.jobRepository.createQueryBuilder('job');

    if (keyword) {
      qb.andWhere('(job.title LIKE :keyword)', { keyword: `%${keyword}%` });
    }

    if (status !== undefined) {
      qb.andWhere('job.status = :status', { status });
    }

    qb.orderBy('job.created_at', 'DESC');
    qb.skip((pageNum - 1) * pageSizeNum).take(pageSizeNum);

    const [list, total] = await qb.getManyAndCount();
    return { list, total };
  }

  async auditJob(id: number, pass: boolean, reason?: string) {
    const updateData: any = {
      status: pass ? JobStatus.PUBLISHED : JobStatus.REJECTED,
    };
    if (pass) {
      updateData.published_at = new Date();
    }
    if (reason) {
      updateData.reject_reason = reason;
    }
    await this.jobRepository.update(id, updateData);
    return { success: true };
  }

  async offlineJob(id: number) {
    await this.jobRepository.update(id, { status: JobStatus.OFFLINE });
    return { success: true };
  }

  async updatePlatformStatus(id: number, platform: string, enabled: boolean) {
    const job = await this.jobRepository.findOne({ where: { id } });
    if (!job) {
      throw new Error('岗位不存在');
    }

    const platformStatus = job.platform_status || {};
    const publishPlatforms = job.publish_platforms || [];

    if (enabled) {
      platformStatus[platform] = 1;
      if (!publishPlatforms.includes(platform)) {
        publishPlatforms.push(platform);
      }
    } else {
      platformStatus[platform] = 0;
      const index = publishPlatforms.indexOf(platform);
      if (index > -1) {
        publishPlatforms.splice(index, 1);
      }
    }

    await this.jobRepository.update(id, {
      platform_status: platformStatus,
      publish_platforms: publishPlatforms,
    });

    return { success: true };
  }

  async getCompanyList(params: {
    page?: number;
    pageSize?: number;
    keyword?: string;
    authStatus?: CompanyAuthStatus;
  }) {
    const { page = 1, pageSize = 20, keyword, authStatus } = params;
    const pageNum = Number(page) || 1;
    const pageSizeNum = Number(pageSize) || 20;
    const qb = this.companyRepository.createQueryBuilder('company');

    if (keyword) {
      qb.andWhere('(company.name LIKE :keyword)', { keyword: `%${keyword}%` });
    }

    if (authStatus !== undefined) {
      qb.andWhere('company.auth_status = :authStatus', { authStatus });
    }

    qb.orderBy('company.created_at', 'DESC');
    qb.skip((pageNum - 1) * pageSizeNum).take(pageSizeNum);

    const [list, total] = await qb.getManyAndCount();
    return { list, total };
  }

  async auditCompany(id: number, pass: boolean, reason?: string) {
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
    return { success: true };
  }
}
