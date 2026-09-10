# Relatório de Processo — CiviSense Joinville

## Fontes e ferramentas extra-aula

- repositório do trabalho final fornecido pelo professor;
- documentação oficial do Flask, Jinja2, SQLite e Werkzeug;
- documentação da MDN para `fetch()`, `<dialog>`, Service Worker e Web App Manifest;
- documentação do Leaflet para mapa e marcadores;
- documentação da Open-Meteo para a integração climática;
- recomendações WCAG/W3C sobre semântica, contraste, foco e formulários;
- Docker Docs para empacotamento e healthcheck;

## Dificuldades encontradas

### Atualização assíncrona sem framework frontend

Mapa, filtros, indicadores e lista precisam representar o mesmo recorte. A solução foi manter um estado pequeno no JavaScript Vanilla, concentrar as chamadas em `api.js` e renderizar a interface com criação explícita de elementos DOM, sem inserir conteúdo do usuário por `innerHTML`.

### Segurança do CRUD

Além de SQL parametrizado, foi necessário combinar sessão, hash de senha, autorização por perfil e CSRF. As rotas públicas ficaram somente para leitura; criação exige login e edição/exclusão exigem administrador.

### Banco reproduzível

O avaliador precisa iniciar o projeto rapidamente. O `schema.sql` cria tabelas e índices, enquanto `seed.py` inclui referências, contas e ocorrências de demonstração de forma idempotente.

### Relatório offline

O arquivo exportado não pode depender do servidor. A rota gera um HTML com CSS, dados e JavaScript embutidos, permitindo busca e filtro de status localmente.

### Integração externa resiliente

A Open-Meteo pode ficar lenta ou indisponível. A chamada usa timeout, cache curto em memória e resposta HTTP 502 controlada; a indisponibilidade do clima não impede o restante da página.

## Verificação final

- revisão realizada em 10/09/2026;
- 28 testes automatizados aprovados e 84% de cobertura do backend;
- 23 verificações E2E, incluindo login, filtros, cadastro, exportação, histórico, moderação, exclusão e logout;
- zero violações automáticas WCAG A/AA no axe nas páginas inicial, login, offline, erro 404, administração e diálogo de edição;
- interface conferida em 375, 768 e 1280 pixels, sem transbordamento horizontal;
- service worker com página offline pública, sem armazenar páginas de sessão;
- relatório baixado testado como arquivo local, com busca e filtro de status;
- resultados, correções e limitações registrados em [docs/REVISAO.md](./docs/REVISAO.md).

## Autoavaliação

### O que compreendi bem

- ciclo completo entre formulário, API, regra de negócio e banco;
- relacionamentos e chaves estrangeiras no SQLite;
- consultas parametrizadas e separação por Repository/Service;
- sessões, hash de senha, CSRF e permissões;
- consumo assíncrono de API com `fetch()`;
- testes isolados com banco temporário.

### O que ainda preciso melhorar

- implantação persistente e monitoramento em ambiente público;
- testes de interface mais amplos em navegadores diferentes;
- estratégias de migração de schema para aplicações que já possuem dados reais;
- colaboração contínua com múltiplos integrantes e revisão formal de pull requests.

## Sugestões e avaliação do curso

O trabalho integra bem banco, backend e frontend e obriga a transformar exercícios isolados em um produto executável. Seria útil reservar uma aula para demonstrar um fluxo completo de pull request com review e outra para comparar o servidor de desenvolvimento do Flask com um servidor WSGI de produção.
