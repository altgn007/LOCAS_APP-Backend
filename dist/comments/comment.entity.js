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
exports.Comments = void 0;
const typeorm_1 = require("typeorm");
const post_entity_1 = require("../posts/post.entity");
const user_entity_1 = require("../user/user.entity");
const swagger_1 = require("@nestjs/swagger");
let Comments = class Comments {
};
exports.Comments = Comments;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Comments.prototype, "commentid", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    (0, swagger_1.ApiProperty)({ example: 'Great post!', description: 'The text of the comment' }),
    __metadata("design:type", String)
], Comments.prototype, "commentText", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    (0, swagger_1.ApiProperty)({ description: 'The date the comment was created', readOnly: true }),
    __metadata("design:type", Date)
], Comments.prototype, "commentDate", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.Users, user => user.userid),
    (0, swagger_1.ApiProperty)({ description: 'The user who made the comment' }),
    __metadata("design:type", user_entity_1.Users)
], Comments.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => post_entity_1.Posts, post => post.postid),
    (0, swagger_1.ApiProperty)({ description: 'The post on which the comment was made' }),
    __metadata("design:type", post_entity_1.Posts)
], Comments.prototype, "post", void 0);
exports.Comments = Comments = __decorate([
    (0, typeorm_1.Entity)('comments')
], Comments);
//# sourceMappingURL=comment.entity.js.map