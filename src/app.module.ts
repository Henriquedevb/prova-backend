import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { NoticiaModule } from './noticia/noticia.module';

@Module({
  imports: [PrismaModule, NoticiaModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
