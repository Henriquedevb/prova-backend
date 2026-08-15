import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateNoticiaDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(200)
  titulo: string;

  @IsString()
  @IsNotEmpty()
  descricao: string;
}
