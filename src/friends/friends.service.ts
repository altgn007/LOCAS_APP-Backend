import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationType } from '../notifications/notification.entity.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import type { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { type RelationshipDto, RelationshipStatus } from './dto/friend.dto.js';
import { Friendship, FriendshipStatus, pairKey } from './friendship.entity.js';

@Injectable()
export class FriendsService {
  constructor(
    @InjectRepository(Friendship)
    private readonly friendships: Repository<Friendship>,
    private readonly users: UsersService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Ids of everyone the user is friends with. */
  async friendIds(userId: number): Promise<number[]> {
    const rows = await this.friendships.find({
      where: [
        { requesterId: userId, status: FriendshipStatus.Accepted },
        { addresseeId: userId, status: FriendshipStatus.Accepted },
      ],
      select: { requesterId: true, addresseeId: true },
    });
    return rows.map((f) =>
      f.requesterId === userId ? f.addresseeId : f.requesterId,
    );
  }

  async listFriends(userId: number): Promise<User[]> {
    const rows = await this.friendships.find({
      where: [
        { requesterId: userId, status: FriendshipStatus.Accepted },
        { addresseeId: userId, status: FriendshipStatus.Accepted },
      ],
      relations: { requester: true, addressee: true },
    });
    return rows
      .map((f) => (f.requesterId === userId ? f.addressee : f.requester))
      .sort((a, b) => a.username.localeCompare(b.username));
  }

  async areFriends(a: number, b: number): Promise<boolean> {
    return this.friendships.existsBy({
      pairKey: pairKey(a, b),
      status: FriendshipStatus.Accepted,
    });
  }

  async relationship(me: number, other: number): Promise<RelationshipDto> {
    if (me === other)
      return { status: RelationshipStatus.Self, requestId: null };
    const f = await this.friendships.findOneBy({ pairKey: pairKey(me, other) });
    if (!f) return { status: RelationshipStatus.None, requestId: null };
    if (f.status === FriendshipStatus.Accepted) {
      return { status: RelationshipStatus.Friends, requestId: null };
    }
    return {
      status:
        f.requesterId === me
          ? RelationshipStatus.Outgoing
          : RelationshipStatus.Incoming,
      requestId: f.id,
    };
  }

  /**
   * Sends a request. If the other person already asked you, this accepts
   * theirs instead of creating a second, mirrored request.
   */
  async sendRequest(fromId: number, toId: number): Promise<RelationshipDto> {
    if (fromId === toId) {
      throw new BadRequestException('You cannot add yourself.');
    }
    await this.users.findById(toId); // 404 for unknown users
    const existing = await this.friendships.findOneBy({
      pairKey: pairKey(fromId, toId),
    });
    if (existing?.status === FriendshipStatus.Accepted) {
      throw new ConflictException('You are already friends.');
    }
    if (existing && existing.requesterId === fromId) {
      throw new ConflictException('Friend request already sent.');
    }
    if (existing) {
      await this.accept(existing.id, fromId);
      return { status: RelationshipStatus.Friends, requestId: null };
    }
    const request = await this.friendships.save(
      this.friendships.create({
        requesterId: fromId,
        addresseeId: toId,
        pairKey: pairKey(fromId, toId),
      }),
    );
    await this.notifications.notify([toId], {
      type: NotificationType.FriendRequest,
      actorId: fromId,
    });
    return { status: RelationshipStatus.Outgoing, requestId: request.id };
  }

  async pendingRequests(userId: number) {
    const rows = await this.friendships.find({
      where: [
        { requesterId: userId, status: FriendshipStatus.Pending },
        { addresseeId: userId, status: FriendshipStatus.Pending },
      ],
      relations: { requester: true, addressee: true },
      order: { id: 'DESC' },
    });
    return {
      incoming: rows.filter((f) => f.addresseeId === userId),
      outgoing: rows.filter((f) => f.requesterId === userId),
    };
  }

  /** Only the addressee can accept. */
  async accept(requestId: number, userId: number): Promise<void> {
    const request = await this.findPending(requestId);
    if (request.addresseeId !== userId) {
      throw new ForbiddenException('Only the recipient can accept a request.');
    }
    request.status = FriendshipStatus.Accepted;
    await this.friendships.save(request);
    await this.notifications.removeFriendRequest(userId, request.requesterId);
    await this.notifications.notify([request.requesterId], {
      type: NotificationType.FriendAccepted,
      actorId: userId,
    });
  }

  /** The addressee declines, or the requester cancels. */
  async declineOrCancel(requestId: number, userId: number): Promise<void> {
    const request = await this.findPending(requestId);
    if (request.addresseeId !== userId && request.requesterId !== userId) {
      throw new ForbiddenException('This request is not yours.');
    }
    await this.friendships.remove(request);
    await this.notifications.removeFriendRequest(
      request.addresseeId,
      request.requesterId,
    );
  }

  async unfriend(userId: number, friendId: number): Promise<void> {
    const result = await this.friendships.delete({
      pairKey: pairKey(userId, friendId),
      status: FriendshipStatus.Accepted,
    });
    if (!result.affected) throw new NotFoundException('Not friends.');
  }

  private async findPending(id: number): Promise<Friendship> {
    const request = await this.friendships.findOneBy({
      id,
      status: FriendshipStatus.Pending,
    });
    if (!request) throw new NotFoundException('Friend request not found.');
    return request;
  }
}
