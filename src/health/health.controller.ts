import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { DataSource } from 'typeorm';
import { Public } from '../common/decorators/public.decorator.js';

@ApiTags('Health')
@Public()
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(private readonly db: DataSource) {}

  /** Used by the Docker healthcheck: 200 only when the database answers. */
  @Get()
  @ApiOperation({ summary: 'Liveness check, including the database' })
  @ApiOkResponse({ schema: { example: { status: 'ok' } } })
  async check() {
    await this.db.query('SELECT 1');
    return { status: 'ok' };
  }
}
