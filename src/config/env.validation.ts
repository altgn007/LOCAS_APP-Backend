import { plainToInstance, Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

/**
 * Every setting the API reads from the environment.
 * The app refuses to start when one is missing or malformed,
 * so a bad deploy fails fast instead of at the first request.
 */
export class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  DB_HOST: string;

  @IsInt()
  DB_PORT: number = 5432;

  @IsString()
  @IsNotEmpty()
  DB_USER: string;

  @IsString()
  @IsNotEmpty()
  DB_PASSWORD: string;

  @IsString()
  @IsNotEmpty()
  DB_NAME: string;

  /** HMAC secret for signing access tokens; at least 32 characters. */
  @IsString()
  @MinLength(32)
  JWT_SECRET: string;

  @IsString()
  JWT_EXPIRES_IN: string = '7d';

  /** Seed demo users, friendships and live check-ins on startup. */
  // Read the raw value: implicit conversion would already have turned the
  // string "false" into true (any non-empty string is truthy).
  @Transform(({ obj }: { obj: Record<string, unknown> }) =>
    [true, 'true', '1'].includes(obj.SEED_DEMO as string | boolean),
  )
  @IsBoolean()
  SEED_DEMO: boolean = false;

  /** Password of every seeded demo account (required for SEED_DEMO). */
  @IsOptional()
  @IsString()
  @MinLength(8)
  DEMO_PASSWORD?: string;

  /** Where uploaded photos are stored on disk. */
  @IsString()
  UPLOAD_DIR: string = './uploads';

  /** SMTP server for password-reset mail. Unset = codes are only logged. */
  @IsOptional()
  @IsString()
  SMTP_HOST?: string;

  @IsInt()
  SMTP_PORT: number = 1025;

  @IsString()
  MAIL_FROM: string = 'LOCAS <no-reply@locas.test>';
}

export function validateEnv(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    const details = errors
      .map((e) => Object.values(e.constraints ?? {}).join(', '))
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return validated;
}
