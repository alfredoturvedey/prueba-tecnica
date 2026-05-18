import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Card } from '../entity/card.entity';
import { CreateCardDto } from '../dto/create-card.dto';
import { UsersService } from '../../user/service/users.service';

@Injectable()
export class CardsService {
  constructor(
    @InjectRepository(Card)
    private cardRepo: Repository<Card>,
    private usersService: UsersService,
  ) {}

  async create(createCardDto: CreateCardDto): Promise<Card> {
    const usuario = await this.usersService.findById(createCardDto.userId);
    if (!usuario) {
      throw new BadRequestException('Usuario no existe');
    }
    const nueva = this.cardRepo.create(createCardDto);
    return this.cardRepo.save(nueva);
  }

  async listByUser(
    userId: number,
    page = 1,
    limit = 10,
  ): Promise<{ data: Card[]; total: number; page: number; limit: number }> {
    const take = limit;
    const skip = (page - 1) * take;
    const [data, total] = await this.cardRepo.findAndCount({
      where: { userId },
      skip,
      take,
    });
    return { data, total, page, limit };
  }

  async findOwnedCard(userId: number, cardId: number): Promise<Card | null> {
    return this.cardRepo.findOne({ where: { id: cardId, userId } });
  }
}
