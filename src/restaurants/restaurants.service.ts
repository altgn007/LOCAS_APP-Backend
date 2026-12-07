import { NotFoundException, Injectable, HttpException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Restaurants } from './restaurants.entity.js';
import { CreateRestaurantDto } from '../dto/create-restaurant.dto.js';
import { UpdateRestaurantDto } from '../dto/update-restaurant.dto.js';

@Injectable()
export class RestaurantService {
  constructor(
    @InjectRepository(Restaurants)
    private readonly restaurantRepository: Repository<Restaurants>,
  ) {}

  async createRestaurant(
    createRestaurantDto: CreateRestaurantDto,
  ): Promise<Restaurants> {
    try {
      const newRestaurant =
        this.restaurantRepository.create(createRestaurantDto);
      const savedRestaurant =
        await this.restaurantRepository.save(newRestaurant);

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
    const restaurant = await this.restaurantRepository.findOne({
      where: { restaurantid: id },
    });
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    return restaurant;
  }

  async updateRestaurant(
    id: number,
    updateRestaurantDto: UpdateRestaurantDto,
  ): Promise<Restaurants> {
    await this.restaurantRepository.update(id, updateRestaurantDto);
    return this.findOne(id);
  }

  async deleteRestaurant(id: number): Promise<void> {
    await this.restaurantRepository.delete(id);
  }
}
