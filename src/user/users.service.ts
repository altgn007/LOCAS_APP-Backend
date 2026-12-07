import { HttpException, Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Users } from './user.entity.js';
import * as bcrypt from 'bcrypt';
import { RegisterUserDto } from '../dto/register-user.dto.js';
import { LoginDTO } from '../dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(Users)
    private readonly userRepository: Repository<Users>,
    @Inject(JwtService)
    private readonly jwtService: JwtService,
  ) {}

  async register(
    registerUserDto: RegisterUserDto,
  ): Promise<{ message: string; user: Users }> {
    try {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(registerUserDto.email)) {
        throw new HttpException('Invalid email format.', 400);
      }

      const existingUser = await this.userRepository.findOne({
        where: { email: registerUserDto.email },
      });
      if (existingUser) {
        throw new HttpException('Email is already registered.', 400);
      }

      const existingUserByUsername = await this.userRepository.findOne({
        where: { username: registerUserDto.username },
      });
      if (existingUserByUsername) {
        throw new HttpException('Username is already taken.', 400);
      }

      const password = registerUserDto.password;
      const passwordRegex =
        /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

      if (!passwordRegex.test(password)) {
        throw new HttpException(
          'Password must be at least 8 characters long, include at least one letter, one number, and one special character.',
          400,
        );
      }

      const hashedPassword = await bcrypt.hash(registerUserDto.password, 8);
      registerUserDto.password = hashedPassword;

      const newUser = this.userRepository.create(registerUserDto);
      const savedUser = await this.userRepository.save(newUser);

      if (savedUser == null || savedUser == undefined) {
        throw new HttpException('Bad Request.', 400);
      }
      const response = {
        message: 'The user has been successfully created.',
        user: savedUser,
      };
      console.log('Response from register:', response);
      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async login(loginDto: LoginDTO) {
    try {
      const user = await this.userRepository.findOne({
        where: [
          { email: loginDto.emailOrUsername },
          { username: loginDto.emailOrUsername },
        ],
      });

      if (!user) {
        throw new HttpException('User not found!', 404);
      }

      const result = await bcrypt.compare(loginDto.password, user.password);
      if (!result) {
        throw new HttpException('Invalid credentials.', 401);
      }

      console.log(result);
      const token = this.jwtService.sign({ id: user.userid });

      return { message: 'Login successful', token: token };
    } catch (error) {
      throw error;
    }
  }

  async isEmailRegistered(email: string): Promise<boolean> {
    const user = await this.userRepository.findOne({ where: { email } });
    return !!user;
  }

  async isUsernameTaken(username: string): Promise<boolean> {
    const user = await this.userRepository.findOne({ where: { username } });
    return !!user;
  }

  async findAll(): Promise<Users[]> {
    return await this.userRepository.find();
  }

  async findOne(id: number): Promise<Users> {
    try {
      const usertoFind = await this.userRepository.findOne({
        where: { userid: id },
      });
      if (usertoFind == null || usertoFind == undefined) {
        throw new HttpException('User not found', 404);
      }
      return usertoFind;
    } catch (error) {
      throw error;
    }
  }

  async updateUser(id: number, updateData: Partial<Users>): Promise<Users> {
    try {
      if (updateData.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(updateData.email)) {
          throw new HttpException('Invalid email format.', 400);
        }

        const existingUser = await this.userRepository.findOne({
          where: { email: updateData.email },
        });
        if (existingUser && existingUser.userid !== id) {
          throw new HttpException('Email is already registered.', 400);
        }
      }

      if (updateData.password) {
        const passwordRegex =
          /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(updateData.password)) {
          throw new HttpException(
            'Password must be at least 8 characters long, include at least one letter, one number, and one special character.',
            400,
          );
        }

        updateData.password = await bcrypt.hash(updateData.password, 10);
      }

      await this.userRepository.update(id, updateData);

      return await this.findOne(id);
    } catch (error) {
      throw error;
    }
  }

  async deleteUser(id: number): Promise<void> {
    await this.userRepository.delete(id);
  }
}
