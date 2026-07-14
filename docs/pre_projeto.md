# Pré-Projeto — CiviSense Joinville

---

## 1. Identificação da Equipe

- **Nome do projeto:** CiviSense Joinville
- **Membros:**

| Nome                     | GitHub                                          | Responsabilidades                                                        |
| ------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------ |
| João Pedro Budal Arins   | [jjarins](https://github.com/jjarins)           | Fullstack — banco de dados, backend (Flask), frontend (HTML/CSS/JS), documentação |

---

## 2. Elevator Pitch

> Para **moradores de Joinville** que enfrentam **alagamentos recorrentes e problemas urbanos espalhados sem registro centralizado**, o **CiviSense Joinville** é uma aplicação web que permite **registrar, visualizar em mapa e acompanhar ocorrências urbanas e climáticas por bairro, categoria e gravidade**. Diferente de relatos em redes sociais e grupos de WhatsApp, nós **organizamos tudo em um banco de dados relacional com mapa interativo, filtros e painel de estatísticas, criando um histórico consultável e útil para a cidade**.

---

## 3. Público-Alvo e Contexto

- **Quem vai usar?** Moradores de Joinville que se deslocam diariamente pela cidade — motoristas, ciclistas, pedestres — e que precisam saber onde há buracos, ruas alagadas ou vias interditadas. Também estudantes e pesquisadores interessados em dados urbanos de Joinville.

- **Em que situação?** No computador de casa para consultar o mapa antes de sair, ou no celular durante o trajeto para registrar um problema que acabou de encontrar (rua alagada, buraco, árvore caída). Também em reuniões comunitárias para mostrar dados sobre problemas recorrentes no bairro.

- **Por que isso é melhor que planilha/papel/WhatsApp?** Hoje as informações sobre problemas urbanos em Joinville ficam fragmentadas em dezenas de grupos de WhatsApp, posts no Facebook e relatos verbais. Não existe histórico consultável, não há como filtrar por bairro ou gravidade, e a informação se perde em poucas horas no fluxo de mensagens. O CiviSense centraliza tudo com geolocalização, categorias padronizadas e status de acompanhamento, permitindo consultar que problemas afetam determinado bairro ao longo de meses — algo impossível com mensagens efêmeras.

---

## 4. Funcionalidades Principais

1. **Cadastrar ocorrências urbanas e climáticas** — Como morador, quero registrar um problema (buraco, alagamento, árvore caída, iluminação defeituosa etc.) informando categoria, bairro, gravidade, localização e descrição, para que fique documentado e visível para outros cidadãos.

2. **Visualizar ocorrências em mapa interativo** — Como usuário, quero ver todas as ocorrências posicionadas em um mapa de Joinville com marcadores coloridos por categoria, para identificar rapidamente as áreas mais problemáticas antes de me deslocar.

3. **Filtrar ocorrências por critérios combinados** — Como usuário, quero filtrar as ocorrências por bairro, categoria, gravidade, status e período, para encontrar informações relevantes sem percorrer uma lista enorme.

4. **Consultar painel de estatísticas** — Como cidadão ou pesquisador, quero ver um painel com indicadores (total de ocorrências abertas, bairros com mais registros, categorias mais frequentes, problemas resolvidos), para ter uma visão geral da situação urbana da cidade.

5. **Exportar relatório offline** — Como participante de reunião comunitária, quero exportar um relatório HTML com os dados filtrados do meu bairro, contendo tabela e resumo estatístico, para apresentar sem depender de internet no local.

---

## 5. Escopo Negativo — O que NÃO faremos

- **Não teremos integração com APIs climáticas em tempo real** (previsão do tempo, alertas automáticos da Defesa Civil). As ocorrências climáticas serão registradas manualmente pelos usuários.
- **Não teremos aplicativo mobile nativo.** A aplicação será web responsiva acessível pelo navegador do celular.
- **Não teremos moderação automática de conteúdo** (IA para detectar registros falsos ou duplicados). A moderação, se necessária, será feita via painel administrativo simples.
- **Não faremos integração com sistemas da prefeitura ou órgãos públicos.** O sistema é independente e colaborativo.
- **Não teremos notificações push, e-mail ou SMS.** A consulta será ativa (o usuário acessa o sistema para ver as informações).
- **Não teremos análise preditiva ou machine learning** para prever enchentes ou problemas futuros.
