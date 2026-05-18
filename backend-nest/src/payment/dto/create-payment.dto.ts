import { IsNumber, Min } from 'class-validator';

export class CreatePaymentDto {
  @IsNumber()
  userId: number;

  @IsNumber()
  cardId: number;

  @IsNumber()
  @Min(0.01)
  amount: number;
}
