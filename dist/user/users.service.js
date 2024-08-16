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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./user.entity");
const bcrypt = require("bcrypt");
const jwt_1 = require("@nestjs/jwt");
let UserService = class UserService {
    constructor(userRepository, jwtService) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }
    async register(registerUserDto) {
        try {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(registerUserDto.email)) {
                throw new common_1.HttpException('Invalid email format.', 400);
            }
            const existingUser = await this.userRepository.findOne({ where: { email: registerUserDto.email } });
            if (existingUser) {
                throw new common_1.HttpException('Email is already registered.', 400);
            }
            const password = registerUserDto.password;
            const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
            if (!passwordRegex.test(password)) {
                throw new common_1.HttpException('Password must be at least 8 characters long, include at least one letter, one number, and one special character.', 400);
            }
            const hashedPassword = await bcrypt.hash(registerUserDto.password, 8);
            registerUserDto.password = hashedPassword;
            const newUser = this.userRepository.create(registerUserDto);
            const savedUser = await this.userRepository.save(newUser);
            if (savedUser == null || savedUser == undefined) {
                throw new common_1.HttpException("Bad Request.", 400);
            }
            return { message: "The user has been successfully created.", user: savedUser };
        }
        catch (error) {
            console.log(error);
            throw error;
        }
    }
    async login(loginDto) {
        try {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(loginDto.email)) {
                throw new common_1.HttpException('Invalid email format.', 400);
            }
            const user = await this.userRepository.findOne({ where: { email: loginDto.email } });
            if (user == undefined || user == null) {
                throw new common_1.HttpException("User not found!", 404);
            }
            const result = await bcrypt.compare(loginDto.password, user.password);
            if (!result) {
                throw new common_1.HttpException('Invalid credentials.', 401);
            }
            console.log(result);
            const token = this.jwtService.sign({ id: user.userid }, { expiresIn: '15d', privateKey: "***" });
            return { message: 'Login successful', token: token };
        }
        catch (error) {
            throw error;
        }
    }
    async findAll() {
        return await this.userRepository.find();
    }
    async findOne(id) {
        try {
            const usertoFind = await this.userRepository.findOne({ where: { userid: id } });
            if (usertoFind == null || usertoFind == undefined) {
                throw new common_1.HttpException("User not found", 404);
            }
            return usertoFind;
        }
        catch (error) {
            throw error;
        }
    }
    async updateUser(id, updateData) {
        try {
            if (updateData.email) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(updateData.email)) {
                    throw new common_1.HttpException('Invalid email format.', 400);
                }
                const existingUser = await this.userRepository.findOne({ where: { email: updateData.email } });
                if (existingUser && existingUser.userid !== id) {
                    throw new common_1.HttpException('Email is already registered.', 400);
                }
            }
            if (updateData.password) {
                const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                if (!passwordRegex.test(updateData.password)) {
                    throw new common_1.HttpException('Password must be at least 8 characters long, include at least one letter, one number, and one special character.', 400);
                }
                updateData.password = await bcrypt.hash(updateData.password, 10);
            }
            await this.userRepository.update(id, updateData);
            return await this.findOne(id);
        }
        catch (error) {
            throw error;
        }
    }
    async deleteUser(id) {
        await this.userRepository.delete(id);
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.Users)),
    __param(1, (0, common_1.Inject)(jwt_1.JwtService)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService])
], UserService);
//# sourceMappingURL=users.service.js.map