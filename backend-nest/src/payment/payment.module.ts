import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsController } from './controller/payments.controller';
import { PaymentsService } from './service/payments.service';
import { Payment } from './entity/payment.entity';
import { UsersModule } from '../user/users.module';
import { CardsModule } from '../card/card.module';

@Module({
  imports: [TypeOrmModule.forFeature([Payment]), UsersModule, CardsModule],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
