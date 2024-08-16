import { Repository } from 'typeorm';
import { Restaurants } from './restaurants.entity';
import { CreateRestaurantDto } from '../dto/create-restaurant.dto';
import { UpdateRestaurantDto } from '../dto/update-restaurant.dto';
export declare class RestaurantService {
    private readonly restaurantRepository;
    constructor(restaurantRepository: Repository<Restaurants>);
    createRestaurant(createRestaurantDto: CreateRestaurantDto): Promise<Restaurants>;
    findAll(): Promise<Restaurants[]>;
    findOne(id: number): Promise<Restaurants>;
    updateRestaurant(id: number, updateRestaurantDto: UpdateRestaurantDto): Promise<Restaurants>;
    deleteRestaurant(id: number): Promise<void>;
}
