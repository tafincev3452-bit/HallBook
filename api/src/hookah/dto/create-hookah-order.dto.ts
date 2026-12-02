import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';

export class CreateHookahOrderDto {
  @IsString()
  @IsNotEmpty()
  tableId: string;

  @IsString()
  @IsNotEmpty()
  strength: string;

  @IsArray()
  @IsString({ each: true })
  flavors: string[];

  @IsString()
  @IsOptional()
  wishes?: string;
}
