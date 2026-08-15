import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

interface NoticiaResponseBody {
  id: number;
  titulo: string;
  descricao: string;
}

describe('Criação de Notícia (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    prisma = moduleFixture.get(PrismaService);
  });

  afterEach(async () => {
    await prisma.noticia.deleteMany({
      where: { titulo: { startsWith: 'BDD Teste' } },
    });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('dado um payload válido', () => {
    it('quando POST /noticias é chamado, então cria a notícia e retorna 201', async () => {
      const payload = {
        titulo: 'BDD Teste - criação válida',
        descricao: 'Descrição de teste',
      };

      const response = await request(app.getHttpServer())
        .post('/noticias')
        .send(payload);
      const body = response.body as NoticiaResponseBody;

      expect(response.status).toBe(201);
      expect(body).toMatchObject(payload);
      expect(body.id).toEqual(expect.any(Number));

      const persistida = await prisma.noticia.findUnique({
        where: { id: body.id },
      });
      expect(persistida).not.toBeNull();
    });
  });

  describe('dado um payload sem o campo obrigatório "titulo"', () => {
    it('quando POST /noticias é chamado, então retorna 400 e não cria a notícia', async () => {
      const payload = { descricao: 'Descrição sem título' };

      const response = await request(app.getHttpServer())
        .post('/noticias')
        .send(payload);

      expect(response.status).toBe(400);

      const noticias = await prisma.noticia.findMany({
        where: { descricao: payload.descricao },
      });
      expect(noticias).toHaveLength(0);
    });
  });

  describe('dado um payload com campo não permitido', () => {
    it('quando POST /noticias é chamado, então retorna 400 por violar o whitelist de campos', async () => {
      const payload = {
        titulo: 'BDD Teste - campo extra',
        descricao: 'Descrição de teste',
        autor: 'Campo não previsto no DTO',
      };

      const response = await request(app.getHttpServer())
        .post('/noticias')
        .send(payload);

      expect(response.status).toBe(400);
    });
  });
});
