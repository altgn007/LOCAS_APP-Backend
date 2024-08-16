import { Injectable, HttpException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Restaurants } from './restaurants.entity';
import { CreateRestaurantDto } from '../dto/create-restaurant.dto';
import { UpdateRestaurantDto } from '../dto/update-restaurant.dto';

@Injectable()
export class RestaurantService {
  constructor(
    @InjectRepository(Restaurants)
    private readonly restaurantRepository: Repository<Restaurants>,
  ) {}

  async createRestaurant(createRestaurantDto: CreateRestaurantDto): Promise<Restaurants> {
    try {
      const newRestaurant = this.restaurantRepository.create(createRestaurantDto);
      const savedRestaurant = await this.restaurantRepository.save(newRestaurant);

      if (!savedRestaurant) {
        throw new HttpException('Restaurant could not be created', 400);
      }
      return savedRestaurant;
    } catch (error) {
      throw error;
    }
  }

  async findAll(): Promise<Restaurants[]> {
    return await this.restaurantRepository.find();
  }

  async findOne(id: number): Promise<Restaurants> {
    return await this.restaurantRepository.findOne({ where: { restaurantid: id } });
  }

  async updateRestaurant(id: number, updateRestaurantDto: UpdateRestaurantDto): Promise<Restaurants> {
    await this.restaurantRepository.update(id, updateRestaurantDto);
    return this.findOne(id);
  }

  async deleteRestaurant(id: number): Promise<void> {
    await this.restaurantRepository.delete(id);
  }
}
