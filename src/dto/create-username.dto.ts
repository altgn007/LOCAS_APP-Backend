import { IsString, MinLength } from 'class-validator';

export class CreateUsernameDto {
  @IsString()
  @MinLength(3, { message: 'Username must be at least 3 characters long.' })
  username: string;
}
