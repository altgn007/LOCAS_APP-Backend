import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { User } from './user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async findById(id: number): Promise<User> {
    const user = await this.users.findOneBy({ id });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  /** What the auth guard needs: does the user exist, and when did the password change? */
  findAuthState(
    id: number,
  ): Promise<Pick<User, 'id' | 'passwordChangedAt'> | null> {
    return this.users.findOne({
      where: { id },
      select: { id: true, passwordChangedAt: true },
    });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.users.findOneBy({ email: email.trim().toLowerCase() });
  }

  async updatePassword(id: number, passwordHash: string): Promise<void> {
    await this.users.update(
      { id },
      { passwordHash, passwordChangedAt: new Date() },
    );
  }

  emailTaken(email: string): Promise<boolean> {
    return this.users.existsBy({ email });
  }

  usernameTaken(username: string): Promise<boolean> {
    return this.users.existsBy({ username });
  }

  /** Includes the password hash; only for verifying a login. */
  findForLogin(emailOrUsername: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :value OR user.username = :value', {
        value: emailOrUsername,
      })
      .getOne();
  }

  create(data: Pick<User, 'email' | 'username' | 'passwordHash'>) {
    return this.users.save(this.users.create(data));
  }

  /** Username prefix search, e.g. for finding friends. */
  search(prefix: string, limit = 20): Promise<User[]> {
    const escaped = prefix.replace(/[\\%_]/g, '\\$&');
    return this.users.find({
      where: { username: ILike(`${escaped}%`) },
      order: { username: 'ASC' },
      take: limit,
    });
  }

  async remove(id: number): Promise<void> {
    await this.users.delete({ id });
  }
}
