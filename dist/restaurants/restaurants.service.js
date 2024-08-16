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
exports.RestaurantService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const restaurants_entity_1 = require("./restaurants.entity");
let RestaurantService = class RestaurantService {
    constructor(restaurantRepository) {
        this.restaurantRepository = restaurantRepository;
    }
    async createRestaurant(createRestaurantDto) {
        try {
            const newRestaurant = this.restaurantRepository.create(createRestaurantDto);
            const savedRestaurant = await this.restaurantRepository.save(newRestaurant);
            if (!savedRestaurant) {
                throw new common_1.HttpException('Restaurant could not be created', 400);
            }
            return savedRestaurant;
        }
        catch (error) {
            throw error;
        }
    }
    async findAll() {
        return await this.restaurantRepository.find();
    }
    async findOne(id) {
        return await this.restaurantRepository.findOne({ where: { restaurantid: id } });
    }
    async updateRestaurant(id, updateRestaurantDto) {
        await this.restaurantRepository.update(id, updateRestaurantDto);
        return this.findOne(id);
    }
    async deleteRestaurant(id) {
        await this.restaurantRepository.delete(id);
    }
};
exports.RestaurantService = RestaurantService;
exports.RestaurantService = RestaurantService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(restaurants_entity_1.Restaurants)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], RestaurantService);
//# sourceMappingURL=restaurants.service.js.map