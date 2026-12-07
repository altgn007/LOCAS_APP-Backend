import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import type { Repository } from 'typeorm';
import { NotificationType } from '../notifications/notification.entity.js';
import type { NotificationsService } from '../notifications/notifications.service.js';
import type { UsersService } from '../users/users.service.js';
import { RelationshipStatus } from './dto/friend.dto.js';
import { FriendsService } from './friends.service.js';
import {
  type Friendship,
  FriendshipStatus,
  pairKey,
} from './friendship.entity.js';

function setup() {
  const friendships = {
    findOneBy: vi.fn().mockResolvedValue(null),
    create: vi.fn((data: Partial<Friendship>) => data),
    save: vi.fn((data: Partial<Friendship>) =>
      Promise.resolve({ id: 99, ...data }),
    ),
  };
  const users = { findById: vi.fn().mockResolvedValue({ id: 2 }) };
  const notifications = {
    notify: vi.fn(),
    removeFriendRequest: vi.fn(),
  };
  const service = new FriendsService(
    friendships as unknown as Repository<Friendship>,
    users as unknown as UsersService,
    notifications as unknown as NotificationsService,
  );
  return { service, friendships, notifications };
}

const pending = (requesterId: number, addresseeId: number) => ({
  id: 5,
  requesterId,
  addresseeId,
  pairKey: pairKey(requesterId, addresseeId),
  status: FriendshipStatus.Pending,
});

describe('pairKey', () => {
  it('is the same in both directions', () => {
    expect(pairKey(3, 10)).toBe('3:10');
    expect(pairKey(10, 3)).toBe('3:10');
  });
});

describe('FriendsService', () => {
  describe('sendRequest', () => {
    it('creates a pending request and notifies the recipient', async () => {
      const { service, friendships, notifications } = setup();
      const res = await service.sendRequest(1, 2);
      expect(res).toEqual({
        status: RelationshipStatus.Outgoing,
        requestId: 99,
      });
      expect(friendships.save).toHaveBeenCalledWith(
        expect.objectContaining({ pairKey: '1:2', requesterId: 1 }),
      );
      expect(notifications.notify).toHaveBeenCalledWith([2], {
        type: NotificationType.FriendRequest,
        actorId: 1,
      });
    });

    it('accepts the other person’s request instead of mirroring it', async () => {
      const { service, friendships } = setup();
      friendships.findOneBy
        .mockResolvedValueOnce(pending(2, 1)) // existing request 2 -> 1
        .mockResolvedValueOnce(pending(2, 1)); // looked up again by accept()
      const res = await service.sendRequest(1, 2);
      expect(res.status).toBe(RelationshipStatus.Friends);
      expect(friendships.save).toHaveBeenCalledWith(
        expect.objectContaining({ status: FriendshipStatus.Accepted }),
      );
    });

    it('rejects adding yourself, duplicates and existing friends', async () => {
      const { service, friendships } = setup();
      await expect(service.sendRequest(1, 1)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      friendships.findOneBy.mockResolvedValueOnce(pending(1, 2));
      await expect(service.sendRequest(1, 2)).rejects.toBeInstanceOf(
        ConflictException,
      );
      friendships.findOneBy.mockResolvedValueOnce({
        ...pending(1, 2),
        status: FriendshipStatus.Accepted,
      });
      await expect(service.sendRequest(2, 1)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });
  });

  describe('accept', () => {
    it('lets only the recipient accept', async () => {
      const { service, friendships } = setup();
      friendships.findOneBy.mockResolvedValue(pending(1, 2));
      await expect(service.accept(5, 1)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
      expect(friendships.save).not.toHaveBeenCalled();
    });

    it('notifies the requester when accepted', async () => {
      const { service, friendships, notifications } = setup();
      friendships.findOneBy.mockResolvedValue(pending(1, 2));
      await service.accept(5, 2);
      expect(notifications.notify).toHaveBeenCalledWith([1], {
        type: NotificationType.FriendAccepted,
        actorId: 2,
      });
    });
  });

  describe('relationship', () => {
    it('describes the request from each side', async () => {
      const { service, friendships } = setup();
      friendships.findOneBy.mockResolvedValue(pending(1, 2));
      expect((await service.relationship(1, 2)).status).toBe(
        RelationshipStatus.Outgoing,
      );
      expect((await service.relationship(2, 1)).status).toBe(
        RelationshipStatus.Incoming,
      );
      expect((await service.relationship(1, 1)).status).toBe(
        RelationshipStatus.Self,
      );
    });
  });
});
