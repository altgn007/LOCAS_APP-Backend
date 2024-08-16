import { Repository } from 'typeorm';
import { Users } from './user.entity';
import { RegisterUserDto } from "../dto/register-user.dto";
import { LoginDTO } from 'src/dto/login.dto';
import { JwtService } from '@nestjs/jwt';
export declare class UserService {
    private readonly userRepository;
    private readonly jwtService;
    constructor(userRepository: Repository<Users>, jwtService: JwtService);
    register(registerUserDto: RegisterUserDto): Promise<{
        message: string;
        user: Users;
    }>;
    login(loginDto: LoginDTO): Promise<{
        message: string;
        token: string;
    }>;
    findAll(): Promise<Users[]>;
    findOne(id: number): Promise<Users>;
    updateUser(id: number, updateData: Partial<Users>): Promise<Users>;
    deleteUser(id: number): Promise<void>;
}
