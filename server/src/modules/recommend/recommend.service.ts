import { Injectable } from '@nestjs/common';
import { JobService } from '../job/job.service';
import { ResumeService } from '../resume/resume.service';

@Injectable()
export class RecommendService {
  constructor(
    private jobService: JobService,
    private resumeService: ResumeService,
  ) {}

  async recommendJobs(params: {
    userId?: number;
    page?: number;
    pageSize?: number;
    keyword?: string;
    categoryId?: number;
    city?: string;
  }) {
    return this.jobService.list({
      page: params.page,
      pageSize: params.pageSize,
      keyword: params.keyword,
      categoryId: params.categoryId,
      city: params.city,
    });
  }

  async recommendResumes(params: {
    userId?: number;
    jobId?: number;
    page?: number;
    pageSize?: number;
  }) {
    return this.resumeService.list({
      page: params.page,
      pageSize: params.pageSize,
    });
  }

  async vectorSearchJobs(query: string, limit: number = 10) {
    return { list: [] };
  }
}
