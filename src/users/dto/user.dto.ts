import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import type { User } from '../user.entity.js';

/** What other people may see about a user: never the email or password hash. */
export class PublicUserDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'mali' })
  username: string;

  @ApiProperty()
  createdAt: Date;
}

export class SearchUsersQuery {
  @ApiProperty({ example: 'ma', description: 'Username prefix' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(1)
  @MaxLength(30)
  @IsOptional()
  q?: string;
}

export const toPublicUser = (user: User): PublicUserDto => ({
  id: user.id,
  username: user.username,
  createdAt: user.createdAt,
});

export const toPrivateUser = (user: User) => ({
  ...toPublicUser(user),
  email: user.email,
});
