import { Expose } from 'class-transformer';

export class NoticiaResponseDto {
  @Expose()
  id: number;

  @Expose()
  titulo: string;

  @Expose()
  descricao: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
