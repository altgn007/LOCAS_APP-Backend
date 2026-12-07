import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { DataSource, In, IsNull, MoreThan } from 'typeorm';
import { CheckIn, CheckInSource } from '../checkins/checkin.entity.js';
import { CHECK_IN_TTL_MS } from '../checkins/checkins.service.js';
import { Comment } from '../comments/comment.entity.js';
import type { EnvironmentVariables } from '../config/env.validation.js';
import {
  Friendship,
  FriendshipStatus,
  pairKey,
} from '../friends/friendship.entity.js';
import { Post } from '../posts/post.entity.js';
import { User } from '../users/user.entity.js';
import { Venue } from '../venues/venue.entity.js';
import { SEED_VENUES } from './venues.data.js';

const DEMO_FRIENDS = ['zeynep', 'can', 'elif', 'mert', 'deniz'];
const GUEST_COUNT = 60;
const HOUR = 60 * 60 * 1000;

/**
 * Fills an empty database on startup: always the venues, and with
 * SEED_DEMO=true a demo world (users, friendships, check-ins, posts)
 * so the map and crowdedness look alive in a portfolio demo.
 */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly db: DataSource,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedVenues();
    const password = this.config.get('DEMO_PASSWORD', { infer: true });
    if (this.config.get('SEED_DEMO', { infer: true }) && password) {
      await this.seedDemo(password);
    }
  }

  private async seedVenues() {
    const venues = this.db.getRepository(Venue);
    if ((await venues.count()) > 0) return;
    await venues.insert(SEED_VENUES);
    this.logger.log(`Seeded ${SEED_VENUES.length} venues`);
  }

  private async seedDemo(password: string) {
    const users = this.db.getRepository(User);
    const venues = await this.db
      .getRepository(Venue)
      .find({ order: { id: 'ASC' } });

    if (!(await users.existsBy({ username: 'demo' }))) {
      const hash = await bcrypt.hash(password, 12);
      const names = [
        'demo',
        ...DEMO_FRIENDS,
        ...Array.from(
          { length: GUEST_COUNT },
          (_, i) => `guest${String(i + 1).padStart(2, '0')}`,
        ),
      ];
      await users.insert(
        names.map((username) => ({
          username,
          email: `${username}@locas.test`,
          passwordHash: hash,
        })),
      );
      await this.seedSocialGraph(venues);
      this.logger.log(
        `Seeded demo users (log in as "demo" with DEMO_PASSWORD)`,
      );
    }
    await this.refreshLiveCheckIns(venues);
  }

  private async seedSocialGraph(venues: Venue[]) {
    const byName = await this.idsByUsername(['demo', ...DEMO_FRIENDS]);
    const demo = byName.get('demo')!;
    const friendships = this.db.getRepository(Friendship);

    // demo is friends with four people; deniz has a pending request to demo.
    for (const name of DEMO_FRIENDS.slice(0, 4)) {
      const id = byName.get(name)!;
      await friendships.insert({
        requesterId: id,
        addresseeId: demo,
        pairKey: pairKey(id, demo),
        status: FriendshipStatus.Accepted,
      });
    }
    const deniz = byName.get('deniz')!;
    await friendships.insert({
      requesterId: deniz,
      addresseeId: demo,
      pairKey: pairKey(deniz, demo),
      status: FriendshipStatus.Pending,
    });

    // Past visits, so profiles have a "most visited" list.
    const checkIns = this.db.getRepository(CheckIn);
    const now = Date.now();
    const past: Partial<CheckIn>[] = [];
    for (const [i, id] of [
      demo,
      ...DEMO_FRIENDS.map((n) => byName.get(n)!),
    ].entries()) {
      for (let day = 1; day <= 12; day++) {
        const venue = venues[(i * 3 + (day % (3 + i))) % venues.length];
        const start = new Date(now - day * 24 * HOUR - i * HOUR);
        past.push({
          userId: id,
          venueId: venue.id,
          source: day % 2 ? CheckInSource.Manual : CheckInSource.Geofence,
          createdAt: start,
          expiresAt: new Date(start.getTime() + CHECK_IN_TTL_MS),
          endedAt: new Date(start.getTime() + 2 * HOUR),
        });
      }
    }
    await checkIns.insert(past);

    const posts = this.db.getRepository(Post);
    const captions = [
      'Best flat white on this side of the Bosphorus.',
      'Found a quiet corner to work, highly recommend.',
      'Sunset view + çay = perfect evening.',
      'Their cheesecake is worth the queue.',
      'Cozy, a bit loud after 6pm.',
    ];
    const created = await posts.save(
      DEMO_FRIENDS.slice(0, 4).map((name, i) =>
        posts.create({
          authorId: byName.get(name)!,
          venueId: venues[i * 4].id,
          caption: captions[i],
          photoUrl: null,
        }),
      ),
    );
    await this.db.getRepository(Comment).insert({
      postId: created[0].id,
      authorId: demo,
      text: 'Going there tomorrow!',
    });
  }

  /** Active check-ins expire after 3 h, so each start brings the crowd back. */
  private async refreshLiveCheckIns(venues: Venue[]) {
    const checkIns = this.db.getRepository(CheckIn);
    const names = [
      ...DEMO_FRIENDS.slice(0, 3),
      ...Array.from(
        { length: GUEST_COUNT },
        (_, i) => `guest${String(i + 1).padStart(2, '0')}`,
      ),
    ];
    const ids = await this.idsByUsername(names);
    const active = await checkIns.countBy({
      userId: In([...ids.values()]),
      endedAt: IsNull(),
      expiresAt: MoreThan(new Date()),
    });
    if (active > 0) return;

    // Guests fill a few venues (packed, busy, moderate); the rest stay quiet.
    // Index into SEED_VENUES and number of guests there.
    const crowd: [venueIndex: number, guests: number][] = [
      [7, 22], // Galata Kule Altı, 25 seats -> packed
      [0, 28], // Moda Kahve Atölyesi, 40 seats -> busy
      [8, 10], // Cihangir Pencere, 30 seats -> moderate
    ];
    const guestVenues = crowd.flatMap(([v, n]) => Array<number>(n).fill(v));
    const friendVenues = [0, 6, 13]; // zeynep, can, elif
    const now = Date.now();
    const rows = names.map((name, i) => {
      const venue = venues[i < 3 ? friendVenues[i] : guestVenues[i - 3]];
      const start = new Date(now - (i % 90) * 60 * 1000);
      return {
        userId: ids.get(name)!,
        venueId: venue.id,
        source: CheckInSource.Geofence,
        createdAt: start,
        expiresAt: new Date(start.getTime() + CHECK_IN_TTL_MS),
        endedAt: null,
      };
    });
    await checkIns.insert(rows);
    this.logger.log(`Refreshed ${rows.length} demo check-ins`);
  }

  private async idsByUsername(names: string[]): Promise<Map<string, number>> {
    const rows = await this.db.getRepository(User).find({
      where: { username: In(names) },
      select: { id: true, username: true },
    });
    return new Map(rows.map((u) => [u.username, u.id]));
  }
}
