import { UserService } from './users.service';
import { Users } from './user.entity';
import { RegisterUserDto } from '../dto/register-user.dto';
import { LoginDTO } from '../dto/login.dto';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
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
    deleteUser(id: number): Promise<void>;
}
