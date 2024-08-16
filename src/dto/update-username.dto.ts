import { IsNotEmpty, Matches } from 'class-validator';

export class UpdateUsernameDto {
  @IsNotEmpty()
  @Matches(/^\S*$/, { message: 'Username should not contain spaces' })
  newUsername: string;
}
