import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import type { User } from '../users/user.entity.js';
import type { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

// Wrap bcrypt.compare in a spy (ES module exports cannot be spied on directly).
vi.mock('bcrypt', async (importOriginal) => {
  const actual = await importOriginal<typeof import('bcrypt')>();
  return { ...actual, compare: vi.fn(actual.compare) };
});

const SECRET = 'unit-test-secret-that-is-long-enough!!';

function setup() {
  const users = {
    emailTaken: vi.fn().mockResolvedValue(false),
    usernameTaken: vi.fn().mockResolvedValue(false),
    create: vi.fn(),
    findForLogin: vi.fn(),
    findAuthState: vi.fn(),
  };
  const jwt = new JwtService({
    secret: SECRET,
    signOptions: { algorithm: 'HS256' },
    verifyOptions: { algorithms: ['HS256'] },
  });
  const service = new AuthService(users as unknown as UsersService, jwt);
  return { service, users, jwt };
}

const user = (overrides: Partial<User> = {}): User =>
  ({
    id: 7,
    username: 'ada',
    email: 'ada@example.com',
    createdAt: new Date('2024-08-01'),
    ...overrides,
  }) as User;

describe('AuthService', () => {
  describe('register', () => {
    it('stores a bcrypt hash, never the password', async () => {
      const { service, users } = setup();
      users.create.mockImplementation((data: Partial<User>) =>
        Promise.resolve(user(data)),
      );
      const res = await service.register({
        email: 'ada@example.com',
        username: 'ada',
        password: 'Secret-123',
      });

      const saved = users.create.mock.calls[0][0] as { passwordHash: string };
      expect(saved.passwordHash).not.toContain('Secret-123');
      expect(await bcrypt.compare('Secret-123', saved.passwordHash)).toBe(true);
      expect(res.accessToken).toEqual(expect.any(String));
      expect(res.user).not.toHaveProperty('passwordHash');
    });

    it('rejects a taken email before hashing', async () => {
      const { service, users } = setup();
      users.emailTaken.mockResolvedValue(true);
      await expect(
        service.register({
          email: 'ada@example.com',
          username: 'ada',
          password: 'Secret-123',
        }),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(users.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('still runs bcrypt for unknown users, so timing reveals nothing', async () => {
      const { service, users } = setup();
      users.findForLogin.mockResolvedValue(null);
      const compare = vi.mocked(bcrypt.compare);
      compare.mockClear();
      await expect(
        service.login({ emailOrUsername: 'ghost', password: 'whatever' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(compare).toHaveBeenCalledOnce();
    });

    it('issues a token for the right password', async () => {
      const { service, users, jwt } = setup();
      users.findForLogin.mockResolvedValue(
        user({ passwordHash: await bcrypt.hash('Secret-123', 4) }),
      );
      const res = await service.login({
        emailOrUsername: 'ada',
        password: 'Secret-123',
      });
      const payload = await jwt.verifyAsync<{ sub: number }>(res.accessToken);
      expect(payload.sub).toBe(7);
    });
  });

  describe('verify', () => {
    it('accepts a valid token of an existing user', async () => {
      const { service, users, jwt } = setup();
      users.findAuthState.mockResolvedValue({ passwordChangedAt: null });
      const token = await jwt.signAsync({ sub: 7, username: 'ada' });
      await expect(service.verify(token)).resolves.toEqual({
        id: 7,
        username: 'ada',
      });
    });

    it('rejects tokens of deleted users', async () => {
      const { service, users, jwt } = setup();
      users.findAuthState.mockResolvedValue(null);
      const token = await jwt.signAsync({ sub: 7, username: 'ada' });
      await expect(service.verify(token)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('rejects tokens issued before the last password change', async () => {
      const { service, users, jwt } = setup();
      const iat = Math.floor(Date.now() / 1000) - 60;
      users.findAuthState.mockResolvedValue({ passwordChangedAt: new Date() });
      const token = await jwt.signAsync({ sub: 7, username: 'ada', iat });
      await expect(service.verify(token)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('rejects tokens signed with another secret or algorithm', async () => {
      const { service } = setup();
      const forged = await new JwtService({ secret: 'x'.repeat(40) }).signAsync(
        { sub: 7, username: 'ada' },
      );
      await expect(service.verify(forged)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      // alg "none": header {"alg":"none"}, no signature.
      const none =
        Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url') +
        '.' +
        Buffer.from('{"sub":7,"username":"ada"}').toString('base64url') +
        '.';
      await expect(service.verify(none)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });
  });
});
