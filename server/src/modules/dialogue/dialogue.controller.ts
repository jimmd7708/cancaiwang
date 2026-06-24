import { Controller, Get, Post, Body, Param, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DialogueService } from './dialogue.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { User } from '../user/user.entity';
import { MessageType } from './dialogue.entity';

@Controller('dialogue')
export class DialogueController {
  constructor(private readonly dialogueService: DialogueService) {}

  @Public()
  @Get('welcome')
  async welcome(@Query('role') role: string = 'worker') {
    return this.dialogueService.getWelcomeMessage(role);
  }

  @Public()
  @Post('send')
  async sendMessage(
    @Body('conversationId') conversationId: string,
    @Body('content') content: string,
    @Body('deviceId') deviceId?: string,
    @Body('role') role: string = 'worker',
  ) {
    let convId = Number(conversationId);
    if (!convId) {
      const conv = await this.dialogueService.getOrCreateConversation(null, deviceId, role);
      convId = conv.id;
    }
    return this.dialogueService.sendMessage(convId, content, MessageType.TEXT);
  }

  @Public()
  @Post('voice')
  @UseInterceptors(FileInterceptor('audioFile'))
  async sendVoiceMessage(
    @Body('conversationId') conversationId: string,
    @UploadedFile() audioFile: any,
    @Body('deviceId') deviceId?: string,
    @Body('role') role: string = 'worker',
  ) {
    let convId = Number(conversationId);
    if (!convId) {
      const conv = await this.dialogueService.getOrCreateConversation(null, deviceId, role);
      convId = conv.id;
    }
    return this.dialogueService.sendVoiceMessage(convId, audioFile?.buffer || Buffer.from(''));
  }

  @Get('conversation/:id')
  async getConversation(
    @Param('id') id: number,
  ) {
    return { conversationId: id };
  }

  @Get('messages/:conversationId')
  async getMessages(
    @Param('conversationId') conversationId: number,
  ) {
    const messages = await (this.dialogueService as any).getMessageHistory(conversationId, 50);
    return { list: messages };
  }

  @Get('conversations')
  async getConversations(
    @CurrentUser() user: User,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
  ) {
    return this.dialogueService.getConversationList(user.id, page, pageSize);
  }
}
