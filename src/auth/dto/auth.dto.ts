import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PublicUserDto } from '../../users/dto/user.dto.js';

const normalize = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

/**
 * Same rule the iOS sign-up screen shows: 8+ characters with a letter, a digit
 * and a symbol. Any symbol counts, so every password the app accepts
 * (it checks for !@#$%*^&?) is accepted here too.
 */
export const PASSWORD_PATTERN = /^(?=.*\p{L})(?=.*\d)(?=.*[^\p{L}\d\s]).{8,}$/u;
export const PASSWORD_MESSAGE =
  'Password must be at least 8 characters and include a letter, a number and a symbol.';

/** 3-30 characters: letters, digits, dot and underscore. */
export const USERNAME_PATTERN = /^[a-z0-9._]{3,30}$/;
export const USERNAME_MESSAGE =
  'Username must be 3-30 characters: letters, numbers, "." or "_".';

export class RegisterDto {
  @ApiProperty({ example: 'mali@example.com' })
  @Transform(normalize)
  @IsEmail({}, { message: 'Please enter a valid email address.' })
  @MaxLength(254)
  email: string;

  @ApiProperty({ example: 'Passw0rd!' })
  @IsString()
  @MaxLength(72) // bcrypt ignores bytes after 72
  @Matches(PASSWORD_PATTERN, { message: PASSWORD_MESSAGE })
  password: string;

  @ApiProperty({ example: 'mali' })
  @Transform(normalize)
  @IsString()
  @Matches(USERNAME_PATTERN, { message: USERNAME_MESSAGE })
  username: string;
}

export class LoginDto {
  @ApiProperty({
    example: 'mali',
    description: 'Email address or username',
  })
  @Transform(normalize)
  @IsString()
  @MinLength(1)
  @MaxLength(254)
  emailOrUsername: string;

  @ApiProperty({ example: 'Passw0rd!' })
  @IsString()
  @MinLength(1)
  @MaxLength(72)
  password: string;
}

export class CheckEmailDto {
  @ApiProperty({ example: 'mali@example.com' })
  @Transform(normalize)
  @IsEmail({}, { message: 'Please enter a valid email address.' })
  email: string;
}

export class CheckUsernameDto {
  @ApiProperty({ example: 'mali' })
  @Transform(normalize)
  @IsString()
  @Matches(USERNAME_PATTERN, { message: USERNAME_MESSAGE })
  username: string;
}

export class ForgotPasswordDto extends CheckEmailDto {}

export class ResetPasswordDto {
  @ApiProperty({ example: 'mali@example.com' })
  @Transform(normalize)
  @IsEmail({}, { message: 'Please enter a valid email address.' })
  email: string;

  @ApiProperty({
    example: '123456',
    description: 'The 6-digit code from the email',
  })
  @Matches(/^\d{6}$/, { message: 'The code has 6 digits.' })
  code: string;

  @ApiProperty({ example: 'N3wPassw0rd!' })
  @IsString()
  @MaxLength(72)
  @Matches(PASSWORD_PATTERN, { message: PASSWORD_MESSAGE })
  newPassword: string;
}

export class MessageDto {
  @ApiProperty() message: string;
}

export class AvailabilityDto {
  @ApiProperty()
  available: boolean;
}

/** The signed-in user, including their own email. */
export class PrivateUserDto extends PublicUserDto {
  @ApiProperty({ example: 'mali@example.com' })
  email: string;
}

export class AuthResponseDto {
  @ApiProperty({
    description: 'JWT to send as `Authorization: Bearer <token>`',
  })
  accessToken: string;

  @ApiProperty({ type: PrivateUserDto })
  user: PrivateUserDto;
}
