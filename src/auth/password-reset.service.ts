import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { IsNull, MoreThan, Repository } from 'typeorm';
import { MailService } from '../mail/mail.service.js';
import { UsersService } from '../users/users.service.js';
import { BCRYPT_ROUNDS } from './auth.service.js';
import { PasswordReset } from './password-reset.entity.js';

const CODE_TTL_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const INVALID = 'The code is invalid or has expired.';

const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');

@Injectable()
export class PasswordResetService {
  constructor(
    @InjectRepository(PasswordReset)
    private readonly resets: Repository<PasswordReset>,
    private readonly users: UsersService,
    private readonly mail: MailService,
  ) {}

  /**
   * Mails a 6-digit code. Answers the same whether or not the email is
   * registered, so this endpoint cannot be used to discover accounts.
   */
  async request(email: string): Promise<void> {
    const user = await this.users.findByEmail(email);
    if (!user) return;

    // Only the newest code is valid.
    await this.resets.delete({ userId: user.id, usedAt: IsNull() });
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    await this.resets.insert({
      userId: user.id,
      codeHash: sha256(code),
      expiresAt: new Date(Date.now() + CODE_TTL_MS),
    });
    await this.mail.send(
      user.email,
      'Your #LOCAS password reset code',
      `Hi ${user.username},\n\nYour code is ${code}. It expires in 15 minutes.\n\n` +
        `If you did not ask to reset your password, you can ignore this email.`,
    );
  }

  async reset(email: string, code: string, newPassword: string): Promise<void> {
    const user = await this.users.findByEmail(email);
    const reset = user
      ? await this.resets.findOne({
          where: {
            userId: user.id,
            usedAt: IsNull(),
            expiresAt: MoreThan(new Date()),
          },
          order: { id: 'DESC' },
        })
      : null;
    if (!user || !reset || reset.attempts >= MAX_ATTEMPTS) {
      throw new BadRequestException(INVALID);
    }

    // Count the attempt first, so guessing is capped even under concurrency.
    await this.resets.increment({ id: reset.id }, 'attempts', 1);
    const matches = timingSafeEqual(
      Buffer.from(sha256(code)),
      Buffer.from(reset.codeHash),
    );
    if (!matches) throw new BadRequestException(INVALID);

    await this.resets.update({ id: reset.id }, { usedAt: new Date() });
    await this.users.updatePassword(
      user.id,
      await bcrypt.hash(newPassword, BCRYPT_ROUNDS),
    );
  }
}
