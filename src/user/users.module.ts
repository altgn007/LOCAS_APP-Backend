import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Users } from './user.entity';
import { UserService } from './users.service';
import { UserController } from './users.controller';
import { JwtModule } from '@nestjs/jwt'


@Module({
    imports: [TypeOrmModule.forFeature([Users]), JwtModule.register({secret: '***'})],
    providers: [UserService],
    controllers: [UserController],
})
export class UserModule {}