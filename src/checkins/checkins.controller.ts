import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  type AuthUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator.js';
import { FriendsService } from '../friends/friends.service.js';
import { CheckInsService } from './checkins.service.js';
import {
  CheckInDto,
  CheckOutQuery,
  CreateCheckInDto,
  CurrentCheckInDto,
  HistoryQuery,
  toCheckInDto,
  UserStatsDto,
} from './dto/checkin.dto.js';

@ApiTags('Check-ins')
@ApiBearerAuth()
@Controller()
export class CheckInsController {
  constructor(
    private readonly checkIns: CheckInsService,
    private readonly friends: FriendsService,
  ) {}

  @Post('checkins')
  @ApiOperation({
    summary: 'Check in to a venue (manual or geofence). Notifies friends.',
  })
  @ApiCreatedResponse({ type: CheckInDto })
  @ApiNotFoundResponse({ description: 'Venue not found' })
  async checkIn(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateCheckInDto,
  ): Promise<CheckInDto> {
    return toCheckInDto(
      await this.checkIns.checkIn(user.id, dto.venueId, dto.source),
    );
  }

  @Delete('checkins/current')
  @HttpCode(204)
  @ApiOperation({ summary: 'Check out (leave the current venue)' })
  @ApiNoContentResponse()
  async checkOut(
    @CurrentUser() user: AuthUser,
    @Query() query: CheckOutQuery,
  ): Promise<void> {
    await this.checkIns.checkOut(user.id, query.venueId);
  }

  @Get('checkins/current')
  @ApiOperation({ summary: 'Where you are checked in now, if anywhere' })
  @ApiOkResponse({ type: CurrentCheckInDto })
  async current(@CurrentUser() user: AuthUser): Promise<CurrentCheckInDto> {
    const active = await this.checkIns.findActive(user.id);
    return { checkIn: active ? toCheckInDto(active) : null };
  }

  @Get('checkins/friends')
  @ApiOperation({ summary: 'Where your friends are right now' })
  @ApiOkResponse({ type: [CheckInDto] })
  async friendsNow(@CurrentUser() user: AuthUser): Promise<CheckInDto[]> {
    return (await this.checkIns.friendsActive(user.id)).map(toCheckInDto);
  }

  @Get('users/:id/checkins')
  @ApiOperation({ summary: 'Check-in history (yourself or a friend)' })
  @ApiOkResponse({ type: [CheckInDto] })
  @ApiForbiddenResponse({ description: 'Not your friend' })
  async history(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Query() query: HistoryQuery,
  ): Promise<CheckInDto[]> {
    await this.assertCanSee(user.id, id);
    return (await this.checkIns.history(id, query.limit)).map(toCheckInDto);
  }

  @Get('users/:id/stats')
  @ApiOperation({
    summary: 'Profile stats: most visited places (yourself or a friend)',
  })
  @ApiOkResponse({ type: UserStatsDto })
  @ApiForbiddenResponse({ description: 'Not your friend' })
  async stats(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<UserStatsDto> {
    await this.assertCanSee(user.id, id);
    return this.checkIns.stats(id);
  }

  /** Where someone goes is private: only they and their friends may see it. */
  private async assertCanSee(viewerId: number, ownerId: number) {
    if (viewerId === ownerId) return;
    if (!(await this.friends.areFriends(viewerId, ownerId))) {
      throw new ForbiddenException('Only friends can see this.');
    }
  }
}
