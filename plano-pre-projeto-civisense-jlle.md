# Plano de Implementação do Pré-Projeto

> Documento inicial preservado como histórico. O escopo e a stack da entrega final estão em [docs/pre_projeto.md](docs/pre_projeto.md) e [README.md](README.md). As tecnologias e etapas futuras descritas abaixo não representam a aplicação Flask entregue.

# CiviSense Joinville

## 1. Visão geral

O **CiviSense Joinville** será uma plataforma pública de inteligência urbana voltada ao registro, monitoramento e análise de problemas urbanos em Joinville, com foco especial em enchentes, alagamentos e infraestrutura viária.

A proposta une duas frentes em um único sistema:

- **CityFix:** registro colaborativo de problemas urbanos, como buracos, iluminação pública defeituosa, calçadas danificadas, lixo irregular, sinalização ruim e vias bloqueadas.
- **StormOps:** acompanhamento de ocorrências climáticas urbanas, como alagamentos, ruas interditadas, pontos críticos de enchente e alertas por região.

O objetivo inicial do repositório público é conter apenas o **pré-projeto**, com documentação organizada, escopo definido, modelagem conceitual inicial e plano de evolução. O código-fonte completo será desenvolvido em uma etapa posterior.

## 2. Problema

Joinville possui recorrência de alagamentos, enchentes e problemas urbanos que afetam diretamente a mobilidade, a segurança e a rotina dos moradores. Muitas informações sobre ruas bloqueadas, buracos, regiões alagadas ou infraestrutura danificada ficam espalhadas em redes sociais, grupos de mensagens ou relatos informais.

Essa fragmentação dificulta:

- A identificação rápida de áreas críticas.
- A priorização de ações públicas.
- A consulta histórica de problemas recorrentes.
- A tomada de decisão por moradores antes de se deslocarem pela cidade.
- A visualização integrada entre clima, infraestrutura e mobilidade urbana.

## 3. Proposta de solução

Criar uma aplicação web chamada **CiviSense Joinville**, onde usuários poderão registrar ocorrências urbanas e climáticas em um mapa interativo. O sistema organizará os registros por tipo, localização, gravidade, status e data, permitindo consulta pública e geração de relatórios.

Na primeira versão, a plataforma será pensada como um sistema de registro e visualização. Em versões futuras, poderá evoluir para uma solução com alertas em tempo real, integração com APIs climáticas, painel administrativo e análise preditiva de risco.

## 4. Objetivos

### 4.1 Objetivo geral

Desenvolver o pré-projeto de uma plataforma web colaborativa para mapeamento, acompanhamento e análise de problemas urbanos e ocorrências climáticas em Joinville.

### 4.2 Objetivos específicos

- Definir o escopo inicial do sistema.
- Documentar os principais tipos de usuários.
- Levantar funcionalidades essenciais para o MVP.
- Criar uma modelagem inicial do banco de dados.
- Planejar a estrutura de um repositório público no GitHub.
- Organizar um cronograma de desenvolvimento futuro.
- Definir critérios mínimos para validação do projeto.

## 5. Público-alvo

O sistema será pensado para:

- Moradores de Joinville.
- Estudantes e pesquisadores interessados em dados urbanos.
- Motoristas e trabalhadores que dependem de deslocamento diário.
- Defesa Civil, prefeitura ou órgãos públicos, em uma possível evolução futura.
- Comunidades locais que desejam reportar problemas recorrentes.

## 6. Escopo inicial do pré-projeto

Nesta fase, o repositório público deverá conter somente documentação. Não será necessário implementar o sistema completo ainda.

### Incluído nesta etapa

- Documento de visão do projeto.
- Descrição do problema e justificativa.
- Levantamento de funcionalidades.
- Modelagem inicial das entidades.
- Requisitos funcionais e não funcionais.
- Planejamento do MVP.
- Estrutura inicial do repositório.
- Roadmap de implementação.

### Fora do escopo nesta etapa

- Desenvolvimento completo da aplicação.
- Autenticação real de usuários.
- Integração com APIs externas.
- Hospedagem em produção.
- Painel administrativo funcional.
- Aplicativo mobile nativo.
- Coleta automática de dados em tempo real.

## 7. Nome do projeto

### Nome recomendado

**CiviSense Joinville**

### Justificativa do nome

O nome une as ideias de cidadania, cidade inteligente e sensoriamento urbano. Ele é mais forte que nomes puramente descritivos, pois comunica que o projeto não é apenas um mural de reclamações, mas uma plataforma de leitura inteligente da cidade.

