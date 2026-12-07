import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PublicUserDto, toPublicUser } from '../../users/dto/user.dto.js';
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

  @ApiPropertyOptional({ example: 'https://example.com/photo.jpg' })
  @IsOptional()
  @IsUrl({ protocols: ['https', 'http'], require_protocol: true })
  @MaxLength(2048)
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
  @ApiProperty({ type: String, nullable: true }) photoUrl: string | null;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: PublicUserDto }) author: PublicUserDto;
  @ApiProperty({ type: VenueSummaryDto }) venue: VenueSummaryDto;
}

export const toPostDto = (post: Post): PostDto => ({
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
});
