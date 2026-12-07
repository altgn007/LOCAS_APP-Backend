import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({
    example: 'Great post!',
    description: 'The text of the comment',
  })
  commentText: string;

  @ApiProperty({
    example: 1,
    description: 'The ID of the user who made the comment',
  })
  userid: number;

  @ApiProperty({
    example: 1,
    description: 'The ID of the post on which the comment was made',
  })
  postid: number;
}
