import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { toPrivateUser } from '../users/dto/user.dto.js';
import type { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import type { AuthResponseDto, LoginDto, RegisterDto } from './dto/auth.dto.js';

/** Work factor 12 ≈ 250 ms per hash: slow for attackers, fine for a login. */
export const BCRYPT_ROUNDS = 12;

/**
 * Compared against when the user does not exist, so an unknown username
 * takes as long as a wrong password and response timing reveals nothing.
 */
const DUMMY_HASH = bcrypt.hashSync('timing-equalizer', BCRYPT_ROUNDS);

export interface JwtPayload {
  sub: number;
  username: string;
  /** Issued-at, seconds since epoch (added by jsonwebtoken). */
  iat?: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    if (await this.users.emailTaken(dto.email)) {
      throw new ConflictException('This email is already registered.');
    }
    if (await this.users.usernameTaken(dto.username)) {
      throw new ConflictException('This username is already taken.');
    }
    const user = await this.users.create({
      email: dto.email,
      username: dto.username,
      passwordHash: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
    });
    return this.issueToken(user);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.users.findForLogin(dto.emailOrUsername);
    const valid = await bcrypt.compare(
      dto.password,
      user?.passwordHash ?? DUMMY_HASH,
    );
    // One message for both cases: do not reveal which accounts exist.
    if (!user || !valid) {
      throw new UnauthorizedException('Invalid username/email or password.');
    }
    return this.issueToken(user);
  }

  async isEmailAvailable(email: string) {
    return { available: !(await this.users.emailTaken(email)) };
  }

  async isUsernameAvailable(username: string) {
    return { available: !(await this.users.usernameTaken(username)) };
  }

  /**
   * Verifies a token, that its user still exists (deleted accounts lose
   * access) and that it was issued after the last password change (a reset
   * signs out every other device).
   */
  async verify(token: string): Promise<AuthUser> {
    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token.');
    }
    const state = await this.users.findAuthState(payload.sub);
    const changedAt = state?.passwordChangedAt
      ? Math.floor(state.passwordChangedAt.getTime() / 1000)
      : 0;
    if (!state || (payload.iat ?? 0) < changedAt) {
      throw new UnauthorizedException('Invalid or expired token.');
    }
    return { id: payload.sub, username: payload.username };
  }

  private async issueToken(user: User): Promise<AuthResponseDto> {
    const payload: JwtPayload = { sub: user.id, username: user.username };
    return {
      accessToken: await this.jwt.signAsync(payload),
      user: toPrivateUser(user),
    };
  }
}