### Alternativas

- UrbanWatch Joinville
- AlertaJlle
- CidadeViva Jlle
- StormFix Joinville
- Radar Urbano Joinville

## 8. Funcionalidades previstas para o MVP

### 8.1 Cadastro de ocorrências

Usuários poderão registrar problemas urbanos informando:

- Tipo da ocorrência.
- Descrição.
- Localização aproximada.
- Bairro.
- Gravidade.
- Data e hora.
- Foto opcional.

### 8.2 Categorias de ocorrência

As ocorrências poderão ser classificadas em categorias como:

- Alagamento.
- Enchente.
- Buraco na via.
- Via interditada.
- Iluminação pública.
- Calçada danificada.
- Lixo irregular.
- Sinalização danificada.
- Queda de árvore.
- Outro problema urbano.

### 8.3 Mapa de ocorrências

O sistema deverá exibir um mapa com marcadores por tipo de ocorrência. Cada marcador poderá abrir um resumo com as principais informações do registro.

### 8.4 Nível de gravidade

Cada ocorrência poderá receber um nível de gravidade:

- Baixa.
- Média.
- Alta.
- Crítica.

Isso permitirá filtrar problemas mais urgentes.

### 8.5 Status da ocorrência

Cada registro poderá ter um status:

- Aberta.
- Em análise.
- Em andamento.
- Resolvida.
- Arquivada.

### 8.6 Filtros de busca

O usuário poderá filtrar ocorrências por:

- Bairro.
- Categoria.
- Gravidade.
- Status.
- Período.
- Tipo climático ou urbano.

### 8.7 Painel de resumo

O sistema poderá exibir métricas simples:

- Total de ocorrências abertas.
- Bairros com mais registros.
- Categorias mais frequentes.
- Ocorrências críticas.
- Problemas resolvidos.
- Histórico por mês.

### 8.8 Área administrativa futura

Em uma etapa posterior, poderá existir um painel para moderação e gestão dos registros, permitindo validar denúncias, alterar status e gerar relatórios.

## 9. Diferencial do projeto

O diferencial está em juntar duas dores reais:

1. Problemas urbanos do dia a dia.
2. Risco climático e enchentes.

Essa união cria uma plataforma mais útil do que um simples sistema de reclamações. O sistema pode mostrar, por exemplo, que uma rua com buracos também fica alagada com frequência, ou que determinado bairro concentra registros críticos em períodos de chuva.

Na prática, o sistema pode evoluir para uma ferramenta de apoio à decisão urbana.

## 10. Requisitos funcionais

| Código | Requisito |
|---|---|
| RF01 | O sistema deve permitir o cadastro de ocorrências urbanas. |
| RF02 | O sistema deve permitir classificar ocorrências por categoria. |
| RF03 | O sistema deve permitir informar bairro e localização. |
| RF04 | O sistema deve exibir ocorrências em um mapa. |
| RF05 | O sistema deve permitir filtrar ocorrências por categoria, bairro, gravidade e status. |
| RF06 | O sistema deve permitir consultar detalhes de uma ocorrência. |
| RF07 | O sistema deve permitir alterar o status de uma ocorrência em versões futuras. |
| RF08 | O sistema deve exibir um painel com estatísticas gerais. |
| RF09 | O sistema deve permitir diferenciar ocorrências urbanas e climáticas. |
| RF10 | O sistema deve manter histórico das ocorrências registradas. |

## 11. Requisitos não funcionais

| Código | Requisito |
|---|---|
| RNF01 | A interface deve ser responsiva para desktop e celular. |
| RNF02 | O sistema deve priorizar clareza visual e facilidade de uso. |
| RNF03 | Os dados devem ser organizados em banco relacional. |
| RNF04 | A aplicação deve permitir evolução futura para autenticação. |
| RNF05 | O repositório deve conter documentação clara e pública. |
| RNF06 | O projeto deve evitar exposição de dados pessoais sensíveis. |
| RNF07 | A estrutura deve facilitar manutenção e expansão. |
| RNF08 | O sistema deve permitir consultas eficientes por bairro, categoria e status. |

## 12. Modelagem inicial do banco de dados

### 12.1 Entidades principais

#### Usuario

Representa um usuário que registra ou administra ocorrências.

Campos previstos:

- id
- nome
- email
- tipo_usuario
- data_criacao

