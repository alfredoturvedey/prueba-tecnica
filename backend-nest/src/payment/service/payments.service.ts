import { HttpException, Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entity/payment.entity';
import { CreatePaymentDto } from '../dto/create-payment.dto';
import { UsersService } from '../../user/service/users.service';
import { CardsService } from '../../card/service/cards.service';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

interface PaymentServiceResponse {
  status: string;
}

@Injectable()
export class PaymentsService {
  private paymentServiceUrl: string;

  constructor(
    @InjectRepository(Payment)
    private paymentRepo: Repository<Payment>,
    private usersService: UsersService,
    private cardsService: CardsService,
    private configService: ConfigService,
  ) {
    this.paymentServiceUrl =
      this.configService.get<string>('PAYMENT_SERVICE_URL') || '';
  }

  async createPayment(createPaymentDto: CreatePaymentDto): Promise<Payment> {
    // Validar que usuario existe
    const user = await this.usersService.findById(createPaymentDto.userId);
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    // Validar que la tarjeta pertenece al usuario
    const card = await this.cardsService.findOwnedCard(
      createPaymentDto.userId,
      createPaymentDto.cardId,
    );

    if (!card) {
      throw new HttpException(
        'The card does not belong to the user.',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Llamar al servicio Python
    let paymentStatus: string;
    try {
      const response = await axios.post<PaymentServiceResponse>(
        this.paymentServiceUrl,
        {
          amount: createPaymentDto.amount,
        },
      );
      paymentStatus = response.data.status; // 'approved' o 'rejected'
    } catch {
      throw new HttpException(
        'Error communicating with the payment processor',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    // Guardar el pago en BD
    const newPayment = this.paymentRepo.create({
      userId: createPaymentDto.userId,
      cardId: createPaymentDto.cardId,
      amount: createPaymentDto.amount,
      status: paymentStatus,
    });
    return this.paymentRepo.save(newPayment);
  }

  async historyByUser(
    userId: number,
    page = 1,
    limit = 10,
  ): Promise<{ data: Payment[]; total: number; page: number; limit: number }> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    const take = limit;
    const skip = (page - 1) * take;
    const [data, total] = await this.paymentRepo.findAndCount({
      where: { userId: userId },
      order: { paidAt: 'DESC' },
      skip,
      take,
    });
    return { data, total, page, limit };
  }
}
