import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../common/decorators/public.decorator.js';
import { AuthService } from './auth.service.js';
import {
  AuthResponseDto,
  AvailabilityDto,
  CheckEmailDto,
  CheckUsernameDto,
  LoginDto,
  RegisterDto,
} from './dto/auth.dto.js';

/** Stricter rate limit than the global one: these routes are brute-force targets. */
const AUTH_LIMIT = { default: { limit: 10, ttl: 60_000 } };

@ApiTags('Auth')
@Public()
@Throttle(AUTH_LIMIT)
@ApiTooManyRequestsResponse({ description: 'Rate limit exceeded' })
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Create an account and sign in' })
  @ApiCreatedResponse({ type: AuthResponseDto })
  @ApiConflictResponse({ description: 'Email or username already taken' })
  register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return this.auth.register(dto);
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Sign in with email or username' })
  @ApiOkResponse({ type: AuthResponseDto })
  @ApiUnauthorizedResponse({ description: 'Wrong credentials' })
  login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.auth.login(dto);
  }

  @Post('check-email')
  @HttpCode(200)
  @ApiOperation({ summary: 'Is this email free to register?' })
  @ApiOkResponse({ type: AvailabilityDto })
  checkEmail(@Body() dto: CheckEmailDto): Promise<AvailabilityDto> {
    return this.auth.isEmailAvailable(dto.email);
  }

  @Post('check-username')
  @HttpCode(200)
  @ApiOperation({ summary: 'Is this username free?' })
  @ApiOkResponse({ type: AvailabilityDto })
  checkUsername(@Body() dto: CheckUsernameDto): Promise<AvailabilityDto> {
    return this.auth.isUsernameAvailable(dto.username);
  }
}
