import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { QueryFailedError } from 'typeorm';

const PG_UNIQUE_VIOLATION = '23505';
const PG_FOREIGN_KEY_VIOLATION = '23503';

/**
 * Turns database constraint errors into proper HTTP errors instead of a 500.
 * A unique violation can still happen after a "does it exist?" check when
 * two requests race, so the database constraint is the real guarantee.
 */
@Catch(QueryFailedError)
export class QueryFailedFilter
  extends BaseExceptionFilter
  implements ExceptionFilter
{
  private readonly logger = new Logger(QueryFailedFilter.name);

  catch(exception: QueryFailedError & { code?: string }, host: ArgumentsHost) {
    let mapped: HttpException | undefined;
    if (exception.code === PG_UNIQUE_VIOLATION) {
      mapped = new ConflictException('Resource already exists.');
    } else if (exception.code === PG_FOREIGN_KEY_VIOLATION) {
      mapped = new ConflictException('Referenced resource does not exist.');
    }
    if (!mapped) {
      this.logger.error(exception.message);
    }
    super.catch(mapped ?? exception, host);
  }
}
