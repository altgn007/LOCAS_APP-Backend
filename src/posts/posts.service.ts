import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Posts } from './post.entity';
import { Users } from '../user/user.entity';
import { Restaurants } from '../restaurants/restaurants.entity';
import { CreatePostDto } from '../dto/create-post.dto';

@Injectable()
export class PostsService {
    constructor(
        @InjectRepository(Posts)
        private readonly postsRepository: Repository<Posts>,
        @InjectRepository(Users)
        private readonly usersRepository: Repository<Users>,
        @InjectRepository(Restaurants)
        private readonly restaurantsRepository: Repository<Restaurants>,
    ) {}

    async createPost(createPostDto: CreatePostDto): Promise<Posts> {
        const { userId, restaurantId, photoURL, caption, date } = createPostDto;
    
        const user = await this.usersRepository.findOne({ where: { userid: userId } });
        const restaurant = await this.restaurantsRepository.findOne({ where: { restaurantid: restaurantId } });
    
        if (!user || !restaurant) {
          throw new Error('User or Restaurant not found');
        }
    
        const post = this.postsRepository.create({
          user,
          restaurant,
          photoURL,
          caption,
          date,  // Tarihi ISO 8601 formatında alıyoruz
        });
    
        return await this.postsRepository.save(post);
      }

    async findAll(): Promise<Posts[]> {
        return await this.postsRepository.find({ relations: ['user', 'restaurant'] });
    }

    async findOne(id: number): Promise<Posts> {
        return await this.postsRepository.findOne({ where: { postid: id} });
    }

    async updatePost(id: number, updateData: Partial<Posts>): Promise<Posts> {
        await this.postsRepository.update(id, updateData);
        return await this.postsRepository.findOne({ where: { postid: id }, relations: ['user', 'restaurant'] });
    }

    async deletePost(id: number): Promise<void> {
        await this.postsRepository.delete(id);
    }
}