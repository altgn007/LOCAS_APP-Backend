"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const users_module_1 = require("./user/users.module");
const posts_module_1 = require("./posts/posts.module");
const typeorm_1 = require("@nestjs/typeorm");
const user_entity_1 = require("./user/user.entity");
const post_entity_1 = require("./posts/post.entity");
const comment_entity_1 = require("./comments/comment.entity");
const comments_module_1 = require("./comments/comments.module");
const restaurants_module_1 = require("./restaurants/restaurants.module");
const restaurants_entity_1 = require("./restaurants/restaurants.entity");
const jwt_1 = require("@nestjs/jwt");
const auth_middleware_1 = require("./middleware/auth.middleware");
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(auth_middleware_1.AuthMiddleware).forRoutes('Locas');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [jwt_1.JwtModule, typeorm_1.TypeOrmModule.forRoot({
                type: 'postgres',
                host: 'db',
                port: 5432,
                username: "mali",
                password: "***",
                database: "locas-app-db",
                entities: [user_entity_1.Users, restaurants_entity_1.Restaurants, post_entity_1.Posts, comment_entity_1.Comments],
                synchronize: true,
                logging: true
            }),
            users_module_1.UserModule,
            posts_module_1.PostModule,
            restaurants_module_1.RestaurantModule,
            comments_module_1.CommentsModule
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map