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

export enum CheckInSource {
  /** The user tapped "Check in". */
  Manual = 'manual',
  /** The phone entered the venue's geofence. */
  Geofence = 'geofence',
}

/**
 * "User X is at venue Y". Active while endedAt is null and expiresAt is in
 * the future, so a forgotten check-in disappears on its own.
 */
@Entity('check_ins')
@Index(['venueId', 'expiresAt'])
@Index(['userId', 'createdAt'])
export class CheckIn {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: Relation<User>;

  @Column()
  venueId: number;

  @ManyToOne(() => Venue, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'venueId' })
  venue: Relation<Venue>;

  @Column({ type: 'enum', enum: CheckInSource, default: CheckInSource.Manual })
  source: CheckInSource;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  endedAt: Date | null;
}
