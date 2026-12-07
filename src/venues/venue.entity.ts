import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/** A cafe or other place people check in to. Seeded, not user-created. */
@Entity('venues')
export class Venue {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Kuzguncuk Kahve' })
  @Column({ type: 'text' })
  name: string;

  @ApiProperty({ example: 'cafe' })
  @Column({ type: 'text', default: 'cafe' })
  category: string;

  @ApiProperty({ example: 'Kuzguncuk Cd. 12' })
  @Column({ type: 'text' })
  address: string;

  @ApiProperty({ example: 'Üsküdar' })
  @Index()
  @Column({ type: 'text' })
  district: string;

  @ApiProperty({ example: 41.0353 })
  @Column({ type: 'double precision' })
  latitude: number;

  @ApiProperty({ example: 29.0311 })
  @Column({ type: 'double precision' })
  longitude: number;

  /** Seats; crowdedness is active check-ins relative to this. */
  @ApiProperty({ example: 40 })
  @Column({ type: 'int' })
  capacity: number;
}
