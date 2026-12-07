import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  /** Stored lowercase, so uniqueness is case-insensitive. */
  @ApiProperty({ example: 'mali' })
  @Column({ type: 'text', unique: true })
  username: string;

  /** Stored lowercase (see the auth DTOs). Only the owner ever sees it. */
  @Column({ type: 'text', unique: true })
  email: string;

  /** bcrypt hash. `select: false` keeps it out of every query unless asked for explicitly. */
  @Column({ type: 'text', select: false })
  passwordHash: string;

  /** Tokens issued before this moment are rejected (set on password reset). */
  @Column({ type: 'timestamptz', nullable: true, select: false })
  passwordChangedAt: Date | null;

  @ApiProperty()
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
