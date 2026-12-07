import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PublicUserDto, toPublicUser } from '../../users/dto/user.dto.js';
import { UPLOADED_PHOTO_PATTERN } from '../../uploads/uploads.controller.js';
import type { Post } from '../post.entity.js';

export class CreatePostDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  venueId: number;

  @ApiProperty({ example: 'Best flat white in Kadıköy' })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  caption: string;

  @ApiPropertyOptional({
    example: '/uploads/0b5c2f2e-8f0e-4a51-9d55-6f3b1c2a7e10.jpg',
    description: 'A url returned by POST /uploads/photos',
  })
  @IsOptional()
  @Matches(UPLOADED_PHOTO_PATTERN, {
    message: 'photoUrl must come from POST /uploads/photos',
  })
  photoUrl?: string;
}

/** Only the caption is editable; author, venue and date are not. */
export class UpdatePostDto {
  @ApiProperty({ example: 'Edited caption' })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  caption: string;
}

export class FeedQuery {
  @ApiPropertyOptional({
    description: 'Return posts older than this id (paging)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  beforeId?: number;

  @ApiPropertyOptional({ default: 20, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;
}

export class ListPostsQuery {
  @ApiPropertyOptional({ description: 'Only posts about this venue' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  venueId?: number;

  @ApiPropertyOptional({ description: 'Only posts by this user' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  authorId?: number;

  @ApiPropertyOptional({
    description: 'Return posts older than this id (paging)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  beforeId?: number;

  @ApiPropertyOptional({ default: 20, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;
}

export class VenueSummaryDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty() district: string;
}

export class PostDto {
  @ApiProperty() id: number;
  @ApiProperty() caption: string;
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Relative to the API base URL',
  })
  photoUrl: string | null;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: PublicUserDto }) author: PublicUserDto;
  @ApiProperty({ type: VenueSummaryDto }) venue: VenueSummaryDto;
  @ApiProperty() commentCount: number;
}

export const toPostDto = (post: Post, commentCount = 0): PostDto => ({
  id: post.id,
  caption: post.caption,
  photoUrl: post.photoUrl,
  createdAt: post.createdAt,
  author: toPublicUser(post.author),
  venue: {
    id: post.venue.id,
    name: post.venue.name,
    district: post.venue.district,
  },
  commentCount,
});
