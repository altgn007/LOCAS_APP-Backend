import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateRestaurantDto } from './create-restaurant.dto.js';

export class UpdateRestaurantDto extends PartialType(CreateRestaurantDto) {
  @ApiProperty({
    example: 'Restaurant Name',
    description: 'The name of the restaurant',
  })
  name?: string;

  @ApiProperty({
    example: '123 Main St',
    description: 'The address of the restaurant',
  })
  address?: string;

  @ApiProperty({
    example: '555-555-5555',
    description: 'The phone number of the restaurant',
  })
  phoneNumber?: string;

  @ApiProperty({ example: 50, description: 'The capacity of the restaurant' })
  capacity?: number;
}
