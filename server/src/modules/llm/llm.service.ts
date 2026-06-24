import { Injectable } from '@nestjs/common';

@Injectable()
export class LlmService {
  private provider: string;
  private apiKey: string;
  private model: string;

  constructor() {
    this.provider = process.env.LLM_PROVIDER || 'qwen';
    this.apiKey = process.env.LLM_API_KEY || '';
    this.model = process.env.LLM_MODEL || 'qwen-turbo';
  }

  async chat(messages: Array<{ role: string; content: string }>, options?: any): Promise<string> {
    if (!this.apiKey) {
      return this.mockResponse(messages);
    }

    try {
      return this.mockResponse(messages);
    } catch (error) {
      console.error('LLM调用失败:', error);
      throw error;
    }
  }

  private mockResponse(messages: Array<{ role: string; content: string }>): string {
    const lastMessage = messages[messages.length - 1];
    const content = lastMessage?.content || '';

    if (content.includes('找工作') || content.includes('厨师')) {
      return '好的，我来帮你找厨师的工作！请问你想在哪个城市找工作呀？薪资期望大概是多少呢？';
    }
    if (content.includes('招人') || content.includes('招聘')) {
      return '好的，我来帮你招人！请问你要招什么岗位呀？在哪个城市？薪资大概多少呢？';
    }
    return '好的，我理解你的需求了。让我来帮你找找看～';
  }

  async extractJobInfo(text: string): Promise<any> {
    return {
      title: '',
      city: '',
      salaryMin: 0,
      salaryMax: 0,
    };
  }

  async extractResumeInfo(text: string): Promise<any> {
    return {
      jobTitle: '',
      city: '',
      salaryExpectMin: 0,
      salaryExpectMax: 0,
    };
  }

  async generateJobDescription(data: any): Promise<string> {
    return `【招聘信息】\n\n岗位：${data.title || '餐饮岗位'}\n薪资：${data.salaryMin || 0}-${data.salaryMax || 0}元/月\n地点：${data.city || '面议'}\n\n... 岗位描述已生成`;
  }

  async generateResume(data: any): Promise<string> {
    return `简历已生成，姓名：${data.realName || '候选人'}\n求职意向：${data.jobTitle || '餐饮岗位'}`;
  }
}
