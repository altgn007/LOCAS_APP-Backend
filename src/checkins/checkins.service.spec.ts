import { NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { FriendsService } from '../friends/friends.service.js';
import { NotificationType } from '../notifications/notification.entity.js';
import type { NotificationsService } from '../notifications/notifications.service.js';
import type { Venue } from '../venues/venue.entity.js';
import { type CheckIn, CheckInSource } from './checkin.entity.js';
import { CHECK_IN_TTL_MS, CheckInsService } from './checkins.service.js';

function setup(active: Partial<CheckIn> | null = null) {
  const checkIns = {
    findOne: vi.fn().mockResolvedValue(active),
    findOneOrFail: vi.fn((opts: { where: { id: number } }) =>
      Promise.resolve({ id: opts.where.id }),
    ),
    create: vi.fn((data: Partial<CheckIn>) => data),
    save: vi.fn((data: Partial<CheckIn>) =>
      Promise.resolve({ id: data.id ?? 42, ...data }),
    ),
    countBy: vi.fn(),
  };
  const venues = { existsBy: vi.fn().mockResolvedValue(true) };
  const friends = { friendIds: vi.fn().mockResolvedValue([2, 3]) };
  const notifications = { notify: vi.fn() };
  const service = new CheckInsService(
    checkIns as unknown as Repository<CheckIn>,
    venues as unknown as Repository<Venue>,
    friends as unknown as FriendsService,
    notifications as unknown as NotificationsService,
  );
  return { service, checkIns, venues, notifications };
}

describe('CheckInsService', () => {
  describe('checkIn', () => {
    it('creates a check-in that expires after 3 hours and tells friends', async () => {
      const { service, checkIns, notifications } = setup();
      await service.checkIn(1, 10, CheckInSource.Manual);

      const created = checkIns.create.mock.calls[0][0] as CheckIn;
      expect(created).toMatchObject({ userId: 1, venueId: 10 });
      const ttl = created.expiresAt.getTime() - Date.now();
      expect(ttl).toBeGreaterThan(CHECK_IN_TTL_MS - 5_000);
      expect(ttl).toBeLessThanOrEqual(CHECK_IN_TTL_MS);
      expect(notifications.notify).toHaveBeenCalledWith([2, 3], {
        type: NotificationType.FriendCheckIn,
        actorId: 1,
        venueId: 10,
      });
    });

    it('only extends a repeated check-in at the same venue, without notifying again', async () => {
      const soon = new Date(Date.now() + 60_000);
      const { service, checkIns, notifications } = setup({
        id: 7,
        venueId: 10,
        expiresAt: soon,
      });
      await service.checkIn(1, 10, CheckInSource.Geofence);

      expect(checkIns.create).not.toHaveBeenCalled();
      const saved = checkIns.save.mock.calls[0][0] as CheckIn;
      expect(saved.id).toBe(7);
      expect(saved.expiresAt.getTime()).toBeGreaterThan(soon.getTime());
      expect(notifications.notify).not.toHaveBeenCalled();
    });

    it('ends the previous check-in when checking in elsewhere', async () => {
      const { service, checkIns } = setup({ id: 7, venueId: 10 });
      await service.checkIn(1, 11, CheckInSource.Manual);
      expect(checkIns.save.mock.calls[0][0]).toMatchObject({
        id: 7,
        endedAt: expect.any(Date),
      });
      expect(checkIns.create).toHaveBeenCalledWith(
        expect.objectContaining({ venueId: 11 }),
      );
    });

    it('rejects unknown venues', async () => {
      const { service, venues } = setup();
      venues.existsBy.mockResolvedValue(false);
      await expect(
        service.checkIn(1, 999, CheckInSource.Manual),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('checkOut', () => {
    it('ends the active check-in', async () => {
      const { service, checkIns } = setup({ id: 7, venueId: 10 });
      await service.checkOut(1);
      expect(checkIns.save.mock.calls[0][0]).toMatchObject({
        endedAt: expect.any(Date),
      });
    });

    it('ignores a geofence exit from a venue the user is no longer at', async () => {
      const { service, checkIns } = setup({ id: 7, venueId: 10 });
      await service.checkOut(1, 11);
      expect(checkIns.save).not.toHaveBeenCalled();
    });
  });
});
