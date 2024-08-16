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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Restaurants = void 0;
const typeorm_1 = require("typeorm");
const post_entity_1 = require("../posts/post.entity");
const swagger_1 = require("@nestjs/swagger");
let Restaurants = class Restaurants {
};
exports.Restaurants = Restaurants;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Restaurants.prototype, "restaurantid", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    (0, swagger_1.ApiProperty)({ example: 'Restaurant Name', description: 'The name of the restaurant' }),
    __metadata("design:type", String)
], Restaurants.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    (0, swagger_1.ApiProperty)({ example: '123 Main St', description: 'The address of the restaurant' }),
    __metadata("design:type", String)
], Restaurants.prototype, "address", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    (0, swagger_1.ApiProperty)({ example: '555-555-5555', description: 'The phone number of the restaurant' }),
    __metadata("design:type", String)
], Restaurants.prototype, "phoneNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    (0, swagger_1.ApiProperty)({ example: 50, description: 'The capacity of the restaurant' }),
    __metadata("design:type", Number)
], Restaurants.prototype, "capacity", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => post_entity_1.Posts, post => post.restaurant),
    __metadata("design:type", Array)
], Restaurants.prototype, "posts", void 0);
exports.Restaurants = Restaurants = __decorate([
    (0, typeorm_1.Entity)('restaurants')
], Restaurants);
//# sourceMappingURL=restaurants.entity.js.map