# CiviSense Joinville

[![CI](https://github.com/jjarins/civisense-joinville/actions/workflows/ci.yml/badge.svg)](https://github.com/jjarins/civisense-joinville/actions/workflows/ci.yml)

Aplicação acadêmica para registrar e acompanhar ocorrências urbanas e climáticas em Joinville.

O mapa reúne registros por bairro, categoria, gravidade e situação. Também permite consultar o histórico de cada ocorrência e gerar um relatório HTML do recorte filtrado.

> O CiviSense é independente e não representa a Prefeitura de Joinville ou a Defesa Civil. Os registros iniciais são fictícios e aparecem identificados como demonstração. Em emergências, o canal indicado é o 199.

## Funcionalidades

- cadastro de ocorrências com validação no cliente e no servidor;
- seleção da localização no mapa ou pela geolocalização do navegador;
- mapa com marcadores por categoria e limites de bairros do SIMGeo;
- busca e filtros combinados;
- indicadores, ranking de bairros e evolução mensal;
- histórico de status por ocorrência;
- relatório HTML que pode ser aberto sem internet;
- tema claro e escuro, layout responsivo e navegação por teclado.

## Tecnologias

- Next.js 15, React 19 e TypeScript;
- Tailwind CSS v4;
- Leaflet e React Leaflet;
- SQLite com `better-sqlite3`;
- Zod, Vitest, Playwright e axe-core.

## Como executar

É necessário ter Node.js 20.20 ou superior.

```bash
git clone https://github.com/jjarins/civisense-joinville.git
cd civisense-joinville
npm ci
npm run dev
```

A aplicação ficará disponível em [http://localhost:3000](http://localhost:3000). O banco de demonstração é criado automaticamente em `data/civisense.db`.

Para usar um caminho diferente para o banco, copie `.env.example` para `.env.local` e altere `CIVISENSE_DATABASE_PATH`.

## Comandos úteis

```bash
npm run lint        # verifica o código
npm run typecheck   # verifica os tipos
npm run test        # executa os testes
npm run build       # gera o build de produção
npm run check       # executa todas as verificações acima
```

Depois do build, `npm start` executa o servidor standalone.

## API

| Método | Rota | Uso |
| --- | --- | --- |
| `GET` | `/api/health` | verifica a aplicação e o banco |
| `GET` | `/api/neighborhoods` | retorna os limites dos bairros |
| `GET` | `/api/occurrences` | lista ocorrências e o resumo filtrado |
| `POST` | `/api/occurrences` | registra uma ocorrência |
| `GET` | `/api/occurrences/:id` | retorna detalhes e histórico |

Os filtros aceitos são `search`, `kind`, `neighborhood`, `category`, `severity`, `status`, `startDate` e `endDate`.

## Persistência

O projeto usa SQLite e funciona melhor em um servidor com volume gravável e persistente. Em previews da Vercel, o banco é temporário; novos registros podem desaparecer quando a função reiniciar. A própria interface informa essa limitação.

Para uso público real ainda seriam necessárias autenticação, moderação, política de privacidade e uma estratégia de armazenamento permanente.

## Documentação acadêmica

O escopo, a justificativa, os objetivos e os requisitos do trabalho estão no [pré-projeto](./docs/pre_projeto.md).

## Licença

[MIT](./LICENSE) © 2026 João Pedro Budal Arins.
