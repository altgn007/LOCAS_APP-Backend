import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, IsNull, MoreThan, Repository } from 'typeorm';
import type { ListNotificationsQuery } from './dto/notification.dto.js';
import { Notification, NotificationType } from './notification.entity.js';

export interface NotifyInput {
  type: NotificationType;
  actorId: number;
  venueId?: number;
  postId?: number;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notifications: Repository<Notification>,
  ) {}

  /** Creates one notification per recipient, never for the actor themself. */
  async notify(recipientIds: number[], input: NotifyInput): Promise<void> {
    const recipients = [...new Set(recipientIds)].filter(
      (id) => id !== input.actorId,
    );
    if (recipients.length === 0) return;
    await this.notifications.insert(
      recipients.map((recipientId) => ({
        recipientId,
        type: input.type,
        actorId: input.actorId,
        venueId: input.venueId ?? null,
        postId: input.postId ?? null,
      })),
    );
  }

  list(userId: number, query: ListNotificationsQuery): Promise<Notification[]> {
    const where: FindOptionsWhere<Notification> = { recipientId: userId };
    if (query.afterId !== undefined) where.id = MoreThan(query.afterId);
    if (query.unreadOnly) where.readAt = IsNull();
    return this.notifications.find({
      where,
      relations: { actor: true, venue: true },
      order: { id: 'DESC' },
      take: query.limit,
    });
  }

  unreadCount(userId: number): Promise<number> {
    return this.notifications.countBy({
      recipientId: userId,
      readAt: IsNull(),
    });
  }

  /** Marks the given ids (or all, when none are given) as read. */
  async markRead(userId: number, ids?: number[]): Promise<void> {
    const where: FindOptionsWhere<Notification> = {
      recipientId: userId,
      readAt: IsNull(),
    };
    if (ids?.length) where.id = In(ids);
    await this.notifications.update(where, { readAt: new Date() });
  }

  /** Drops a pending friend-request notification once it is answered. */
  async removeFriendRequest(recipientId: number, actorId: number) {
    await this.notifications.delete({
      recipientId,
      actorId,
      type: NotificationType.FriendRequest,
    });
  }
}
