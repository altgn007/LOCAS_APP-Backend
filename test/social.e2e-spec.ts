import { createTestApp, registerUser, type TestApp } from './app.js';

type User = Awaited<ReturnType<typeof registerUser>>;

describe('Friends, check-ins and notifications (e2e)', () => {
  let t: TestApp;
  let ada: User;
  let bob: User;
  let cem: User;
  let venueId: number;
  let otherVenueId: number;

  beforeAll(async () => {
    t = await createTestApp();
    [ada, bob, cem] = [
      await registerUser(t, 'ada'),
      await registerUser(t, 'bob'),
      await registerUser(t, 'cem'),
    ];
    const venues = await t.http.get('/venues').set(ada.auth).expect(200);
    venueId = venues.body[0].id;
    otherVenueId = venues.body[1].id;
  });

  afterAll(() => t.close());

  describe('venues', () => {
    it('lists the seeded venues, nearest first when a location is given', async () => {
      const res = await t.http
        .get('/venues')
        .query({ lat: 41.0258, lng: 28.974 })
        .set(ada.auth)
        .expect(200);
      expect(res.body.length).toBeGreaterThan(10);
      const distances = res.body.map(
        (v: { distanceMeters: number }) => v.distanceMeters,
      );
      expect(distances).toEqual([...distances].sort((a, b) => a - b));
      expect(res.body[0]).toMatchObject({
        crowdLevel: 'quiet',
        activeCheckIns: 0,
      });
    });

    it('filters by name or district', async () => {
      const res = await t.http
        .get('/venues')
        .query({ q: 'moda' })
        .set(ada.auth)
        .expect(200);
      expect(res.body.length).toBeGreaterThan(0);
      for (const v of res.body as { name: string; district: string }[]) {
        expect(`${v.name} ${v.district}`.toLowerCase()).toContain('moda');
      }
    });

    it('returns 404 for an unknown venue and 400 for a bad id', async () => {
      await t.http.get('/venues/999999').set(ada.auth).expect(404);
      await t.http.get('/venues/abc').set(ada.auth).expect(400);
    });
  });

  describe('friend requests', () => {
    it('sends, lists and accepts a request', async () => {
      const sent = await t.http
        .post('/friends/requests')
        .send({ userId: bob.id })
        .set(ada.auth)
        .expect(201);
      expect(sent.body.status).toBe('outgoing');

      const status = await t.http
        .get(`/friends/status/${ada.id}`)
        .set(bob.auth)
        .expect(200);
      expect(status.body).toEqual({
        status: 'incoming',
        requestId: sent.body.requestId,
      });

      // Only the recipient may accept.
      await t.http
        .post(`/friends/requests/${sent.body.requestId}/accept`)
        .set(ada.auth)
        .expect(403);
      await t.http
        .post(`/friends/requests/${sent.body.requestId}/accept`)
        .set(bob.auth)
        .expect(204);

      const friends = await t.http.get('/friends').set(ada.auth).expect(200);
      expect(friends.body.map((u: { username: string }) => u.username)).toEqual(
        ['bob'],
      );
    });

    it('rejects duplicates, self-requests and unknown users', async () => {
      await t.http
        .post('/friends/requests')
        .send({ userId: bob.id })
        .set(ada.auth)
        .expect(409);
      await t.http
        .post('/friends/requests')
        .send({ userId: ada.id })
        .set(ada.auth)
        .expect(400);
      await t.http
        .post('/friends/requests')
        .send({ userId: 999999 })
        .set(ada.auth)
        .expect(404);
    });

    it('turns a mirrored request into a friendship', async () => {
      await t.http
        .post('/friends/requests')
        .send({ userId: ada.id })
        .set(cem.auth)
        .expect(201);
      const res = await t.http
        .post('/friends/requests')
        .send({ userId: cem.id })
        .set(ada.auth)
        .expect(201);
      expect(res.body.status).toBe('friends');
    });

    it('notifies about requests and acceptances', async () => {
      const res = await t.http.get('/notifications').set(ada.auth).expect(200);
      const types = res.body.map((n: { type: string }) => n.type);
      expect(types).toContain('friend_accepted');
      expect(res.body[0].text).toEqual(expect.any(String));
    });
  });

  describe('check-ins', () => {
    it('checks in, counts towards the crowd and shows friends there', async () => {
      const res = await t.http
        .post('/checkins')
        .send({ venueId, source: 'manual' })
        .set(bob.auth)
        .expect(201);
      expect(res.body).toMatchObject({ active: true, venue: { id: venueId } });

      const venue = await t.http
        .get(`/venues/${venueId}`)
        .set(ada.auth)
        .expect(200);
      expect(venue.body.activeCheckIns).toBe(1);
      expect(venue.body.checkedIn).toBe(false);
      expect(
        venue.body.friendsHere.map(
          (c: { user: { username: string } }) => c.user.username,
        ),
      ).toEqual(['bob']);

      const now = await t.http
        .get('/checkins/friends')
        .set(ada.auth)
        .expect(200);
      expect(now.body).toHaveLength(1);
    });

    it('notifies friends of a check-in', async () => {
      const count = await t.http
        .get('/notifications/unread-count')
        .set(ada.auth)
        .expect(200);
      expect(count.body.count).toBeGreaterThan(0);
      const res = await t.http.get('/notifications').set(ada.auth).expect(200);
      expect(res.body[0]).toMatchObject({
        type: 'friend_check_in',
        actor: { username: 'bob' },
        venue: { id: venueId },
      });

      await t.http
        .post('/notifications/read')
        .send({})
        .set(ada.auth)
        .expect(204);
      const after = await t.http
        .get('/notifications/unread-count')
        .set(ada.auth)
        .expect(200);
      expect(after.body.count).toBe(0);
    });

    it('extends a repeated check-in and moves on a check-in elsewhere', async () => {
      const first = await t.http
        .post('/checkins')
        .send({ venueId, source: 'geofence' })
        .set(bob.auth)
        .expect(201);
      const again = await t.http
        .post('/checkins')
        .send({ venueId, source: 'geofence' })
        .set(bob.auth)
        .expect(201);
      expect(again.body.id).toBe(first.body.id);

      await t.http
        .post('/checkins')
        .send({ venueId: otherVenueId })
        .set(bob.auth)
        .expect(201);
      const venue = await t.http
        .get(`/venues/${venueId}`)
        .set(ada.auth)
        .expect(200);
      expect(venue.body.activeCheckIns).toBe(0);
    });

    it('ignores a geofence exit from a venue the user already left', async () => {
      await t.http
        .delete('/checkins/current')
        .query({ venueId })
        .set(bob.auth)
        .expect(204);
      const current = await t.http
        .get('/checkins/current')
        .set(bob.auth)
        .expect(200);
      expect(current.body.checkIn.venue.id).toBe(otherVenueId);

      await t.http.delete('/checkins/current').set(bob.auth).expect(204);
      const none = await t.http
        .get('/checkins/current')
        .set(bob.auth)
        .expect(200);
      expect(none.body.checkIn).toBeNull();
    });

    it('rejects unknown venues and sources', async () => {
      await t.http
        .post('/checkins')
        .send({ venueId: 999999 })
        .set(bob.auth)
        .expect(404);
      await t.http
        .post('/checkins')
        .send({ venueId, source: 'teleport' })
        .set(bob.auth)
        .expect(400);
    });
  });

  describe('stats', () => {
    it('shows most visited places to the user and friends only', async () => {
      const res = await t.http
        .get(`/users/${bob.id}/stats`)
        .set(ada.auth)
        .expect(200);
      expect(res.body).toMatchObject({
        totalCheckIns: 2,
        distinctVenues: 2,
        friendCount: 1,
      });
      expect(res.body.topVenues).toHaveLength(2);

      // cem is not bob's friend.
      await t.http.get(`/users/${bob.id}/stats`).set(cem.auth).expect(403);
      await t.http.get(`/users/${bob.id}/checkins`).set(cem.auth).expect(403);
    });

    it('hides friend activity again after unfriending', async () => {
      await t.http.delete(`/friends/${bob.id}`).set(ada.auth).expect(204);
      await t.http.get(`/users/${bob.id}/stats`).set(ada.auth).expect(403);
      await t.http.delete(`/friends/${bob.id}`).set(ada.auth).expect(404);
    });
  });

  it('searches users by name without exposing emails', async () => {
    const res = await t.http
      .get('/users')
      .query({ q: 'bo' })
      .set(ada.auth)
      .expect(200);
    expect(res.body.map((u: { username: string }) => u.username)).toEqual([
      'bob',
    ]);
    expect(res.body[0]).not.toHaveProperty('email');
  });
});
