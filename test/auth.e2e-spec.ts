import { createTestApp, registerUser, type TestApp } from './app.js';

describe('Auth (e2e)', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
  });

  afterAll(() => t.close());

  it('GET /health reports the database as up', async () => {
    const res = await t.http.get('/health').expect(200);
    expect(res.body).toMatchObject({ status: 'ok' });
  });

  describe('register', () => {
    it('creates an account and returns a token without the password hash', async () => {
      const res = await t.http
        .post('/auth/register')
        .send({
          email: 'Ada@Example.com',
          username: 'ada',
          password: 'Secret-123',
        })
        .expect(201);
      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        username: 'ada',
        email: 'ada@example.com', // stored lowercase
      });
      expect(JSON.stringify(res.body)).not.toMatch(/password/i);
    });

    it('rejects a taken email or username with 409', async () => {
      await t.http
        .post('/auth/register')
        .send({
          email: 'ADA@example.com',
          username: 'other',
          password: 'Secret-123',
        })
        .expect(409);
      await t.http
        .post('/auth/register')
        .send({
          email: 'new@example.com',
          username: 'ada',
          password: 'Secret-123',
        })
        .expect(409);
    });

    it.each([
      ['a weak password', { password: 'password' }],
      ['an invalid email', { email: 'not-an-email' }],
      ['an invalid username', { username: 'Bad Name!' }],
      ['an unknown field', { isAdmin: true }],
    ])('rejects %s with 400', async (_, override) => {
      await t.http
        .post('/auth/register')
        .send({
          email: 'valid@example.com',
          username: 'valid_name',
          password: 'Secret-123',
          ...override,
        })
        .expect(400);
    });
  });

  describe('login', () => {
    it('accepts the email or the username', async () => {
      for (const emailOrUsername of ['ada@example.com', 'ADA']) {
        const res = await t.http
          .post('/auth/login')
          .send({ emailOrUsername, password: 'Secret-123' })
          .expect(200);
        expect(res.body.user.username).toBe('ada');
      }
    });

    it('gives the same 401 for a wrong password and an unknown user', async () => {
      const wrong = await t.http
        .post('/auth/login')
        .send({ emailOrUsername: 'ada', password: 'Wrong-123' })
        .expect(401);
      const unknown = await t.http
        .post('/auth/login')
        .send({ emailOrUsername: 'nobody', password: 'Wrong-123' })
        .expect(401);
      expect(wrong.body.message).toBe(unknown.body.message);
    });
  });

  describe('tokens', () => {
    it('protects routes by default', async () => {
      await t.http.get('/users/me').expect(401);
      await t.http
        .get('/users/me')
        .set('Authorization', 'Bearer not-a-token')
        .expect(401);
    });

    it('rejects the token of a deleted account', async () => {
      const user = await registerUser(t);
      await t.http.get('/users/me').set(user.auth).expect(200);
      await t.http.delete('/users/me').set(user.auth).expect(204);
      await t.http.get('/users/me').set(user.auth).expect(401);
    });
  });

  it('reports email and username availability', async () => {
    const taken = await t.http
      .post('/auth/check-username')
      .send({ username: 'ada' })
      .expect(200);
    expect(taken.body).toEqual({ available: false });
    const free = await t.http
      .post('/auth/check-email')
      .send({ email: 'free@example.com' })
      .expect(200);
    expect(free.body).toEqual({ available: true });
  });

  describe('password reset', () => {
    const codeFrom = (text: string) => /\b(\d{6})\b/.exec(text)?.[1] ?? '';

    it('answers 202 for unknown emails without sending mail', async () => {
      const before = t.mails.length;
      await t.http
        .post('/auth/forgot-password')
        .send({ email: 'ghost@example.com' })
        .expect(202);
      expect(t.mails.length).toBe(before);
    });

    it('resets the password with the mailed code and signs out old tokens', async () => {
      const user = await registerUser(t);
      await t.http
        .post('/auth/forgot-password')
        .send({ email: user.email })
        .expect(202);
      const mail = t.mails.at(-1)!;
      expect(mail.to).toBe(user.email);
      const code = codeFrom(mail.text);

      // Tokens carry whole seconds: make sure the reset lands in a later second.
      await new Promise((r) => setTimeout(r, 1100));

      await t.http
        .post('/auth/reset-password')
        .send({
          email: user.email,
          code: code === '000000' ? '111111' : '000000',
          newPassword: 'Another-456',
        })
        .expect(400);
      await t.http
        .post('/auth/reset-password')
        .send({ email: user.email, code, newPassword: 'Another-456' })
        .expect(204);
      // A code works once.
      await t.http
        .post('/auth/reset-password')
        .send({ email: user.email, code, newPassword: 'Third-789!' })
        .expect(400);

      await t.http.get('/users/me').set(user.auth).expect(401);
      await t.http
        .post('/auth/login')
        .send({ emailOrUsername: user.username, password: 'Secret-123' })
        .expect(401);
      await t.http
        .post('/auth/login')
        .send({ emailOrUsername: user.username, password: 'Another-456' })
        .expect(200);
    });

    it('locks the code after 5 wrong attempts', async () => {
      const user = await registerUser(t);
      await t.http.post('/auth/forgot-password').send({ email: user.email });
      const code = codeFrom(t.mails.at(-1)!.text);
      const wrong = code === '000000' ? '111111' : '000000';
      for (let i = 0; i < 5; i++) {
        await t.http
          .post('/auth/reset-password')
          .send({ email: user.email, code: wrong, newPassword: 'Another-456' })
          .expect(400);
      }
      await t.http
        .post('/auth/reset-password')
        .send({ email: user.email, code, newPassword: 'Another-456' })
        .expect(400);
    });
  });
});
