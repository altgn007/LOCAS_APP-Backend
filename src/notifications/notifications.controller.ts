import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsInt, IsOptional } from 'class-validator';
import {
  type AuthUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator.js';
import {
  ListNotificationsQuery,
  NotificationDto,
  toNotificationDto,
  UnreadCountDto,
} from './dto/notification.dto.js';
import { NotificationsService } from './notifications.service.js';

class MarkReadDto {
  @ApiProperty({
    required: false,
    type: [Number],
    description: 'Ids to mark; omit to mark everything read',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(200)
  @IsInt({ each: true })
  ids?: number[];
}

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  @ApiOperation({
    summary: 'Your notifications, newest first. Poll with afterId.',
  })
  @ApiOkResponse({ type: [NotificationDto] })
  async list(
    @CurrentUser() user: AuthUser,
    @Query() query: ListNotificationsQuery,
  ): Promise<NotificationDto[]> {
    return (await this.notifications.list(user.id, query)).map(
      toNotificationDto,
    );
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Number of unread notifications (for a badge)' })
  @ApiOkResponse({ type: UnreadCountDto })
  async unreadCount(@CurrentUser() user: AuthUser): Promise<UnreadCountDto> {
    return { count: await this.notifications.unreadCount(user.id) };
  }

  @Post('read')
  @HttpCode(204)
  @ApiOperation({ summary: 'Mark notifications as read' })
  @ApiNoContentResponse()
  async markRead(
    @CurrentUser() user: AuthUser,
    @Body() dto: MarkReadDto,
  ): Promise<void> {
    await this.notifications.markRead(user.id, dto.ids);
  }
}
