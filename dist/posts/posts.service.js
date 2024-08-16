"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const post_entity_1 = require("./post.entity");
const user_entity_1 = require("../user/user.entity");
const restaurants_entity_1 = require("../restaurants/restaurants.entity");
let PostsService = class PostsService {
    constructor(postsRepository, usersRepository, restaurantsRepository) {
        this.postsRepository = postsRepository;
        this.usersRepository = usersRepository;
        this.restaurantsRepository = restaurantsRepository;
    }
    async createPost(createPostDto) {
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
            date,
        });
        return await this.postsRepository.save(post);
    }
    async findAll() {
        return await this.postsRepository.find({ relations: ['user', 'restaurant'] });
    }
    async findOne(id) {
        return await this.postsRepository.findOne({ where: { postid: id } });
    }
    async updatePost(id, updateData) {
        await this.postsRepository.update(id, updateData);
        return await this.postsRepository.findOne({ where: { postid: id }, relations: ['user', 'restaurant'] });
    }
    async deletePost(id) {
        await this.postsRepository.delete(id);
    }
};
exports.PostsService = PostsService;
exports.PostsService = PostsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(post_entity_1.Posts)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.Users)),
    __param(2, (0, typeorm_1.InjectRepository)(restaurants_entity_1.Restaurants)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], PostsService);
//# sourceMappingURL=posts.service.js.map