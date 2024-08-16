import { Users } from '../user/user.entity';
import { Restaurants } from '../restaurants/restaurants.entity';
export declare class Posts {
    postid: number;
    user: Users;
    restaurant: Restaurants;
    photoURL: string;
    caption: string;
    date: string;
}
