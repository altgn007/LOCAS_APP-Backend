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
  FeedQuery,
  ListPostsQuery,
  PostDto,
  UpdatePostDto,
} from './dto/post.dto.js';
import type { Post as PostEntity } from './post.entity.js';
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
    return this.one(await this.posts.create(user.id, dto));
  }

  @Get('feed')
  @ApiOperation({ summary: 'Posts by you and your friends, newest first' })
  @ApiOkResponse({ type: [PostDto] })
  async feed(
    @CurrentUser() user: AuthUser,
    @Query() query: FeedQuery,
  ): Promise<PostDto[]> {
    return this.posts.toDtos(await this.posts.feed(user.id, query));
  }

  @Get()
  @ApiOperation({ summary: 'Newest posts first, optionally filtered' })
  @ApiOkResponse({ type: [PostDto] })
  async list(@Query() query: ListPostsQuery): Promise<PostDto[]> {
    return this.posts.toDtos(await this.posts.list(query));
  }

  @Get(':id')
  @ApiOperation({ summary: 'One post with its comment count' })
  @ApiOkResponse({ type: PostDto })
  @ApiNotFoundResponse()
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<PostDto> {
    return this.one(await this.posts.findById(id));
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
    return this.one(await this.posts.update(id, user.id, dto));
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

  private async one(post: PostEntity): Promise<PostDto> {
    return (await this.posts.toDtos([post]))[0];
  }
}
