# CiviSense Joinville

[![CI](https://github.com/jjarins/civisense-joinville/actions/workflows/ci.yml/badge.svg)](https://github.com/jjarins/civisense-joinville/actions/workflows/ci.yml)

Aplicação cívica colaborativa para registrar, localizar, filtrar e acompanhar ocorrências urbanas e climáticas em Joinville, Santa Catarina.

> **Transparência:** o CiviSense é um projeto acadêmico e independente. Não representa a Prefeitura de Joinville, a Defesa Civil ou outro órgão público e não substitui canais oficiais. Os 12 registros iniciais são cenários fictícios claramente identificados como demonstração.

## O que está pronto

- Cadastro completo com validação duplicada no cliente e servidor.
- Seleção da localização no mapa ou por geolocalização do navegador.
- Mapa Leaflet com marcadores por categoria e detalhe acessível em lista.
- Limites oficiais dos bairros consultados no SIMGeo, com fallback seguro.
- Busca e filtros combinados por tipo, bairro, categoria, gravidade, status e período.
- Indicadores, evolução mensal e ranking de bairros atualizados pelo recorte.
- Classificação das ocorrências como urbanas, climáticas ou mistas.
- Histórico de status por ocorrência.
- Relatório HTML autônomo, seguro e legível sem internet.
- Tema claro/escuro, interface responsiva e suporte a movimento reduzido.
- API JSON, rate limit, limite de payload e endpoint de saúde.
- SQLite com WAL, esquema e seed idempotentes.
- Build standalone, Docker e integração contínua no GitHub Actions.

## Stack

- Next.js 15, App Router, React 19 e TypeScript estrito
- Tailwind CSS v4, GSAP e Lenis
- Leaflet e React Leaflet carregados somente no cliente
- SQLite com `better-sqlite3`
- Zod para contratos compartilhados
- Vitest, Playwright e axe-core para validação

## Executar localmente

Requisitos: Node.js 20.20 ou superior e npm 10.

```bash
git clone https://github.com/jjarins/civisense-joinville.git
cd civisense-joinville
npm ci
cp .env.example .env.local
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000). O banco e os registros de demonstração são criados automaticamente em `data/civisense.db` na primeira execução.

No PowerShell, copie o arquivo de ambiente com:

```powershell
Copy-Item .env.example .env.local
```

## Variáveis de ambiente

| Variável                  | Obrigatória | Padrão                  | Uso                                                 |
| ------------------------- | ----------- | ----------------------- | --------------------------------------------------- |
| `CIVISENSE_DATABASE_PATH` | Não         | `./data/civisense.db`   | Caminho do SQLite, absoluto ou relativo ao projeto  |
| `NEXT_PUBLIC_SITE_URL`    | Não         | URL local ou da Vercel | URL usada em canonical, sitemap e metadados sociais |

Não versione `.env.local` nem bancos reais. Ambos já estão cobertos pelo `.gitignore`.

## Scripts

| Comando              | Finalidade                                                  |
| -------------------- | ----------------------------------------------------------- |
| `npm run dev`        | Servidor de desenvolvimento                                 |
| `npm run db:seed`    | Cria/verifica o banco e o seed demonstrativo                |
| `npm run lint`       | ESLint sem aceitar avisos                                   |
| `npm run typecheck`  | TypeScript estrito sem emitir arquivos                      |
| `npm run test`       | Testes unitários                                            |
| `npm run audit:a11y` | Auditoria axe da página e do cadastro com um servidor ativo |
| `npm run build`      | Build otimizado e preparação do artefato standalone         |
| `npm start`          | Executa o artefato standalone após o build                  |
| `npm run check`      | Lint, tipos, testes e build em sequência                    |

Para simular produção:

```bash
npm run build
npm start
```

## API

Todas as respostas são JSON. Ocorrências e saúde não são armazenadas em cache; a camada territorial usa cache diário e falha segura.

| Método | Rota                   | Descrição                             |
| ------ | ---------------------- | ------------------------------------- |
| `GET`  | `/api/health`          | Saúde da aplicação e do banco         |
| `GET`  | `/api/neighborhoods`   | Limites oficiais generalizados do SIMGeo |
| `GET`  | `/api/occurrences`     | Lista, filtros e resumo do recorte    |
| `POST` | `/api/occurrences`     | Cria uma ocorrência validada          |
| `GET`  | `/api/occurrences/:id` | Detalhe e histórico de uma ocorrência |

Filtros aceitos em `GET /api/occurrences`: `search`, `kind`, `neighborhood`, `category`, `severity`, `status`, `startDate` e `endDate`.

Exemplo de criação:

```json
{
  "title": "Buraco próximo à ciclovia",
  "description": "O pavimento está danificado e exige atenção de quem circula de bicicleta.",
  "category": "pothole",
  "severity": "moderate",
  "neighborhood": "Centro",
  "address": "Próximo à travessia principal",
  "latitude": -26.3044,
  "longitude": -48.8464,
  "reporterName": "",
  "happenedAt": "2026-08-07T12:30:00.000Z",
  "website": ""
}
```

## Docker

```bash
docker build -t civisense-joinville .
docker run --rm -p 3000:3000 -v civisense-data:/app/data civisense-joinville
```

O volume é obrigatório para manter os registros entre reinicializações do contêiner.

## Publicação e persistência

O projeto gera um servidor Node.js standalone. Publique-o em uma plataforma que ofereça processo persistente e volume gravável para `data/` ou defina `CIVISENSE_DATABASE_PATH` para um volume equivalente.

SQLite local não é armazenamento persistente adequado para funções serverless da Vercel. Para hospedar nessa arquitetura, migre o repositório para um banco persistente, como Postgres, antes de receber relatos reais. Não apresente uma implantação efêmera como ambiente de produção.

Um Preview da Vercel pode ser criado para demonstração:

```bash
npx vercel deploy
```

Nesse ambiente, o CiviSense usa automaticamente um SQLite temporário. Cadastro, filtros e histórico funcionam durante a demonstração, mas os registros podem desaparecer quando a função for reiniciada. A própria interface exibe esse aviso.

## Segurança, privacidade e dados

- O formulário não solicita e-mail ou telefone; o nome é opcional.
- HTML fornecido pela comunidade é tratado como texto e escapado no relatório.
- Coordenadas são limitadas ao recorte adotado para Joinville.
- Escritas têm rate limit em memória de 8 requisições por minuto e payload máximo de 32 KiB.
- Cabeçalhos restringem framing, sniffing, câmera e microfone.
- Os registros seed usam bairros reais, mas ocorrências, pontos e datas são fictícios.

Antes de abrir a plataforma para uso público, adicione autenticação/moderação, rate limit distribuído, política de privacidade e uma estratégia operacional para denúncias e remoção de conteúdo.

## Estrutura principal

```text
app/          página, metadados e Route Handlers
components/   interface, mapa, formulários e diálogos
hooks/        sincronização cliente/API
lib/          banco, repositório, schemas, tipos e relatório
scripts/      seed e preparação do artefato standalone
tests/unit/   validação, persistência e exportação segura
docs/         pré-projeto, requisitos, modelagem e decisões
```

Documentação para avaliação:

- [Pré-projeto](./docs/pre_projeto.md)
- [Requisitos e evidências](./docs/requisitos-e-validacao.md)
- [Modelagem do banco](./docs/modelagem.md)
- [Decisões técnicas](./docs/decisoes-tecnicas.md)

As decisões de produto e design estão em [`CONTEXT.md`](./CONTEXT.md), [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md), [`REFERENCES.md`](./REFERENCES.md) e [`TASKS.md`](./TASKS.md).

## Licença

[MIT](./LICENSE) © 2026 João Pedro Budal Arins.
