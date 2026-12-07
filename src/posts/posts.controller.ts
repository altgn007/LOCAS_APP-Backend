import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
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
import {
  CreatePostDto,
  ListPostsQuery,
  PostDto,
  toPostDto,
  UpdatePostDto,
} from './dto/post.dto.js';
import { PostsService } from './posts.service.js';

@ApiTags('Posts')
@ApiBearerAuth()
@Controller('posts')
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Post()
  @ApiOperation({ summary: 'Share a post about a venue' })
  @ApiCreatedResponse({ type: PostDto })
  @ApiNotFoundResponse({ description: 'Venue not found' })
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreatePostDto,
  ): Promise<PostDto> {
    return toPostDto(await this.posts.create(user.id, dto));
  }

  @Get()
  @ApiOperation({ summary: 'Newest posts first, optionally filtered' })
  @ApiOkResponse({ type: [PostDto] })
  async list(@Query() query: ListPostsQuery): Promise<PostDto[]> {
    return (await this.posts.list(query)).map(toPostDto);
  }

  @Get(':id')
  @ApiOkResponse({ type: PostDto })
  @ApiNotFoundResponse()
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<PostDto> {
    return toPostDto(await this.posts.findById(id));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit the caption of your own post' })
  @ApiOkResponse({ type: PostDto })
  @ApiForbiddenResponse({ description: 'Not your post' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdatePostDto,
  ): Promise<PostDto> {
    return toPostDto(await this.posts.update(id, user.id, dto));
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete your own post' })
  @ApiNoContentResponse()
  @ApiForbiddenResponse({ description: 'Not your post' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ): Promise<void> {
    await this.posts.remove(id, user.id);
  }
}
