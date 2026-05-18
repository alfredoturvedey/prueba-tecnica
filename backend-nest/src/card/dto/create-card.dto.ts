import { IsNumber, IsString, Length, Matches } from 'class-validator';

export class CreateCardDto {
  @IsNumber()
  userId: number;

  @IsString()
  @Length(4, 4)
  cardNumber: string;

  @IsString()
  @Length(1, 100)
  owner: string;

  @IsString()
  @Length(7, 7)
  @Matches(/^[0-1][0-9]\/\d{4}$/, {
    message: 'expirationDate must be in MM/YYYY format',
  })
  expirationDate: string;
}
