import { validateEnv } from './env.validation.js';

const valid = {
  DB_HOST: 'localhost',
  DB_USER: 'locas',
  DB_PASSWORD: 'secret',
  DB_NAME: 'locas',
  JWT_SECRET: 'x'.repeat(32),
};

describe('validateEnv', () => {
  it('fills in defaults and converts numbers', () => {
    const env = validateEnv({ ...valid, PORT: '3100' });
    expect(env.PORT).toBe(3100);
    expect(env.DB_PORT).toBe(5432);
    expect(env.NODE_ENV).toBe('development');
    expect(env.SEED_DEMO).toBe(false);
  });

  it('reads SEED_DEMO from the string "true"', () => {
    expect(validateEnv({ ...valid, SEED_DEMO: 'true' }).SEED_DEMO).toBe(true);
    expect(validateEnv({ ...valid, SEED_DEMO: 'false' }).SEED_DEMO).toBe(false);
  });

  it.each([
    ['a missing database password', { DB_PASSWORD: undefined }],
    ['a short JWT secret', { JWT_SECRET: 'too-short' }],
    ['an unknown NODE_ENV', { NODE_ENV: 'staging' }],
    ['a port out of range', { PORT: '70000' }],
  ])('refuses to start with %s', (_, override) => {
    expect(() => validateEnv({ ...valid, ...override })).toThrow(
      /Invalid environment configuration/,
    );
  });
});
