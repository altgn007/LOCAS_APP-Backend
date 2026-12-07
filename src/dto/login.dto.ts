import { ApiProperty } from '@nestjs/swagger';

export class LoginDTO {
  @ApiProperty({ type: 'string', description: "User's email or username" })
  emailOrUsername: string;
  @ApiProperty({ type: 'string' })
  password: string;
}
