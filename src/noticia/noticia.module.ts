import { Module } from '@nestjs/common';
import { NoticiaController } from './noticia.controller';
import { NoticiaService } from './noticia.service';

@Module({
  controllers: [NoticiaController],
  providers: [NoticiaService],
})
export class NoticiaModule {}
