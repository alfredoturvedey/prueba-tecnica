import { CreateUserDto } from './../dto/create-user.dto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entity/user.entity';
import { randomBytes, scrypt as _scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(_scrypt);

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usuarioRepo: Repository<User>,
  ) {}

  async create(crearUsuarioDto: CreateUserDto): Promise<User> {
    const hashedPassword = await this.hashPassword(crearUsuarioDto.password);
    const nuevo = this.usuarioRepo.create({
      ...crearUsuarioDto,
      password: hashedPassword,
    });
    const savedUser = await this.usuarioRepo.save(nuevo);
    const { password, ...safeUser } = savedUser;
    return safeUser as User;
  }

  async findById(id: number): Promise<User | null> {
    return this.usuarioRepo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usuarioRepo.findOne({
      where: { email },
      select: ['id', 'name', 'email', 'createdAt', 'password'],
    });
  }

  async all(
    page = 1,
    limit = 10,
  ): Promise<{ data: User[]; total: number; page: number; limit: number }> {
    const take = limit;
    const skip = (page - 1) * take;
    const [data, total] = await this.usuarioRepo.findAndCount({
      skip,
      take,
    });
    return { data, total, page, limit };
  }

  async verifyPassword(password: string, storedHash: string): Promise<boolean> {
    const [salt, key] = storedHash.split(':');
    if (!salt || !key) {
      return false;
    }

    const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
    const hashedBuffer = Buffer.from(key, 'hex');
    return timingSafeEqual(hashedBuffer, derivedKey);
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
    return `${salt}:${derivedKey.toString('hex')}`;
  }
}
