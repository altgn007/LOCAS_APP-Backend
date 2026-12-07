import {
  Controller,
  Get,
  Post,
  ConflictException,
  Delete,
  Body,
  Param,
  HttpException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';
import { UserService } from './users.service.js';
import { Users } from './user.entity.js';
import { RegisterUserDto } from '../dto/register-user.dto.js';
import { LoginDTO } from '../dto/login.dto.js';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CreateUsernameDto } from '../dto/create-username.dto.js';
import { CheckEmailDto } from '../dto/check-email.dto.js';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  @ApiOperation({ summary: 'Create a new user' })
  @ApiBody({ type: RegisterUserDto })
  @ApiResponse({
    status: 201,
    description: 'The user has been successfully created.',
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({
    status: 409,
    description: 'Conflict. Email is already taken.',
  })
  async register(
    @Body() registerUserDto: RegisterUserDto,
  ): Promise<{ message: string }> {
    const emailExists = await this.userService.isEmailRegistered(
      registerUserDto.email,
    );
    if (emailExists) {
      throw new ConflictException('Email is already taken');
    }

    const user = await this.userService.register(registerUserDto);
    return {
      message: 'The user has been successfully created.',
    };
  }

  @Post('login')
  @ApiOperation({ summary: 'Login your account' })
  login(@Body() loginDto: LoginDTO) {
    return this.userService.login(loginDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'Successful operation.' })
  async findAll(): Promise<Users[]> {
    return this.userService.findAll();
  }

  @Get('findOneUser/:id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Successful operation.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  async findOne(@Param('id') id: number): Promise<Users> {
    return this.userService.findOne(id);
  }

  @Delete('deleteUser/:id')
  @ApiOperation({ summary: 'Delete user by ID' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'The user has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'User not found.' })
  async deleteUser(@Param('id') id: number): Promise<void> {
    return this.userService.deleteUser(id);
  }

  @Post('create-username')
  @ApiOperation({ summary: 'Create a new username' })
  @ApiBody({ type: CreateUsernameDto })
  @ApiResponse({
    status: 201,
    description: 'Username has been successfully created.',
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({
    status: 409,
    description: 'Conflict. Username is already taken.',
  })
  async createUsername(
    @Body() createUsernameDto: CreateUsernameDto,
  ): Promise<{ isAvailable: boolean }> {
    try {
      const { username } = createUsernameDto;

      if (username.length < 3) {
        throw new HttpException(
          'Username must be at least 3 characters long.',
          400,
        );
      }

      const usernameExists = await this.userService.isUsernameTaken(username);
      if (usernameExists) {
        throw new HttpException('Username is already taken.', 409);
      }

      return { isAvailable: true };
    } catch (error) {
      throw error;
    }
  }

  @Post('check-email')
  @ApiOperation({ summary: 'Check if email is already registered' })
  @ApiBody({ type: CheckEmailDto })
  @ApiResponse({ status: 200, description: 'Email is available.' })
  @ApiResponse({ status: 409, description: 'Email is already registered.' })
  async checkEmail(
    @Body() checkEmailDto: CheckEmailDto,
  ): Promise<{ available: boolean }> {
    const { email } = checkEmailDto;

    const emailExists = await this.userService.isEmailRegistered(email);
    if (emailExists) {
      throw new ConflictException('Email is already registered.');
    }

    return { available: true };
  }
}
