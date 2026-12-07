import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { CheckInDto } from '../../checkins/dto/checkin.dto.js';
import type { Venue } from '../venue.entity.js';

export enum CrowdLevel {
  Quiet = 'quiet',
  Moderate = 'moderate',
  Busy = 'busy',
  Packed = 'packed',
}

/** Occupancy = people checked in now / seats. */
export function crowdLevel(occupancy: number): CrowdLevel {
  if (occupancy < 0.3) return CrowdLevel.Quiet;
  if (occupancy < 0.6) return CrowdLevel.Moderate;
  if (occupancy < 0.85) return CrowdLevel.Busy;
  return CrowdLevel.Packed;
}

/** Great-circle distance in meters (haversine formula). */
export function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6_371_000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

export class ListVenuesQuery {
  @ApiPropertyOptional({
    example: 41.0082,
    description: 'Your latitude: sorts by distance',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  lat?: number;

  @ApiPropertyOptional({ example: 28.9784 })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  lng?: number;

  @ApiPropertyOptional({ description: 'Name or district contains' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(50)
  q?: string;
}

export class VenueDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty() category: string;
  @ApiProperty() address: string;
  @ApiProperty() district: string;
  @ApiProperty() latitude: number;
  @ApiProperty() longitude: number;
  @ApiProperty() capacity: number;
  @ApiProperty({ description: 'People checked in right now' })
  activeCheckIns: number;
  @ApiProperty({ description: '0..1, activeCheckIns / capacity' })
  occupancy: number;
  @ApiProperty({ enum: CrowdLevel }) crowdLevel: CrowdLevel;
  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'From lat/lng, if given',
  })
  distanceMeters: number | null;
}

export class VenueDetailDto extends VenueDto {
  @ApiProperty({
    type: [CheckInDto],
    description: 'Your friends checked in here now',
  })
  friendsHere: CheckInDto[];
  @ApiProperty({ description: 'You are checked in here now' })
  checkedIn: boolean;
}

export function toVenueDto(
  v: Venue,
  activeCheckIns: number,
  from?: { lat: number; lng: number },
): VenueDto {
  const occupancy = Math.min(1, activeCheckIns / Math.max(1, v.capacity));
  return {
    id: v.id,
    name: v.name,
    category: v.category,
    address: v.address,
    district: v.district,
    latitude: v.latitude,
    longitude: v.longitude,
    capacity: v.capacity,
    activeCheckIns,
    occupancy: Math.round(occupancy * 100) / 100,
    crowdLevel: crowdLevel(occupancy),
    distanceMeters: from
      ? distanceMeters(from.lat, from.lng, v.latitude, v.longitude)
      : null,
  };
}
