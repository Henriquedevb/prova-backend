import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { NoticiaModule } from './noticia/noticia.module';

@Module({
  imports: [
    CacheModule.register({
      isGlobal: true,
      ttl: 30_000,
    }),
    PrismaModule,
    NoticiaModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
