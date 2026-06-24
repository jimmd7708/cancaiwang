import { Injectable } from '@nestjs/common';

@Injectable()
export class VoiceService {
  private provider: string;

  constructor() {
    this.provider = process.env.VOICE_PROVIDER || 'aliyun';
  }

  async recognize(audioBuffer: Buffer): Promise<string> {
    console.log('[ASR] 语音识别中...');
    return '我要找厨师的工作';
  }

  async synthesize(text: string): Promise<string> {
    console.log('[TTS] 语音合成中...', text);
    return '';
  }
}
