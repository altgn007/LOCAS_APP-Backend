import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, Max, Min } from 'class-validator';
import { PublicUserDto, toPublicUser } from '../../users/dto/user.dto.js';
import { type Notification, NotificationType } from '../notification.entity.js';

export class ListNotificationsQuery {
  @ApiPropertyOptional({
    description: 'Only notifications newer than this id (polling)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  afterId?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  unreadOnly?: boolean;

  @ApiPropertyOptional({ default: 30, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 30;
}

export class NotificationVenueDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
}

export class NotificationDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: NotificationType }) type: NotificationType;
  @ApiProperty({ type: PublicUserDto }) actor: PublicUserDto;
  @ApiProperty({ type: NotificationVenueDto, nullable: true })
  venue: NotificationVenueDto | null;
  @ApiProperty({ type: Number, nullable: true }) postId: number | null;
  @ApiProperty() read: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ description: 'Ready-to-show text, e.g. for a banner' })
  text: string;
}

export class UnreadCountDto {
  @ApiProperty() count: number;
}

function describe(n: Notification): string {
  const who = n.actor.username;
  switch (n.type) {
    case NotificationType.FriendRequest:
      return `${who} sent you a friend request`;
    case NotificationType.FriendAccepted:
      return `${who} accepted your friend request`;
    case NotificationType.FriendCheckIn:
      return `${who} is at ${n.venue?.name ?? 'a cafe'}`;
    case NotificationType.Comment:
      return `${who} commented on your post`;
  }
}

export const toNotificationDto = (n: Notification): NotificationDto => ({
  id: n.id,
  type: n.type,
  actor: toPublicUser(n.actor),
  venue: n.venue ? { id: n.venue.id, name: n.venue.name } : null,
  postId: n.postId,
  read: n.readAt !== null,
  createdAt: n.createdAt,
  text: describe(n),
});
