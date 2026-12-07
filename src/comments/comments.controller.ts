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
import { CommentsService } from './comments.service.js';
import {
  CommentDto,
  CreateCommentDto,
  toCommentDto,
  UpdateCommentDto,
} from './dto/comment.dto.js';

@ApiTags('Comments')
@ApiBearerAuth()
@Controller()
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Get('posts/:postId/comments')
  @ApiOperation({ summary: 'Comments on a post, oldest first' })
  @ApiOkResponse({ type: [CommentDto] })
  @ApiNotFoundResponse({ description: 'Post not found' })
  async list(
    @Param('postId', ParseIntPipe) postId: number,
  ): Promise<CommentDto[]> {
    return (await this.comments.listForPost(postId)).map(toCommentDto);
  }

  @Post('posts/:postId/comments')
  @ApiOperation({ summary: 'Comment on a post' })
  @ApiCreatedResponse({ type: CommentDto })
  @ApiNotFoundResponse({ description: 'Post not found' })
  async create(
    @Param('postId', ParseIntPipe) postId: number,
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateCommentDto,
  ): Promise<CommentDto> {
    return toCommentDto(await this.comments.create(postId, user.id, dto));
  }

  @Patch('comments/:id')
  @ApiOperation({ summary: 'Edit your own comment' })
  @ApiOkResponse({ type: CommentDto })
  @ApiForbiddenResponse()
  async update(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateCommentDto,
  ): Promise<CommentDto> {
    return toCommentDto(await this.comments.update(id, user.id, dto));
  }

  @Delete('comments/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a comment (its author or the post owner)' })
  @ApiNoContentResponse()
  @ApiForbiddenResponse()
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ): Promise<void> {
    await this.comments.remove(id, user.id);
  }
}
