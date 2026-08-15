 
# News API - Backend Technical Assessment

> API RESTful robusta para gerenciamento de notícias, desenvolvida com NestJS, Prisma e PostgreSQL.

## 🏗️ Tecnologias e Stack

- **Runtime**: Node.js 22+
- **Framework**: NestJS (framework progressivo para Node.js)
- **ORM**: Prisma (com suporte a migrations e geração automática de tipos)
- **Banco de Dados**: PostgreSQL 15+ (containerizado via Docker)
- **Testes**: Jest com testes BDD (Given-When-Then)
- **Cache**: `@nestjs/cache-manager` (store em memória, pronto para trocar por Redis)
- **Orquestração**: Docker Compose
- **Linter/Formatter**: ESLint

---

## 📁 Estrutura de Pastas/Arquivos - Justificativa e Escalabilidade

### Organização do Projeto

```
root/
├── src/                          # Código-fonte da aplicação
│   ├── main.ts                   # Ponto de entrada da aplicação
│   ├── app.module.ts             # Módulo raiz (orquestração de dependências)
│   ├── app.controller.ts         # Controller global (health checks, etc)
│   ├── app.service.ts            # Serviços globais
│   ├── noticia/                  # Feature module - domínio de Notícias
│   │   ├── noticia.module.ts     # Módulo de notícias (encapsulamento)
│   │   ├── noticia.controller.ts # Handlers HTTP (requisições/respostas)
│   │   ├── noticia.service.ts    # Lógica de negócios (use cases)
│   │   └── dto/                  # Data Transfer Objects (validação de payload)
│   │       ├── create-noticia.dto.ts
│   │       ├── update-noticia.dto.ts
│   │       ├── list-noticia.dto.ts               # Query params de paginação/filtro
│   │       ├── noticia-response.dto.ts           # Whitelist dos campos de saída
│   │       └── find-all-noticias-response.dto.ts # Envelope { data, metadata }
│   └── prisma/                   # Camada de acesso a dados
│       ├── prisma.module.ts      # Módulo Prisma (DI)
│       └── prisma.service.ts     # Serviço singleton Prisma
├── prisma/                       # Configuração do ORM
│   ├── schema.prisma             # Definição do modelo de dados
│   └── migrations/               # Histórico de alterações no BD
├── generated/                    # Código gerado automaticamente
│   └── prisma/                   # Cliente Prisma gerado
├── test/                         # Testes automatizados
│   ├── jest-e2e.json             # Configuração Jest para E2E
│   └── noticia.e2e-spec.ts       # Testes BDD do módulo de notícias
├── docker-compose.yml            # Orquestração de containers
├── Dockerfile                    # Imagem da aplicação
├── package.json                  # Dependências e scripts
└── tsconfig.json                 # Configuração TypeScript
```

### Justificativas Arquiteturais

#### 1. **Modularização com Feature Modules (Noticia)**
- Cada domínio (ex: Noticia) é um módulo isolado e reutilizável
- Facilita escalabilidade: adicionar novos módulos (ex: Users, Comments) sem afetar código existente
- Padrão **SOLID**: cada módulo tem responsabilidade única

#### 2. **Separação de Camadas**
- **Controller**: Orquestra requisições HTTP (roteamento, validação automática com DTOs)
- **Service**: Contém lógica de negócios, independente de HTTP
- **Prisma Service**: Abstrai acesso ao banco, centraliza conexão
- Permite fácil teste unitário (mock de dependências)
- Compatível com múltiplas interfaces (REST, GraphQL, gRPC no futuro)

#### 3. **DTOs para Validação**
- Garante que apenas dados válidos entrem na aplicação
- Decoradores `@IsString()`, `@IsNotEmpty()` (class-validator)
- Respostas HTTP mais seguras (evita exposição de campos internos)

#### 4. **Prisma para ORM**
- **Migrations versionadas**: histórico rastreável de mudanças no BD
- **Type-safe**: geração automática de tipos TypeScript
- **Escalabilidade**: suporta múltiplos bancos (PostgreSQL, MySQL, SQLite, etc)

#### 5. **Docker & Docker Compose**
- Ambiente consistente entre desenvolvimento e produção
- Fácil onboarding: `docker compose up` em qualquer máquina
- Isolamento de dependências

---

