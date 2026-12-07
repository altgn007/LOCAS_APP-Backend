import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../users/user.entity.js';
import { Venue } from '../venues/venue.entity.js';

export enum NotificationType {
  FriendRequest = 'friend_request',
  FriendAccepted = 'friend_accepted',
  FriendCheckIn = 'friend_check_in',
  Comment = 'comment',
}

/**
 * In-app notification. The iOS app polls for new ones and shows them as
 * local notifications, which needs no paid Apple push (APNs) setup.
 */
@Entity('notifications')
@Index(['recipientId', 'id'])
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  recipientId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recipientId' })
  recipient: Relation<User>;

  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  /** Who caused it: the friend who checked in, commented, etc. */
  @Column()
  actorId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'actorId' })
  actor: Relation<User>;

  @Column({ type: 'int', nullable: true })
  venueId: number | null;

  @ManyToOne(() => Venue, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'venueId' })
  venue: Relation<Venue> | null;

  @Column({ type: 'int', nullable: true })
  postId: number | null;

  @Column({ type: 'timestamptz', nullable: true })
  readAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
