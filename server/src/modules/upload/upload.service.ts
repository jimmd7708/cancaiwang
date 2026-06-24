import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class UploadService {
  private uploadDir: string;

  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || './uploads';
    this.ensureDir(this.uploadDir);
  }

  private ensureDir(dir: string) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  async uploadFile(file: any, type: string = 'image'): Promise<{ url: string; filename: string }> {
    const ext = path.extname(file.originalname || '.png');
    const filename = `${uuidv4()}${ext}`;
    const dateDir = new Date().toISOString().split('T')[0];
    const fullDir = path.join(this.uploadDir, type, dateDir);
    this.ensureDir(fullDir);

    const filePath = path.join(fullDir, filename);
    fs.writeFileSync(filePath, file.buffer);

    const url = `/uploads/${type}/${dateDir}/${filename}`;
    return { url, filename };
  }
}
