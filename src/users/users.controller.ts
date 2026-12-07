import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { PrivateUserDto } from '../auth/dto/auth.dto.js';
import {
  type AuthUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator.js';
import {
  PublicUserDto,
  SearchUsersQuery,
  toPrivateUser,
  toPublicUser,
} from './dto/user.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'The signed-in user' })
  @ApiOkResponse({ type: PrivateUserDto })
  async me(@CurrentUser() auth: AuthUser): Promise<PrivateUserDto> {
    return toPrivateUser(await this.users.findById(auth.id));
  }

  @Delete('me')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete the signed-in account' })
  @ApiNoContentResponse()
  async deleteMe(@CurrentUser() auth: AuthUser): Promise<void> {
    await this.users.remove(auth.id);
  }

  @Get()
  @ApiOperation({ summary: 'Search users by username prefix' })
  @ApiOkResponse({ type: [PublicUserDto] })
  async search(@Query() query: SearchUsersQuery): Promise<PublicUserDto[]> {
    if (!query.q) return [];
    return (await this.users.search(query.q)).map(toPublicUser);
  }

  @Get(':id')
  @ApiOperation({ summary: 'A user’s public profile' })
  @ApiOkResponse({ type: PublicUserDto })
  @ApiNotFoundResponse()
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<PublicUserDto> {
    return toPublicUser(await this.users.findById(id));
  }
}
