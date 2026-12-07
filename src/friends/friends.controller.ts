import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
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
import { PublicUserDto, toPublicUser } from '../users/dto/user.dto.js';
import {
  FriendRequestsDto,
  RelationshipDto,
  SendFriendRequestDto,
  SendFriendRequestResultDto,
  toFriendRequestDto,
} from './dto/friend.dto.js';
import { FriendsService } from './friends.service.js';

@ApiTags('Friends')
@ApiBearerAuth()
@Controller('friends')
export class FriendsController {
  constructor(private readonly friends: FriendsService) {}

  @Get()
  @ApiOperation({ summary: 'Your friends' })
  @ApiOkResponse({ type: [PublicUserDto] })
  async list(@CurrentUser() user: AuthUser): Promise<PublicUserDto[]> {
    return (await this.friends.listFriends(user.id)).map(toPublicUser);
  }

  @Get('requests')
  @ApiOperation({ summary: 'Pending requests you received and sent' })
  @ApiOkResponse({ type: FriendRequestsDto })
  async requests(@CurrentUser() user: AuthUser): Promise<FriendRequestsDto> {
    const { incoming, outgoing } = await this.friends.pendingRequests(user.id);
    return {
      incoming: incoming.map(toFriendRequestDto),
      outgoing: outgoing.map(toFriendRequestDto),
    };
  }

  @Get('status/:userId')
  @ApiOperation({ summary: 'Your relationship with another user' })
  @ApiOkResponse({ type: RelationshipDto })
  status(
    @CurrentUser() user: AuthUser,
    @Param('userId', ParseIntPipe) userId: number,
  ): Promise<RelationshipDto> {
    return this.friends.relationship(user.id, userId);
  }

  @Post('requests')
  @ApiOperation({
    summary: 'Send a friend request (accepts theirs if they asked first)',
  })
  @ApiCreatedResponse({ type: SendFriendRequestResultDto })
  @ApiConflictResponse({ description: 'Already friends or already requested' })
  @ApiNotFoundResponse({ description: 'User not found' })
  send(
    @CurrentUser() user: AuthUser,
    @Body() dto: SendFriendRequestDto,
  ): Promise<SendFriendRequestResultDto> {
    return this.friends.sendRequest(user.id, dto.userId);
  }

  @Post('requests/:id/accept')
  @HttpCode(204)
  @ApiOperation({ summary: 'Accept a friend request sent to you' })
  @ApiNoContentResponse()
  @ApiForbiddenResponse({ description: 'Not addressed to you' })
  async accept(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.friends.accept(id, user.id);
  }

  @Delete('requests/:id')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Decline a request you got, or cancel one you sent',
  })
  @ApiNoContentResponse()
  async decline(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.friends.declineOrCancel(id, user.id);
  }

  @Delete(':userId')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove a friend' })
  @ApiNoContentResponse()
  async unfriend(
    @CurrentUser() user: AuthUser,
    @Param('userId', ParseIntPipe) userId: number,
  ): Promise<void> {
    await this.friends.unfriend(user.id, userId);
  }
}