#### Ocorrencia

Representa um problema urbano ou climático registrado no sistema.

Campos previstos:

- id
- titulo
- descricao
- categoria_id
- bairro_id
- usuario_id
- gravidade
- status
- latitude
- longitude
- data_ocorrencia
- data_criacao
- data_atualizacao

#### Categoria

Classifica o tipo de ocorrência.

Campos previstos:

- id
- nome
- tipo
- descricao

O campo `tipo` pode indicar se a categoria é urbana, climática ou mista.

#### Bairro

Representa os bairros de Joinville.

Campos previstos:

- id
- nome
- zona

#### MidiaOcorrencia

Armazena fotos ou anexos vinculados a uma ocorrência.

Campos previstos:

- id
- ocorrencia_id
- url_arquivo
- tipo_arquivo
- data_upload

#### HistoricoStatus

Registra mudanças no status da ocorrência.

Campos previstos:

- id
- ocorrencia_id
- status_anterior
- status_novo
- usuario_id
- data_alteracao
- observacao

#### AlertaClimatico

Representa alertas de chuva, risco de alagamento ou eventos climáticos relevantes.

Campos previstos:

- id
- titulo
- descricao
- bairro_id
- nivel_risco
- data_inicio
- data_fim
- fonte

## 13. Relacionamentos iniciais

| Relação | Descrição |
|---|---|
| Usuario 1:N Ocorrencia | Um usuário pode registrar várias ocorrências. |
| Categoria 1:N Ocorrencia | Uma categoria pode estar associada a várias ocorrências. |
| Bairro 1:N Ocorrencia | Um bairro pode possuir várias ocorrências. |
| Ocorrencia 1:N MidiaOcorrencia | Uma ocorrência pode ter várias mídias. |
| Ocorrencia 1:N HistoricoStatus | Uma ocorrência pode ter várias alterações de status. |
| Bairro 1:N AlertaClimatico | Um bairro pode receber vários alertas climáticos. |

## 14. Sugestão de tecnologias futuras

### Front-end

- Next.js
- React
- TypeScript
- Tailwind CSS
- Biblioteca de mapas como Leaflet ou Mapbox

### Back-end e banco de dados

- Supabase
- PostgreSQL
- Row Level Security em etapa futura
- Storage para imagens das ocorrências

### Hospedagem

- Vercel para o front-end.
- Supabase para banco de dados, autenticação e storage.

## 15. Estrutura recomendada do repositório público

Como a primeira etapa terá apenas o pré-projeto, o repositório pode começar simples e organizado:

```text
civisense-joinville/
├── README.md
├── docs/
│   ├── 01-visao-geral.md
│   ├── 02-problema-e-justificativa.md
│   ├── 03-requisitos.md
│   ├── 04-modelagem-inicial.md
│   ├── 05-roadmap.md
│   └── 06-referencias.md
├── assets/
│   └── .gitkeep
└── LICENSE
```

## 16. Conteúdo recomendado para o README inicial

O `README.md` deve ser direto e apresentar o projeto com clareza:

```md
# CiviSense Joinville

Plataforma colaborativa para mapeamento de problemas urbanos, alagamentos, enchentes e riscos de mobilidade em Joinville.

## Status

Pré-projeto em desenvolvimento.

## Objetivo

Criar uma aplicação web para registrar, visualizar e analisar ocorrências urbanas e climáticas em Joinville, auxiliando moradores e gestores na identificação de áreas críticas.

## Escopo inicial

Nesta fase, o repositório contém apenas documentação do pré-projeto, incluindo problema, justificativa, requisitos, modelagem inicial e roadmap.

## Principais módulos planejados

- Registro de ocorrências urbanas.
- Registro de ocorrências climáticas.
- Mapa de ocorrências.
- Filtros por bairro, categoria, gravidade e status.
- Painel de estatísticas.
- Histórico de ocorrências.

## Tecnologias previstas

- Next.js
- React
- TypeScript
- PostgreSQL
- Supabase
- Leaflet ou Mapbox

## Licença

Este projeto está sob a licença MIT.
```

## 17. Etapas para criação do repositório público

### Etapa 1: Criar o repositório no GitHub

Nome recomendado:

```text
civisense-joinville
```

Configurações:

- Visibilidade: público.
- Inicializar com README: sim.
- Adicionar `.gitignore`: opcional nesta fase.
- Licença: MIT.

### Etapa 2: Criar a estrutura de documentação

