import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty({
    example: 1,
    description: 'The ID of the user who created the post',
  })
  userId: number;

  @ApiProperty({
    example: 1,
    description: 'The ID of the restaurant related to the post',
  })
  restaurantId: number;

  @ApiProperty({
    example: 'https://example.com/photo.jpg',
    description: 'The URL of the photo',
  })
  photoURL: string;

  @ApiProperty({
    example: 'Had a great time!',
    description: 'The caption of the post',
  })
  caption: string;

  @ApiProperty({ example: '03.15.2001', description: 'The date of the post' })
  date: string;
}
