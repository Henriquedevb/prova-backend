import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNoticiaDto } from './dto/create-noticia.dto';
import { UpdateNoticiaDto } from './dto/update-noticia.dto';
import { ListNoticiasDto } from './dto/list-noticia.dto';

@Injectable()
export class NoticiaService {
  constructor(private readonly prisma: PrismaService) { }

  create(createNoticiaDto: CreateNoticiaDto) {
    return this.prisma.noticia.create({ data: createNoticiaDto });
  }

  async findAll(queryDto: ListNoticiasDto) {
    const page = queryDto.page || 1;
    const limit = queryDto.limit || 10;
    const titulo = queryDto.titulo;
    const descricao = queryDto.descricao;

    const skip = (page - 1) * limit;
    const take = limit;

    const where: Prisma.NoticiaWhereInput = {
      ...(titulo && {
        titulo: {
          contains: titulo,
          mode: 'insensitive',
        },
      }),
      ...(descricao && {
        descricao: {
          contains: descricao,
          mode: 'insensitive',
        },
      }),
    };

    const total = await this.prisma.noticia.count({
      where,
    });

    const data = await this.prisma.noticia.findMany({
      where,
      skip,
      take,
      orderBy: {
        createdAt: 'desc',
      },
    });

    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return {
      data,
      metadata: {
        total,
        limit,
        page,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      },
    };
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
