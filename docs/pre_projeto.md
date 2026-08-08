# Pré-Projeto — CiviSense Joinville

## 1. Identificação da equipe

- **Projeto:** CiviSense Joinville
- **Integrante:** João Pedro Budal Arins — [@jjarins](https://github.com/jjarins)
- **Responsabilidades:** banco de dados, backend Flask, API REST, interface responsiva, testes e documentação.

## 2. Elevator pitch

> Para moradores de Joinville que encontram alagamentos e problemas urbanos sem um registro centralizado, o CiviSense é uma aplicação web que permite registrar, localizar e acompanhar ocorrências por bairro, categoria e gravidade. Diferente de relatos dispersos em grupos de mensagens, mantém um histórico pesquisável e um relatório que funciona offline.

## 3. Público-alvo e contexto

- **Quem usa:** moradores que circulam pela cidade, lideranças comunitárias e estudantes interessados em dados urbanos.
- **Situação:** consulta no computador antes de um deslocamento e registro pelo celular ao encontrar um problema.
- **Vantagem sobre planilha, papel ou WhatsApp:** centraliza localização, categoria e estado do relato; permite combinar filtros; mantém histórico; produz um arquivo compartilhável e pesquisável.

## 4. Funcionalidades principais

1. Como morador autenticado, quero cadastrar uma ocorrência com categoria, bairro, gravidade e localização para documentar o problema.
2. Como visitante, quero consultar os relatos no mapa e na lista para conhecer a situação de uma área.
3. Como visitante, quero combinar busca, bairro, categoria, gravidade, status e período para encontrar um recorte específico.
4. Como administrador, quero atualizar ou excluir relatos e manter um histórico de status para moderar os dados.
5. Como liderança comunitária, quero exportar o recorte em um HTML pesquisável e offline para apresentar em uma reunião.

## 5. Escopo negativo

- Não haverá aplicativo mobile nativo; a entrega é uma PWA web responsiva.
- Não haverá integração com sistemas da Prefeitura ou da Defesa Civil.
- Não haverá previsão de enchentes, análise preditiva ou moderação automática por IA.
- Não haverá notificações por e-mail, SMS ou push.
- A integração climática mostrará somente o contexto atual fornecido pela Open-Meteo; não substituirá alertas oficiais.
- Não haverá upload de fotos, evitando dados pessoais e aumentando o escopo de armazenamento.

## 6. Modelo de dados preliminar

```text
USUARIO (id, nome, email, senha_hash, perfil, criado_em)
CATEGORIA (id, slug, nome, cor)
BAIRRO (id, nome, latitude, longitude)
OCORRENCIA (id, titulo, descricao, categoria_id, bairro_id, gravidade,
            status, endereco, latitude, longitude, data_observada,
            usuario_id, criado_em, atualizado_em)
HISTORICO (id, ocorrencia_id, status, observacao, usuario_id, criado_em)

Relacionamentos:
- uma Categoria classifica muitas Ocorrências;
- um Bairro contém muitas Ocorrências;
- um Usuário cria muitas Ocorrências;
- uma Ocorrência possui muitos itens de Histórico.
```

## 7. Fluxo principal

1. O Flask gera a página inicial com Jinja2.
2. O JavaScript Vanilla chama a API REST usando `fetch()`.
3. A rota passa a regra para a camada de serviço.
4. O serviço valida os dados e chama o repositório.
5. O repositório executa SQL parametrizado no SQLite.
6. A resposta JSON atualiza mapa, lista e indicadores sem recarregar a página.

## 8. Wireframes

### Computador

![Wireframe para computador](./wireframe-desktop.svg)

### Celular

![Wireframe para celular](./wireframe-mobile.svg)

## 9. Stack confirmada

- [x] Flask + Jinja2
- [x] SQLite
- [x] HTML + CSS Grid + JavaScript Vanilla
- [x] GitHub com branches e pull request

Bibliotecas adicionais:

- **Leaflet:** desenha o mapa e os marcadores sem impor framework ao restante do frontend.
- **Requests:** faz a chamada servidor-servidor à Open-Meteo com timeout explícito.
- **Pytest/Coverage:** automatiza testes de regras, permissões e segurança.
- **Waitress:** executa o Flask em modo WSGI fora do servidor de desenvolvimento.

## 10. Autoavaliação de riscos

1. **Parte mais temida:** manter mapa, filtros e CRUD sincronizados sem framework frontend. A mitigação é separar o JavaScript em módulos pequenos e testar a API antes da interface.
2. **Se um membro sumir:** a equipe tem um integrante; por isso o escopo foi limitado a cinco funcionalidades, o seed permite recuperar o ambiente e os testes reduzem regressões.
3. **Caminho feliz mínimo:** login, cadastro de uma ocorrência, consulta no mapa/lista e exportação HTML offline. Mesmo sem a integração climática ou PWA, esse fluxo já entrega valor.
