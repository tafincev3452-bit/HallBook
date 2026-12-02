import { IsString, IsNotEmpty, IsInt, Min, IsDateString } from 'class-validator';

export class CreatePublicBookingDto {
  @IsString()
  @IsNotEmpty()
  tableId: string;

  @IsString()
  @IsNotEmpty()
  guestName: string;

  @IsString()
  @IsNotEmpty()
  guestPhone: string;

  @IsDateString()
  date: string;

  @IsInt()
  @Min(1)
  guestsCount: number;

  @IsString()
  @IsNotEmpty()
  establishmentId: string;
}