Criar os arquivos:

- `README.md`
- `docs/01-visao-geral.md`
- `docs/02-problema-e-justificativa.md`
- `docs/03-requisitos.md`
- `docs/04-modelagem-inicial.md`
- `docs/05-roadmap.md`
- `docs/06-referencias.md`

### Etapa 3: Subir apenas o pré-projeto

Nesta etapa, não subir código de aplicação. O objetivo é mostrar organização, intenção técnica e visão de produto.

### Etapa 4: Revisar a documentação

Antes de iniciar código, revisar:

- Clareza do problema.
- Coerência do escopo.
- Requisitos.
- Modelagem inicial.
- Viabilidade do MVP.
- Roadmap.

## 18. Roadmap futuro

### Fase 1: Pré-projeto

- Definição da ideia.
- Criação do repositório público.
- Documentação inicial.
- Modelagem conceitual.
- Requisitos funcionais e não funcionais.

### Fase 2: Protótipo visual

- Wireframes das telas principais.
- Fluxo de cadastro de ocorrência.
- Tela de mapa.
- Tela de detalhes.
- Painel de resumo.

### Fase 3: Banco de dados

- Criação das tabelas no PostgreSQL.
- Definição de relacionamentos.
- Inserção de dados de exemplo.
- Consultas iniciais.

### Fase 4: MVP web

- Interface com Next.js.
- Cadastro de ocorrência.
- Listagem de ocorrências.
- Mapa com marcadores.
- Filtros básicos.
- Painel de estatísticas.

### Fase 5: Evolução

- Autenticação de usuários.
- Moderação de registros.
- Upload de imagens.
- Alertas por bairro.
- Integração com dados climáticos.
- Relatórios públicos.

## 19. Telas planejadas

### Tela inicial

Apresenta resumo da plataforma, mapa principal e ocorrências recentes.

### Tela de mapa

Exibe ocorrências geolocalizadas, com filtros por categoria, bairro e gravidade.

### Tela de cadastro de ocorrência

Permite registrar um novo problema urbano ou climático.

### Tela de detalhes da ocorrência

Mostra descrição, localização, status, gravidade, data e histórico.

### Painel de estatísticas

Mostra indicadores gerais da cidade, como bairros com mais ocorrências e categorias mais frequentes.

## 20. Exemplos de uso

### Exemplo 1: Rua alagada

Um usuário identifica uma rua alagada após chuva intensa e registra uma ocorrência com categoria `Alagamento`, gravidade `Alta`, bairro e localização aproximada.

### Exemplo 2: Buraco na via

Um morador registra um buraco em uma rua movimentada, adiciona foto e define a gravidade como `Média`.

### Exemplo 3: Bairro com recorrência

Com o tempo, o sistema mostra que determinado bairro possui vários registros de alagamento e vias danificadas. Essa informação pode apoiar análises e priorizações.

## 21. Critérios de sucesso do MVP

O MVP será considerado bem-sucedido se permitir:

- Registrar uma ocorrência.
- Classificar a ocorrência por categoria.
- Associar a ocorrência a um bairro.
- Visualizar ocorrências em mapa ou listagem.
- Filtrar ocorrências por critérios básicos.
- Consultar estatísticas simples.
- Manter dados persistidos em banco relacional.

## 22. Riscos e cuidados

| Risco | Mitigação |
|---|---|
| Dados falsos ou duplicados | Criar moderação em etapa futura. |
| Exposição de dados pessoais | Evitar campos sensíveis no MVP. |
| Complexidade excessiva | Começar com documentação e MVP simples. |
| Dependência de APIs externas | Deixar integração climática para fases futuras. |
| Escopo grande demais | Separar claramente pré-projeto, protótipo e MVP. |

## 23. Estratégia para impressionar na apresentação

Para tornar o projeto mais forte academicamente, a apresentação deve destacar:

- Relevância local para Joinville.
- Uso de banco de dados relacional com múltiplas entidades.
- Potencial de análise urbana.
- Possibilidade de expansão para cidade inteligente.
- Conexão entre infraestrutura, clima e mobilidade.
- Organização profissional do repositório público.

## 24. Próxima ação recomendada

Criar o repositório público `civisense-joinville` no GitHub e subir apenas a estrutura inicial de documentação.

Depois disso, o próximo passo será transformar este planejamento em arquivos separados dentro da pasta `docs/`, mantendo o `README.md` como porta de entrada do projeto.
