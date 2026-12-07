import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, MoreThan, Repository } from 'typeorm';
import { FriendsService } from '../friends/friends.service.js';
import { NotificationType } from '../notifications/notification.entity.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { Venue } from '../venues/venue.entity.js';
import { CheckIn, CheckInSource } from './checkin.entity.js';

/** A check-in counts as "here now" for three hours unless ended earlier. */
export const CHECK_IN_TTL_MS = 3 * 60 * 60 * 1000;

const activeWhere = () => ({
  endedAt: IsNull(),
  expiresAt: MoreThan(new Date()),
});

@Injectable()
export class CheckInsService {
  constructor(
    @InjectRepository(CheckIn) private readonly checkIns: Repository<CheckIn>,
    // Read venues directly (not via VenuesService): VenuesModule depends on
    // this module for crowd numbers, and a module cycle would need forwardRef.
    @InjectRepository(Venue) private readonly venues: Repository<Venue>,
    private readonly friends: FriendsService,
    private readonly notifications: NotificationsService,
  ) {}

  /**
   * Checks the user in. Checking in again at the same venue only extends the
   * current check-in (geofence events can repeat); a different venue ends the
   * previous one, since you can only be in one place.
   */
  async checkIn(
    userId: number,
    venueId: number,
    source: CheckInSource,
  ): Promise<CheckIn> {
    if (!(await this.venues.existsBy({ id: venueId }))) {
      throw new NotFoundException('Venue not found.');
    }
    const now = new Date();
    const expiresAt = new Date(now.getTime() + CHECK_IN_TTL_MS);
    const current = await this.findActive(userId);

    if (current?.venueId === venueId) {
      current.expiresAt = expiresAt;
      await this.checkIns.save(current);
      return this.findById(current.id);
    }
    if (current) {
      current.endedAt = now;
      await this.checkIns.save(current);
    }
    const created = await this.checkIns.save(
      this.checkIns.create({ userId, venueId, source, expiresAt }),
    );
    await this.notifications.notify(await this.friends.friendIds(userId), {
      type: NotificationType.FriendCheckIn,
      actorId: userId,
      venueId,
    });
    return this.findById(created.id);
  }

  /** Ends the active check-in; with venueId, only if it is at that venue. */
  async checkOut(userId: number, venueId?: number): Promise<void> {
    const current = await this.findActive(userId);
    if (!current || (venueId && current.venueId !== venueId)) return;
    current.endedAt = new Date();
    await this.checkIns.save(current);
  }

  findActive(userId: number): Promise<CheckIn | null> {
    return this.checkIns.findOne({
      where: { userId, ...activeWhere() },
      relations: { user: true, venue: true },
      order: { id: 'DESC' },
    });
  }

  /** Where your friends are right now. */
  async friendsActive(userId: number): Promise<CheckIn[]> {
    const ids = await this.friends.friendIds(userId);
    if (ids.length === 0) return [];
    return this.checkIns.find({
      where: { userId: In(ids), ...activeWhere() },
      relations: { user: true, venue: true },
      order: { createdAt: 'DESC' },
    });
  }

  /** Friends of `userId` checked in at one venue now. */
  async friendsAtVenue(userId: number, venueId: number): Promise<CheckIn[]> {
    return (await this.friendsActive(userId)).filter(
      (c) => c.venueId === venueId,
    );
  }

  /** Active check-in count per venue id. */
  async activeCounts(venueIds?: number[]): Promise<Map<number, number>> {
    const qb = this.checkIns
      .createQueryBuilder('c')
      .select('c.venueId', 'venueId')
      .addSelect('COUNT(*)::int', 'count')
      .where('c.endedAt IS NULL AND c.expiresAt > now()')
      .groupBy('c.venueId');
    if (venueIds?.length)
      qb.andWhere('c.venueId IN (:...venueIds)', { venueIds });
    const rows = await qb.getRawMany<{ venueId: number; count: number }>();
    return new Map(rows.map((r) => [r.venueId, r.count]));
  }

  history(userId: number, limit: number): Promise<CheckIn[]> {
    return this.checkIns.find({
      where: { userId },
      relations: { user: true, venue: true },
      order: { id: 'DESC' },
      take: limit,
    });
  }

  async stats(userId: number) {
    const totalCheckIns = await this.checkIns.countBy({ userId });
    const top = await this.checkIns
      .createQueryBuilder('c')
      .innerJoin('c.venue', 'v')
      .select(['v.id AS id', 'v.name AS name', 'v.district AS district'])
      .addSelect('COUNT(*)::int', 'visits')
      .where('c.userId = :userId', { userId })
      .groupBy('v.id')
      .orderBy('visits', 'DESC')
      .addOrderBy('v.name', 'ASC')
      .getRawMany<{
        id: number;
        name: string;
        district: string;
        visits: number;
      }>();
    return {
      totalCheckIns,
      distinctVenues: top.length,
      friendCount: (await this.friends.friendIds(userId)).length,
      topVenues: top
        .slice(0, 5)
        .map(({ visits, ...venue }) => ({ venue, visits })),
    };
  }

  private async findById(id: number): Promise<CheckIn> {
    return this.checkIns.findOneOrFail({
      where: { id },
      relations: { user: true, venue: true },
    });
  }
}