## 🚀 Preparação para Escalar

### Padrões Implementados para Crescimento

#### 1. **Injeção de Dependências (NestJS DI)**
```typescript
// Service pode ser injetado em qualquer controller ou outro service
constructor(private readonly noticias: NoticiasService) {}
```
- Facilita mock em testes
- Permite trocar implementações sem alterar código consumidor
- Suporta múltiplas instâncias ou singletons

#### 2. **Separação de Responsabilidades**
- **Prisma Service**: centraliza conexão e queries
- **Noticia Service**: lógica de negócios (filtros, paginação, validações)
- **Controller**: apenas mapeia HTTP para service

**Benefício**: adicionar cache, fila ou novo provider de dados exige mudança em apenas 1 arquivo.

#### 3. **Migrações Versionadas**
```bash
npx prisma migrate dev --name add_campo_novo
```
- Histórico completo de mudanças
- Rollback seguro em caso de erro
- Sincronização automática em múltiplos ambientes

#### 4. **Variáveis de Ambiente**
- Configuração externalizável via `.env`
- Diferentes configs para dev, test, staging, produção
- Segredo centralizado (banco, URLs, etc)

#### 5. **Estrutura Pronta para Novos Domínios**
Adicionar novo recurso (ex: Comentários) é replicar o padrão:
```
src/comentario/
├── comentario.module.ts
├── comentario.controller.ts
├── comentario.service.ts
└── dto/
    ├── create-comentario.dto.ts
    └── update-comentario.dto.ts
```
Depois importar o módulo no `app.module.ts`.

#### 6. **Testes Estruturados**
- Testes E2E com BD real: validação de comportamentos críticos
- Fácil adicionar testes unitários por service
- Cobertura de casos edge (payload inválido, campos faltantes)

#### 7. **Health Checks e Logs**
Facilmente extensível em `app.controller.ts`:
```typescript
@Get('/health')
health() { return { status: 'ok' }; }
```

#### 8. **Suporte a Múltiplas Instâncias**
- Docker Compose pronto para escalar API horizontalmente
- Pool de conexões Prisma gerencia múltiplas conexões ao BD
- Stateless quanto a sessões; **exceção**: o cache de listagem (item 9) hoje vive em memória por instância — ao escalar horizontalmente, cada instância teria seu próprio cache, não compartilhado. Trocar o store por Redis resolve isso sem mudar a lógica do service

#### 9. **Caching e Performance** ✅ Implementado
- `@nestjs/cache-manager` registrado globalmente em `app.module.ts` (store em memória, TTL de 30s)
- `NoticiaService.findAll` cacheia o resultado por combinação de `page` + `limit` + `titulo` + `descricao` — cada combinação de filtros tem sua própria chave
- Cache é invalidado (`cache.clear()`) em qualquer `create`, `update` ou `remove`, para nunca servir uma listagem desatualizada
- Logs de `cache HIT`/`cache MISS` com tempo de resposta em ms (`docker compose logs -f api`), úteis para visualizar o ganho de performance
- Próximo passo natural para produção: trocar o store em memória por Redis (`@keyv/redis`) para cache compartilhado entre instâncias

#### 10. **Monitoramento e Observabilidade**
Infraestrutura preparada para:
- Logging estruturado (winston, pino)
- Métricas (Prometheus)
- Traces distribuídos (Jaeger)
- Health checks por componente

---

## 🔧 Configuração

### Variáveis de Ambiente

Copie o arquivo de exemplo:
```bash
cp .env.example .env
```

Configure as seguintes variáveis:

```env
# Banco de Dados PostgreSQL
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/news

# Servidor
PORT=3000
NODE_ENV=development
```

**Nota**: Em Docker Compose, use `db` como hostname (não `localhost`).

**Nota sobre cache**: o cache de listagem (item 9) usa store em memória e TTL fixo (30s), configurado direto em `app.module.ts` — não depende de variável de ambiente nem de Redis rodando. Se um dia trocar por Redis, aí sim entraria uma `REDIS_URL`.

### Estrutura do Banco de Dados

A tabela `Noticia` (definida em `prisma/schema.prisma`):

