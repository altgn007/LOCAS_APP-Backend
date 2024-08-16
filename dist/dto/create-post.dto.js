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
exports.CreatePostDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class CreatePostDto {
}
exports.CreatePostDto = CreatePostDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1, description: 'The ID of the user who created the post' }),
    __metadata("design:type", Number)
], CreatePostDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1, description: 'The ID of the restaurant related to the post' }),
    __metadata("design:type", Number)
], CreatePostDto.prototype, "restaurantId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://example.com/photo.jpg', description: 'The URL of the photo' }),
    __metadata("design:type", String)
], CreatePostDto.prototype, "photoURL", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Had a great time!', description: 'The caption of the post' }),
    __metadata("design:type", String)
], CreatePostDto.prototype, "caption", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '03.15.2001', description: 'The date of the post' }),
    __metadata("design:type", String)
], CreatePostDto.prototype, "date", void 0);
//# sourceMappingURL=create-post.dto.js.map