import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';
import { PublicUserDto, toPublicUser } from '../../users/dto/user.dto.js';
import type { Friendship } from '../friendship.entity.js';

export class SendFriendRequestDto {
  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  userId: number;
}

export class FriendRequestDto {
  @ApiProperty() id: number;
  @ApiProperty({ type: PublicUserDto }) from: PublicUserDto;
  @ApiProperty({ type: PublicUserDto }) to: PublicUserDto;
  @ApiProperty() createdAt: Date;
}

export class FriendRequestsDto {
  @ApiProperty({ type: [FriendRequestDto] }) incoming: FriendRequestDto[];
  @ApiProperty({ type: [FriendRequestDto] }) outgoing: FriendRequestDto[];
}

export enum RelationshipStatus {
  Self = 'self',
  None = 'none',
  Friends = 'friends',
  /** You sent a request that is waiting for them. */
  Outgoing = 'outgoing',
  /** They sent you a request that is waiting for you. */
  Incoming = 'incoming',
}

export class RelationshipDto {
  @ApiProperty({ enum: RelationshipStatus }) status: RelationshipStatus;
  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Pending request id, to accept/decline/cancel',
  })
  requestId: number | null;
}

export class SendFriendRequestResultDto extends RelationshipDto {}

export const toFriendRequestDto = (f: Friendship): FriendRequestDto => ({
  id: f.id,
  from: toPublicUser(f.requester),
  to: toPublicUser(f.addressee),
  createdAt: f.createdAt,
});
