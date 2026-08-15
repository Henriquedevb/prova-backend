import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cache } from '@nestjs/cache-manager';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNoticiaDto } from './dto/create-noticia.dto';
import { UpdateNoticiaDto } from './dto/update-noticia.dto';
import { ListNoticiasDto } from './dto/list-noticia.dto';
import { FindAllNoticiasResponseDto } from './dto/find-all-noticias-response.dto';

const LIST_CACHE_PREFIX = 'noticias:list';

@Injectable()
export class NoticiaService {
  private readonly logger = new Logger(NoticiaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: Cache,
  ) { }

  async create(createNoticiaDto: CreateNoticiaDto) {
    const noticia = await this.prisma.noticia.create({ data: createNoticiaDto });

    await this.invalidateListCache();

    return noticia;
  }

  async findAll(queryDto: ListNoticiasDto) {
    const start = Date.now();

    const page = queryDto.page || 1;
    const limit = queryDto.limit || 10;
    const titulo = queryDto.titulo;
    const descricao = queryDto.descricao;

    const cacheKey = this.buildListCacheKey({ page, limit, titulo, descricao });
    const cached = await this.cache.get<FindAllNoticiasResponseDto>(cacheKey);
    if (cached) {
      this.logger.debug(`cache HIT ${cacheKey} (${Date.now() - start}ms)`);
      return cached;
    }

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

    const result = {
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

    await this.cache.set(cacheKey, result);

    this.logger.debug(`cache MISS ${cacheKey} (${Date.now() - start}ms)`);

    return result;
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

    const noticia = await this.prisma.noticia.update({
      where: { id },
      data: updateNoticiaDto,
    });

    await this.invalidateListCache();

    return noticia;
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.noticia.delete({ where: { id } });

    await this.invalidateListCache();
  }

  private buildListCacheKey(params: {
    page: number;
    limit: number;
    titulo?: string;
    descricao?: string;
  }) {
    return `${LIST_CACHE_PREFIX}:page=${params.page}:limit=${params.limit}:titulo=${params.titulo ?? ''}:descricao=${params.descricao ?? ''}`;
  }

  // Qualquer escrita pode afetar total/páginas/ordem de qualquer combinação de filtros já cacheada,
  // então limpamos o cache inteiro em vez de tentar rastrear cada chave individualmente.
  private async invalidateListCache() {
    await this.cache.clear();
  }
}
