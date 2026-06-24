import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DialogueService } from './dialogue.service';
import { DialogueController } from './dialogue.controller';
import { Conversation, Message } from './dialogue.entity';
import { LlmModule } from '../llm/llm.module';
import { VoiceModule } from '../voice/voice.module';
import { JobModule } from '../job/job.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Conversation, Message]),
    LlmModule,
    VoiceModule,
    JobModule,
    UserModule,
  ],
  providers: [DialogueService],
  controllers: [DialogueController],
  exports: [DialogueService],
})
export class DialogueModule {}
