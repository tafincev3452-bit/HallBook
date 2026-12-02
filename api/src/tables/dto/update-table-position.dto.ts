import { IsNumber } from 'class-validator';

export class UpdateTablePositionDto {
  @IsNumber()
  x: number;

  @IsNumber()
  y: number;
}
