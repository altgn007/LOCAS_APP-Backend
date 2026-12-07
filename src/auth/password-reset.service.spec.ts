import { BadRequestException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import type { Repository } from 'typeorm';
import type { MailService } from '../mail/mail.service.js';
import type { UsersService } from '../users/users.service.js';
import type { PasswordReset } from './password-reset.entity.js';
import { PasswordResetService } from './password-reset.service.js';

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');
const ada = { id: 7, username: 'ada', email: 'ada@example.com' };

function setup() {
  const resets = {
    delete: vi.fn(),
    insert: vi.fn(),
    findOne: vi.fn(),
    increment: vi.fn(),
    update: vi.fn(),
  };
  const users = {
    findByEmail: vi.fn().mockResolvedValue(ada),
    updatePassword: vi.fn(),
  };
  const mail = { send: vi.fn() };
  const service = new PasswordResetService(
    resets as unknown as Repository<PasswordReset>,
    users as unknown as UsersService,
    mail as unknown as MailService,
  );
  return { service, resets, users, mail };
}

describe('PasswordResetService', () => {
  describe('request', () => {
    it('mails a 6-digit code and stores only its hash', async () => {
      const { service, resets, mail } = setup();
      await service.request('ada@example.com');

      const text = mail.send.mock.calls[0][2] as string;
      const code = /\b(\d{6})\b/.exec(text)![1];
      const stored = resets.insert.mock.calls[0][0] as {
        codeHash: string;
        expiresAt: Date;
      };
      expect(stored.codeHash).toBe(sha256(code));
      expect(JSON.stringify(stored)).not.toContain(code);
      // Valid for 15 minutes.
      const ttl = stored.expiresAt.getTime() - Date.now();
      expect(ttl).toBeGreaterThan(14 * 60_000);
      expect(ttl).toBeLessThanOrEqual(15 * 60_000);
      // Older unused codes are invalidated.
      expect(resets.delete).toHaveBeenCalled();
    });

    it('does nothing for an unknown email (and does not say so)', async () => {
      const { service, users, resets, mail } = setup();
      users.findByEmail.mockResolvedValue(null);
      await expect(
        service.request('ghost@example.com'),
      ).resolves.toBeUndefined();
      expect(resets.insert).not.toHaveBeenCalled();
      expect(mail.send).not.toHaveBeenCalled();
    });
  });

  describe('reset', () => {
    const pending = (attempts = 0) => ({
      id: 1,
      userId: 7,
      codeHash: sha256('123456'),
      attempts,
    });

    it('changes the password with the right code and marks it used', async () => {
      const { service, resets, users } = setup();
      resets.findOne.mockResolvedValue(pending());
      await service.reset('ada@example.com', '123456', 'Another-456');
      expect(resets.update).toHaveBeenCalledWith(
        { id: 1 },
        { usedAt: expect.any(Date) },
      );
      expect(users.updatePassword).toHaveBeenCalledWith(7, expect.any(String));
    });

    it('counts a wrong code as an attempt and rejects it', async () => {
      const { service, resets, users } = setup();
      resets.findOne.mockResolvedValue(pending());
      await expect(
        service.reset('ada@example.com', '000000', 'Another-456'),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(resets.increment).toHaveBeenCalledWith({ id: 1 }, 'attempts', 1);
      expect(users.updatePassword).not.toHaveBeenCalled();
    });

    it('refuses even the right code after 5 attempts', async () => {
      const { service, resets, users } = setup();
      resets.findOne.mockResolvedValue(pending(5));
      await expect(
        service.reset('ada@example.com', '123456', 'Another-456'),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(users.updatePassword).not.toHaveBeenCalled();
    });

    it('gives the same error when there is no pending code', async () => {
      const { service, resets } = setup();
      resets.findOne.mockResolvedValue(null);
      await expect(
        service.reset('ada@example.com', '123456', 'Another-456'),
      ).rejects.toThrow('The code is invalid or has expired.');
    });
  });
});