```sql
CREATE TABLE "Noticia" (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 📡 Endpoints Disponíveis

### Notícias

| Método | Endpoint | Descrição | Status |
|--------|----------|-----------|--------|
| `GET` | `/noticias` | Listar notícias (paginado, com filtro e cache) | ✅ |
| `POST` | `/noticias` | Criar nova notícia | ✅ |
| `GET` | `/noticias/:id` | Obter notícia por ID | ✅ |
| `PATCH` | `/noticias/:id` | Atualizar notícia | ✅ |
| `DELETE` | `/noticias/:id` | Deletar notícia | ✅ |

### Exemplos de Requisições

#### Criar Notícia
```bash
curl -X POST http://localhost:3000/noticias \
  -H "Content-Type: application/json" \
  -d '{
    "titulo": "Título da Notícia",
    "descricao": "Descrição detalhada da notícia"
  }'
```

**Resposta (201 Created)**:
```json
{
  "id": 1,
  "titulo": "Título da Notícia",
  "descricao": "Descrição detalhada da notícia",
  "createdAt": "2026-08-15T10:30:00Z",
  "updatedAt": "2026-08-15T10:30:00Z"
}
```

#### Listar Notícias com Paginação e Filtro

| Query param | Tipo | Padrão | Descrição |
|---|---|---|---|
| `page` | number | `1` | página atual (mínimo 1) |
| `limit` | number | `10` | itens por página (1 a 100) |
| `titulo` | string | - | filtro parcial, case-insensitive |
| `descricao` | string | - | filtro parcial, case-insensitive |

```bash
curl "http://localhost:3000/noticias?page=1&limit=10&titulo=backend"
```

**Resposta (200 OK)**:
```json
{
  "data": [
    {
      "id": 1,
      "titulo": "Título da Notícia",
      "descricao": "Descrição detalhada da notícia",
      "createdAt": "2026-08-15T10:30:00Z",
      "updatedAt": "2026-08-15T10:30:00Z"
    }
  ],
  "metadata": {
    "total": 42,
    "limit": 10,
    "page": 1,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

O resultado dessa consulta é cacheado por 30s (chave = combinação de `page`+`limit`+`titulo`+`descricao`). Qualquer `POST`/`PATCH`/`DELETE` invalida o cache imediatamente. Para acompanhar `cache HIT`/`cache MISS` e o tempo de resposta de cada chamada:
```bash
docker compose logs -f api
```

#### Atualizar Notícia
```bash
curl -X PATCH http://localhost:3000/noticias/1 \
  -H "Content-Type: application/json" \
  -d '{ "titulo": "Novo Título" }'
```

#### Deletar Notícia
```bash
curl -X DELETE http://localhost:3000/noticias/1
```

### Códigos HTTP Semânticos

| Código | Significado |
|--------|-------------|
| `200 OK` | Requisição bem-sucedida |
| `201 Created` | Recurso criado com sucesso |
| `400 Bad Request` | Validação falhou (payload inválido) |
| `404 Not Found` | Recurso não encontrado |
| `500 Internal Server Error` | Erro no servidor |

---

## 📖 Como Executar

### ✅ Opção 1: Via Docker Compose (Recomendado)

**Requisitos**: Docker e Docker Compose instalados.

Sobe a API e o banco Postgres juntos, orquestrados pelo Docker Compose.

```bash
docker compose up --build
```

**Saída esperada**:
- API disponível em `http://localhost:3000`
- PostgreSQL disponível em `localhost:5432`
- Credenciais: usuário `postgres`, senha `postgres`, banco `news`
- Migrations aplicadas automaticamente

**Comandos úteis**:

```bash
# Ver logs em tempo real
docker compose logs -f

# Derrubar containers (dados persistem no volume)
docker compose down

# Remover também dados do banco (limpar tudo)
docker compose down -v

# Reiniciar apenas a API
docker compose restart api
```

### 🏃 Opção 2: Execução Local (Desenvolvimento)

**Requisitos**:
- Node.js 22+
- PostgreSQL 15+ (ou suba via Docker isoladamente)
- npm ou yarn

#### Passo 1: Instalar Dependências

```bash
npm install
```

#### Passo 2: Configurar Variáveis de Ambiente

```bash
cp .env.example .env
```

Edite `.env` se necessário (geralmente o padrão funciona com Docker local):
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/news
PORT=3000
NODE_ENV=development
```

#### Passo 3: Suba o Banco de Dados

Apenas o banco em Docker (mantém sua máquina limpa):

```bash
docker compose up -d db
```

#### Passo 4: Preparar o Prisma

Gere o cliente Prisma e aplique migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

Ou, se em desenvolvimento com migrations novas:

```bash
npx prisma migrate dev
```

#### Passo 5: Iniciar a Aplicação

```bash
# Modo desenvolvimento (com hot-reload)
npm run start:dev

# Ou modo produção
npm run build
npm run start
```

A API estará disponível em `http://localhost:3000`.

---

## 🧪 Testes Automatizados

### Testes Unitários e de Integração

```bash
npm run test
```

Executa testes com Jest. Cria BD temporário em SQLite.

### Testes End-to-End (BDD)

```bash
npm run test:e2e
```

**Requisitos**:
- PostgreSQL acessível (via Docker: `docker compose up -d db`)
- Migrations aplicadas: `npx prisma migrate deploy`

**O que é testado** (`test/noticia.e2e-spec.ts`):

Os testes seguem o padrão **Given-When-Then** (BDD):

1. **Cenário 1**: Criar notícia com payload válido
   - Esperado: Status 201, notícia persistida no BD
   - Dados retornados incluem `id`, `createdAt`, `updatedAt`

2. **Cenário 2**: Criar notícia sem campo `titulo`
   - Esperado: Status 400, mensagem de validação
   - Comportamento: Valida DTOs automaticamente

3. **Cenário 3**: Criar notícia com campo não permitido
   - Esperado: Status 400, campo ignorado ou erro
   - Comportamento: Proteção contra over-posting

### Cobertura de Testes

```bash
npm run test:cov
```

Gera relatório de cobertura em `coverage/`:
- Linhas cobertas
- Branches testados
- Funções exercitadas

---

## 🐛 Troubleshooting

### Erro: `ECONNREFUSED 127.0.0.1:5432`
PostgreSQL não está rodando.

**Solução**:
```bash
docker compose up -d db
npx prisma migrate deploy
```

### Erro: `Migration already applied`
Migrations foram executadas múltiplas vezes.

**Solução**:
```bash
npx prisma migrate resolve --rolled-back 20260815170038_init
npx prisma migrate deploy
```

### Erro: `Port 3000 already in use`
Outra aplicação usa a porta 3000.

**Solução**:
```bash
# Matar processo na porta 3000
lsof -i :3000
kill -9 <PID>

# Ou usar porta diferente
PORT=3001 npm run start:dev
```

### Erro: `Module not found: @prisma/client`
Prisma não foi gerado.

**Solução**:
```bash
npx prisma generate
```

### Container API não consegue conectar ao BD
Erro em Docker Compose com hostname.

**Solução**: Usar `db` como hostname (não `localhost`):
```env
DATABASE_URL=postgresql://postgres:postgres@db:5432/news
```

---

## 📊 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run start` | Inicia em produção |
| `npm run start:dev` | Inicia com hot-reload (desenvolvimento) |
| `npm run build` | Compila TypeScript para JavaScript |
| `npm run test` | Executa testes unitários |
| `npm run test:e2e` | Executa testes end-to-end |
| `npm run test:cov` | Executa testes com cobertura |
| `npm run lint` | Valida código com ESLint |

---

## 🔮 Próximos Passos (Roadmap)

### Curto Prazo
- [ ] Adicionar autenticação JWT
- [ ] Implementar rate limiting
- [ ] Adicionar logging estruturado
- [ ] Documentação Swagger/OpenAPI

### Médio Prazo
- [x] Caching da listagem de notícias (em memória, com invalidação em escritas)
- [ ] Trocar store do cache por Redis (cache compartilhado entre instâncias)
- [ ] Fila de processamento assíncrono
- [ ] Monitoramento com Prometheus
- [ ] CI/CD com GitHub Actions

### Longo Prazo
- [ ] Microserviços (Comentários, Usuários)
- [ ] GraphQL como alternativa a REST
- [ ] Event sourcing
- [ ] Multitenancy

---

## 📝 Autor

Prova técnica desenvolvida com foco em:
- ✅ Qualidade de código
- ✅ Boas práticas de arquitetura
- ✅ Escalabilidade e manutenibilidade
- ✅ Testes automatizados
- ✅ Documentação clara