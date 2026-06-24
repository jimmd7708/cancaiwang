import { Module } from '@nestjs/common';
import { RecommendService } from './recommend.service';
import { JobModule } from '../job/job.module';
import { ResumeModule } from '../resume/resume.module';

@Module({
  imports: [JobModule, ResumeModule],
  providers: [RecommendService],
  exports: [RecommendService],
})
export class RecommendModule {}
