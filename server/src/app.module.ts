import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { JobModule } from './modules/job/job.module';
import { ResumeModule } from './modules/resume/resume.module';
import { CompanyModule } from './modules/company/company.module';
import { DialogueModule } from './modules/dialogue/dialogue.module';
import { LlmModule } from './modules/llm/llm.module';
import { VoiceModule } from './modules/voice/voice.module';
import { RecommendModule } from './modules/recommend/recommend.module';
import { UploadModule } from './modules/upload/upload.module';
import { MemberModule } from './modules/member/member.module';
import { PaymentModule } from './modules/payment/payment.module';
import { OrderModule } from './modules/order/order.module';
import { SystemModule } from './modules/system/system.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DB_DATABASE || './data/cancaiwang.db',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
      logging: false,
    }),
    UserModule,
    AuthModule,
    JobModule,
    ResumeModule,
    CompanyModule,
    DialogueModule,
    LlmModule,
    VoiceModule,
    RecommendModule,
    UploadModule,
    MemberModule,
    PaymentModule,
    OrderModule,
    SystemModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
