import { createTestApp, registerUser, type TestApp } from './app.js';

type User = Awaited<ReturnType<typeof registerUser>>;

/** Smallest valid PNG: a 1×1 transparent pixel. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

describe('Posts, comments and uploads (e2e)', () => {
  let t: TestApp;
  let ada: User;
  let bob: User;
  let stranger: User;
  let venueId: number;
  let postId: number;

  beforeAll(async () => {
    t = await createTestApp();
    [ada, bob, stranger] = [
      await registerUser(t, 'ada'),
      await registerUser(t, 'bob'),
      await registerUser(t, 'stranger'),
    ];
    // ada and bob are friends (a mirrored request is accepted at once).
    await t.http
      .post('/friends/requests')
      .send({ userId: bob.id })
      .set(ada.auth);
    await t.http
      .post('/friends/requests')
      .send({ userId: ada.id })
      .set(bob.auth);
    const venues = await t.http.get('/venues').set(ada.auth);
    venueId = venues.body[0].id;
  });

  afterAll(() => t.close());

  describe('uploads', () => {
    let photoUrl: string;

    it('stores an image under a random name and serves it', async () => {
      const res = await t.http
        .post('/uploads/photos')
        .set(ada.auth)
        .attach('photo', PNG, { filename: 'me.png', contentType: 'image/png' })
        .expect(201);
      photoUrl = res.body.url;
      expect(photoUrl).toMatch(/^\/uploads\/[0-9a-f-]{36}\.png$/);

      const file = await t.http.get(photoUrl).expect(200);
      expect(file.headers['content-type']).toBe('image/png');
    });

    it('rejects files that only claim to be images', async () => {
      await t.http
        .post('/uploads/photos')
        .set(ada.auth)
        .attach('photo', Buffer.from('<script>alert(1)</script>'), {
          filename: 'evil.jpg',
          contentType: 'image/jpeg',
        })
        .expect(400);
    });

    it('requires a signed-in user and a file', async () => {
      await t.http
        .post('/uploads/photos')
        .attach('photo', PNG, 'me.png')
        .expect(401);
      await t.http.post('/uploads/photos').set(ada.auth).expect(400);
    });

    it('does not serve files outside the upload folder', async () => {
      await t.http.get('/uploads/../package.json').expect(404);
      await t.http.get('/uploads/%2e%2e%2fpackage.json').expect(404);
    });

    it('creates a post with the uploaded photo', async () => {
      const res = await t.http
        .post('/posts')
        .set(ada.auth)
        .send({ venueId, caption: 'Flat white time', photoUrl })
        .expect(201);
      postId = res.body.id;
      expect(res.body).toMatchObject({
        caption: 'Flat white time',
        photoUrl,
        author: { username: 'ada' },
        venue: { id: venueId },
        commentCount: 0,
      });
    });

    it('only accepts photo URLs from this server', async () => {
      await t.http
        .post('/posts')
        .set(ada.auth)
        .send({
          venueId,
          caption: 'x',
          photoUrl: 'https://evil.example/tracker.png',
        })
        .expect(400);
    });
  });

  describe('feed', () => {
    it('shows posts from the user and friends only', async () => {
      await t.http
        .post('/posts')
        .set(stranger.auth)
        .send({ venueId, caption: 'Not your friend' })
        .expect(201);

      const bobFeed = await t.http.get('/posts/feed').set(bob.auth).expect(200);
      expect(bobFeed.body.map((p: { id: number }) => p.id)).toEqual([postId]);

      const venuePosts = await t.http
        .get('/posts')
        .query({ venueId })
        .set(bob.auth)
        .expect(200);
      expect(venuePosts.body).toHaveLength(2);
    });
  });

  describe('ownership', () => {
    it('lets only the author edit or delete a post', async () => {
      await t.http
        .patch(`/posts/${postId}`)
        .set(bob.auth)
        .send({ caption: 'hacked' })
        .expect(403);
      await t.http.delete(`/posts/${postId}`).set(bob.auth).expect(403);
      const res = await t.http
        .patch(`/posts/${postId}`)
        .set(ada.auth)
        .send({ caption: 'Cortado, actually' })
        .expect(200);
      expect(res.body.caption).toBe('Cortado, actually');
    });
  });

  describe('comments', () => {
    let commentId: number;

    it('adds a comment, counts it and notifies the author', async () => {
      const res = await t.http
        .post(`/posts/${postId}/comments`)
        .set(bob.auth)
        .send({ text: 'Looks great!' })
        .expect(201);
      commentId = res.body.id;

      const post = await t.http
        .get(`/posts/${postId}`)
        .set(ada.auth)
        .expect(200);
      expect(post.body.commentCount).toBe(1);

      const notes = await t.http
        .get('/notifications')
        .set(ada.auth)
        .expect(200);
      expect(notes.body[0]).toMatchObject({
        type: 'comment',
        actor: { username: 'bob' },
        postId,
      });
    });

    it('lets only the comment author edit it', async () => {
      await t.http
        .patch(`/comments/${commentId}`)
        .set(ada.auth)
        .send({ text: 'changed' })
        .expect(403);
      const res = await t.http
        .patch(`/comments/${commentId}`)
        .set(bob.auth)
        .send({ text: 'Looks amazing!' })
        .expect(200);
      expect(res.body.text).toBe('Looks amazing!');
    });

    it('lets the comment author or the post author delete it, nobody else', async () => {
      await t.http
        .delete(`/comments/${commentId}`)
        .set(stranger.auth)
        .expect(403);
      // ada wrote the post, so she can remove comments under it.
      await t.http.delete(`/comments/${commentId}`).set(ada.auth).expect(204);
      await t.http.delete(`/comments/${commentId}`).set(bob.auth).expect(404);
    });

    it('validates comment text and the post id', async () => {
      await t.http
        .post(`/posts/${postId}/comments`)
        .set(bob.auth)
        .send({ text: '' })
        .expect(400);
      await t.http
        .post('/posts/999999/comments')
        .set(bob.auth)
        .send({ text: 'hi' })
        .expect(404);
    });

    it('removes comments together with their post', async () => {
      await t.http
        .post(`/posts/${postId}/comments`)
        .set(bob.auth)
        .send({ text: 'Still here?' })
        .expect(201);
      await t.http.delete(`/posts/${postId}`).set(ada.auth).expect(204);
      await t.http.get(`/posts/${postId}`).set(ada.auth).expect(404);
      await t.http.get(`/posts/${postId}/comments`).set(ada.auth).expect(404);
    });
  });
});
