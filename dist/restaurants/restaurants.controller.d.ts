import { RestaurantService } from './restaurants.service';
import { Restaurants } from './restaurants.entity';
import { CreateRestaurantDto } from '../dto/create-restaurant.dto';
import { UpdateRestaurantDto } from '../dto/update-restaurant.dto';
export declare class RestaurantController {
    private readonly restaurantService;
    constructor(restaurantService: RestaurantService);
    createRestaurant(createRestaurantDto: CreateRestaurantDto): Promise<Restaurants>;
    findAll(): Promise<Restaurants[]>;
    findOne(id: number): Promise<Restaurants>;
    updateRestaurant(id: number, updateRestaurantDto: UpdateRestaurantDto): Promise<Restaurants>;
    deleteRestaurant(id: number): Promise<void>;
}
