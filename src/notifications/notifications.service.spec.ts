import type { Repository } from 'typeorm';
import { type Notification, NotificationType } from './notification.entity.js';
import { NotificationsService } from './notifications.service.js';

describe('NotificationsService.notify', () => {
  const setup = () => {
    const repo = { insert: vi.fn() };
    const service = new NotificationsService(
      repo as unknown as Repository<Notification>,
    );
    return { service, repo };
  };

  it('creates one row per recipient, skipping duplicates and the actor', async () => {
    const { service, repo } = setup();
    await service.notify([2, 3, 2, 1], {
      type: NotificationType.FriendCheckIn,
      actorId: 1,
      venueId: 10,
    });
    const rows = repo.insert.mock.calls[0][0] as { recipientId: number }[];
    expect(rows.map((r) => r.recipientId)).toEqual([2, 3]);
    expect(rows[0]).toMatchObject({ venueId: 10, postId: null });
  });

  it('does not touch the database when nobody is left to notify', async () => {
    const { service, repo } = setup();
    await service.notify([1], {
      type: NotificationType.Comment,
      actorId: 1,
    });
    expect(repo.insert).not.toHaveBeenCalled();
  });
});
