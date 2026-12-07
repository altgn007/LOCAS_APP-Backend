import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { VenueSummaryDto } from '../../posts/dto/post.dto.js';
import { PublicUserDto, toPublicUser } from '../../users/dto/user.dto.js';
import { type CheckIn, CheckInSource } from '../checkin.entity.js';

export class CreateCheckInDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  venueId: number;

  @ApiPropertyOptional({ enum: CheckInSource, default: CheckInSource.Manual })
  @IsOptional()
  @IsEnum(CheckInSource)
  source: CheckInSource = CheckInSource.Manual;
}

export class CheckOutQuery {
  @ApiPropertyOptional({
    description:
      'Only check out if the active check-in is at this venue (geofence exit)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  venueId?: number;
}

export class HistoryQuery {
  @ApiPropertyOptional({ default: 20, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;
}

export class CheckInDto {
  @ApiProperty() id: number;
  @ApiProperty({ type: PublicUserDto }) user: PublicUserDto;
  @ApiProperty({ type: VenueSummaryDto }) venue: VenueSummaryDto;
  @ApiProperty({ enum: CheckInSource }) source: CheckInSource;
  @ApiProperty() createdAt: Date;
  @ApiProperty() expiresAt: Date;
  @ApiProperty() active: boolean;
}

export class CurrentCheckInDto {
  @ApiProperty({ type: CheckInDto, nullable: true })
  checkIn: CheckInDto | null;
}

export class VenueVisitCountDto {
  @ApiProperty({ type: VenueSummaryDto }) venue: VenueSummaryDto;
  @ApiProperty() visits: number;
}

export class UserStatsDto {
  @ApiProperty() totalCheckIns: number;
  @ApiProperty() distinctVenues: number;
  @ApiProperty() friendCount: number;
  @ApiProperty({
    type: [VenueVisitCountDto],
    description: 'Most visited venues, top 5',
  })
  topVenues: VenueVisitCountDto[];
}

export const isActive = (c: CheckIn, now = new Date()) =>
  c.endedAt === null && c.expiresAt > now;

export const toCheckInDto = (c: CheckIn): CheckInDto => ({
  id: c.id,
  user: toPublicUser(c.user),
  venue: { id: c.venue.id, name: c.venue.name, district: c.venue.district },
  source: c.source,
  createdAt: c.createdAt,
  expiresAt: c.expiresAt,
  active: isActive(c),
});
