# CiviSense Joinville

[![CI](https://github.com/jjarins/civisense-joinville/actions/workflows/ci.yml/badge.svg)](https://github.com/jjarins/civisense-joinville/actions/workflows/ci.yml)

Aplicação web acadêmica para registrar, localizar e acompanhar ocorrências urbanas e climáticas em Joinville. O projeto centraliza relatos que normalmente se perdem em grupos de mensagens e mantém um histórico consultável por bairro, categoria, gravidade e situação.

> O CiviSense é independente e não representa a Prefeitura de Joinville ou a Defesa Civil. Os registros iniciais são fictícios. Em emergências, ligue 199 ou 193.

## Funcionalidades

- cadastro, consulta, edição e exclusão de ocorrências;
- autenticação com sessão, senha com hash e perfis `citizen`/`admin`;
- mapa interativo e seleção aproximada de coordenadas;
- filtros combinados consumindo API REST JSON com `fetch()`;
- indicadores e rankings calculados a partir do recorte atual;
- histórico de mudança de status;
- contexto climático de Joinville consultado na API Open-Meteo;
- relatório HTML standalone, pesquisável e funcional sem servidor;
- PWA instalável com manifesto, service worker e página offline;
- painel administrativo otimizado para computador e interface responsiva para celular.

## Tecnologias e justificativas

| Tecnologia | Uso no projeto |
| --- | --- |
| Python 3.12 + Flask | backend, rotas, sessões, API REST e páginas de erro |
| Jinja2 | geração dos documentos HTML no servidor |
| SQLite | persistência relacional simples e reproduzível |
| HTML semântico + CSS Grid | interface acessível e responsiva sem framework frontend |
| JavaScript Vanilla | `fetch()`, filtros, formulários, PWA e atualização da interface |
| Leaflet | biblioteca pequena para o mapa interativo; não substitui o JS Vanilla da aplicação |
| Requests | consumo servidor-servidor da API externa Open-Meteo |
| Pytest + Coverage | testes de regras, autenticação, CRUD, segurança e integração |
| Waitress | servidor WSGI de produção compatível com Windows e Linux |

Não são utilizados React, Vue, Angular, TypeScript ou outro framework frontend.

## Instalação e execução

Requisitos: Python 3.12 ou superior e Git.

```bash
git clone https://github.com/jjarins/civisense-joinville.git
cd civisense-joinville
python -m venv .venv
```

Ative o ambiente virtual:

```powershell
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

```bash
# Linux ou macOS
source .venv/bin/activate
```

Instale, prepare os dados e execute:

```bash
pip install -r requirements.txt
python seed.py
flask --app run.py run --debug
```

Acesse [http://127.0.0.1:5000](http://127.0.0.1:5000).

O schema também pode ser criado separadamente com:

```bash
flask --app run.py init-db
```

## Credenciais de demonstração

| Perfil | E-mail | Senha | Permissões |
| --- | --- | --- | --- |
| Administrador | `admin@civisense.local` | `CiviSense2026!` | criar, consultar, editar e excluir |
| Morador | `morador@civisense.local` | `Morador2026!` | consultar e criar ocorrências |

As senhas acima existem somente para avaliação local e são armazenadas no banco com hash gerado pelo Werkzeug.

## Testes

```bash
pytest -q
coverage run -m pytest
coverage report -m
```

Os testes cobrem autenticação, permissões, CSRF, validações, chaves estrangeiras, tentativa de SQL Injection, CRUD, histórico, exportação offline, headers de segurança, limite de payload, páginas de erro e integração externa simulada.

Resultado da verificação final: 16/16 testes, 82% de cobertura, zero erros HTML no W3C, zero violações automáticas no axe e Lighthouse mobile com 98 em desempenho e 100 em acessibilidade, boas práticas e SEO.

## Docker — bônus

```bash
docker build -t civisense-joinville .
docker run --rm -p 5000:5000 -v civisense-data:/app/data civisense-joinville
```

O container executa o seed de forma idempotente, usa Waitress, roda como usuário sem privilégios e inclui `HEALTHCHECK`.

## API REST

| Método | Rota | Autorização | Finalidade |
| --- | --- | --- | --- |
| `GET` | `/api/health` | pública | verificar aplicação e banco |
| `GET` | `/api/references` | pública | listar categorias e bairros |
| `GET` | `/api/occurrences` | pública | listar e filtrar ocorrências |
| `GET` | `/api/occurrences/<id>` | pública | consultar detalhes e histórico |
| `POST` | `/api/occurrences` | usuário autenticado | criar ocorrência |
| `PUT` | `/api/occurrences/<id>` | administrador | editar e alterar status |
| `DELETE` | `/api/occurrences/<id>` | administrador | excluir ocorrência |
| `GET` | `/api/weather` | pública | obter clima atual via Open-Meteo |

Filtros disponíveis: `search`, `category`, `neighborhood`, `severity`, `status`, `start_date` e `end_date`.

## Arquitetura e padrões

![Fluxo didático da arquitetura](./docs/arquitetura.svg)

- **Application Factory:** `create_app()` monta e configura a aplicação conforme o ambiente.
- **Blueprint:** separa autenticação, API e páginas HTML.
- **Repository:** isola todas as consultas SQL e usa parâmetros, evitando concatenação de entrada do usuário.
- **Service Layer:** concentra validação, regras de negócio, resumo e histórico fora das rotas.
- **Adapter:** `WeatherService` traduz a resposta da Open-Meteo para o formato interno.

## Estrutura principal

```text
civisense/
├── api.py, auth.py, views.py
├── db.py, models.py, repositories.py, services.py, weather.py
├── templates/
└── static/css e static/js
schema.sql
seed.py
tests/
docs/
```

## Segurança

- SQL parametrizado e chaves estrangeiras ativas;
- senha com hash e sessão `HttpOnly`/`SameSite=Lax`;
- token CSRF nas operações de escrita;
- limite de 64 KB por requisição e campo honeypot;
- validação no navegador, na camada de serviço e no schema;
- Content Security Policy, `X-Frame-Options`, `nosniff` e política de permissões;
- controle de acesso por perfil para atualização e exclusão.

## Documentação acadêmica

- [Pré-projeto](./docs/pre_projeto.md)
- [Relatório de processo](./RELATORIO.md)
- [Página estática para GitHub Pages](https://jjarins.github.io/civisense-joinville/)
- [Apresentação do projeto](./docs/apresentacao-civisense.pptx)
- [Roteiro do pitch](./docs/roteiro_pitch.md)

## Equipe

| Integrante | GitHub | Responsabilidades |
| --- | --- | --- |
| João Pedro Budal Arins | [jjarins](https://github.com/jjarins) | banco, backend, API, frontend, testes e documentação |

## Licença

[MIT](./LICENSE) © 2026 João Pedro Budal Arins.
