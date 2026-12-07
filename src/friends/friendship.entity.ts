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

export enum FriendshipStatus {
  Pending = 'pending',
  Accepted = 'accepted',
}

/** "smallerId:largerId": the same for A→B and B→A, so one row per pair. */
export const pairKey = (a: number, b: number) =>
  a < b ? `${a}:${b}` : `${b}:${a}`;

@Entity('friendships')
export class Friendship {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column()
  requesterId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'requesterId' })
  requester: Relation<User>;

  @Index()
  @Column()
  addresseeId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'addresseeId' })
  addressee: Relation<User>;

  /** Unique per pair regardless of direction: the database enforces it, not just the code. */
  @Column({ type: 'text', unique: true })
  pairKey: string;

  @Column({
    type: 'enum',
    enum: FriendshipStatus,
    default: FriendshipStatus.Pending,
  })
  status: FriendshipStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
