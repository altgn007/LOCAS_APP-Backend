import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { PublicUserDto, toPublicUser } from '../../users/dto/user.dto.js';
import type { Comment } from '../comment.entity.js';

export class CreateCommentDto {
  @ApiProperty({ example: 'Looks cozy!' })
  @IsString()
  @MinLength(1)
  @MaxLength(300)
  text: string;
}

export class UpdateCommentDto extends CreateCommentDto {}

export class CommentDto {
  @ApiProperty() id: number;
  @ApiProperty() postId: number;
  @ApiProperty() text: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: PublicUserDto }) author: PublicUserDto;
}

export const toCommentDto = (comment: Comment): CommentDto => ({
  id: comment.id,
  postId: comment.postId,
  text: comment.text,
  createdAt: comment.createdAt,
  author: toPublicUser(comment.author),
});
