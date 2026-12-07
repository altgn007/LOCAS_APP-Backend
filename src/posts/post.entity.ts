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

/** A photo/caption a user shares about a venue. */
@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column()
  authorId: number;

  // Relation<> keeps decorator metadata from touching the class at load time,
  // which matters for circular imports under ESM.
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'authorId' })
  author: Relation<User>;

  @Index()
  @Column()
  venueId: number;

  @ManyToOne(() => Venue, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'venueId' })
  venue: Relation<Venue>;

  @Column({ type: 'varchar', length: 500 })
  caption: string;

  @Column({ type: 'text', nullable: true })
  photoUrl: string | null;

  @Index()
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
