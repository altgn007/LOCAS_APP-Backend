import {
  BadRequestException,
  Controller,
  HttpCode,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { memoryStorage } from 'multer';
import type { EnvironmentVariables } from '../config/env.validation.js';

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** URL path of an uploaded photo; posts only accept paths of this shape. */
export const UPLOADED_PHOTO_PATTERN = /^\/uploads\/[0-9a-f-]{36}\.(jpg|png)$/;

class UploadResultDto {
  @ApiProperty({
    example: '/uploads/3f1c….jpg',
    description: 'Relative to the API base URL',
  })
  url: string;
}

/**
 * Detects the real type from the file's first bytes. The client-sent
 * Content-Type and file name are not trusted: anyone can lie about them.
 */
function detectImage(buffer: Buffer): 'jpg' | 'png' | null {
  if (
    buffer.length > 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'jpg';
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (buffer.length > 8 && png.every((b, i) => buffer[i] === b)) return 'png';
  return null;
}

@ApiTags('Uploads')
@ApiBearerAuth()
@Controller('uploads')
export class UploadsController {
  constructor(
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  @Post('photos')
  @HttpCode(201)
  @ApiOperation({
    summary: 'Upload a JPEG/PNG photo (max 5 MB) to attach to a post',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { photo: { type: 'string', format: 'binary' } },
      required: ['photo'],
    },
  })
  @ApiCreatedResponse({ type: UploadResultDto })
  @ApiBadRequestResponse({
    description: 'No file, too large, or not a real JPEG/PNG',
  })
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_PHOTO_BYTES, files: 1 },
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File | undefined,
  ): Promise<UploadResultDto> {
    if (!file)
      throw new BadRequestException('Send the image in a "photo" field.');
    const ext = detectImage(file.buffer);
    if (!ext)
      throw new BadRequestException('Only JPEG and PNG images are allowed.');

    // Random name: no user input reaches the file system path.
    const name = `${randomUUID()}.${ext}`;
    const dir = this.config.get('UPLOAD_DIR', { infer: true });
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, name), file.buffer);
    return { url: `/uploads/${name}` };
  }
}
