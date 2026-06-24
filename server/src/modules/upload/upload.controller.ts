import { Controller, Post, UseInterceptors, UploadedFile, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image')
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(@UploadedFile() file: any) {
    return this.uploadService.uploadFile(file, 'image');
  }

  @Post('voice')
  @UseInterceptors(FileInterceptor('file'))
  async uploadVoice(@UploadedFile() file: any) {
    return this.uploadService.uploadFile(file, 'voice');
  }
}
