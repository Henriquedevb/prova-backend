import { IsArray, IsObject, IsNumber, IsBoolean } from 'class-validator';
import { Expose, Type } from 'class-transformer';
import { NoticiaResponseDto } from './noticia-response.dto';

export class MetadataDto {
  @Expose()
  @IsNumber()
  total: number;

  @Expose()
  @IsNumber()
  limit: number;

  @Expose()
  @IsNumber()
  page: number;

  @Expose()
  @IsNumber()
  totalPages: number;

  @Expose()
  @IsBoolean()
  hasNextPage: boolean;

  @Expose()
  @IsBoolean()
  hasPreviousPage: boolean;
}

export class FindAllNoticiasResponseDto {
  @Expose()
  @IsArray()
  @Type(() => NoticiaResponseDto)
  data: NoticiaResponseDto[];

  @Expose()
  @Type(() => MetadataDto)
  @IsObject()
  metadata: MetadataDto;
}
