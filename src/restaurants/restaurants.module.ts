import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Restaurants } from './restaurants.entity';
import { RestaurantService } from './restaurants.service';
import { RestaurantController } from './restaurants.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Restaurants])],
  providers: [RestaurantService],
  controllers: [RestaurantController],
})
export class RestaurantModule {}
