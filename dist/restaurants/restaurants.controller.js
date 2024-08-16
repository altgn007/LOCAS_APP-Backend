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
exports.RestaurantController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const restaurants_service_1 = require("./restaurants.service");
const create_restaurant_dto_1 = require("../dto/create-restaurant.dto");
const update_restaurant_dto_1 = require("../dto/update-restaurant.dto");
let RestaurantController = class RestaurantController {
    constructor(restaurantService) {
        this.restaurantService = restaurantService;
    }
    async createRestaurant(createRestaurantDto) {
        return this.restaurantService.createRestaurant(createRestaurantDto);
    }
    async findAll() {
        return this.restaurantService.findAll();
    }
    async findOne(id) {
        return this.restaurantService.findOne(id);
    }
    async updateRestaurant(id, updateRestaurantDto) {
        return this.restaurantService.updateRestaurant(id, updateRestaurantDto);
    }
    async deleteRestaurant(id) {
        return this.restaurantService.deleteRestaurant(id);
    }
};
exports.RestaurantController = RestaurantController;
__decorate([
    (0, common_1.Post)('create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new restaurant' }),
    (0, swagger_1.ApiBody)({ type: create_restaurant_dto_1.CreateRestaurantDto }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'The restaurant has been successfully created.' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad Request.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_restaurant_dto_1.CreateRestaurantDto]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "createRestaurant", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all restaurants' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Successful operation.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get restaurant by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Restaurant ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Successful operation.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Restaurant not found.' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update restaurant by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Restaurant ID' }),
    (0, swagger_1.ApiBody)({ type: update_restaurant_dto_1.UpdateRestaurantDto }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'The restaurant has been successfully updated.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Restaurant not found.' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, update_restaurant_dto_1.UpdateRestaurantDto]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "updateRestaurant", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete restaurant by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Restaurant ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'The restaurant has been successfully deleted.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Restaurant not found.' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "deleteRestaurant", null);
exports.RestaurantController = RestaurantController = __decorate([
    (0, swagger_1.ApiTags)('Restaurants'),
    (0, common_1.Controller)('restaurants'),
    __metadata("design:paramtypes", [restaurants_service_1.RestaurantService])
], RestaurantController);
//# sourceMappingURL=restaurants.controller.js.map