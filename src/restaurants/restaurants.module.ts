import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Restaurants } from './restaurants.entity.js';
import { RestaurantService } from './restaurants.service.js';
import { RestaurantController } from './restaurants.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Restaurants])],
  providers: [RestaurantService],
  controllers: [RestaurantController],
})
export class RestaurantModule {}
