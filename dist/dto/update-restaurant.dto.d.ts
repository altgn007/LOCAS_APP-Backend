import { CreateRestaurantDto } from './create-restaurant.dto';
declare const UpdateRestaurantDto_base: import("@nestjs/common").Type<Partial<CreateRestaurantDto>>;
export declare class UpdateRestaurantDto extends UpdateRestaurantDto_base {
    name?: string;
    address?: string;
    phoneNumber?: string;
    capacity?: number;
}
export {};
