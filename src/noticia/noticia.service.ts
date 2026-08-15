import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNoticiaDto } from './dto/create-noticia.dto';
import { UpdateNoticiaDto } from './dto/update-noticia.dto';

@Injectable()
export class NoticiaService {
  constructor(private readonly prisma: PrismaService) {}

  create(createNoticiaDto: CreateNoticiaDto) {
    return this.prisma.noticia.create({ data: createNoticiaDto });
  }

  findAll() {
    return this.prisma.noticia.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: number) {
    const noticia = await this.prisma.noticia.findUnique({ where: { id } });

    if (!noticia) {
      throw new NotFoundException(`Notícia com id ${id} não encontrada`);
    }

    return noticia;
  }

  async update(id: number, updateNoticiaDto: UpdateNoticiaDto) {
    await this.findOne(id);

    return this.prisma.noticia.update({
      where: { id },
      data: updateNoticiaDto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.noticia.delete({ where: { id } });
  }
}
