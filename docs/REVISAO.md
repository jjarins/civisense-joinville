# Revisão de entrega — 10/09/2026

Aplicação verificada localmente com Python 3.12, Flask, SQLite e Waitress. A arquitetura acadêmica em HTML, CSS e JavaScript puro foi mantida.

## Correções

- Novas ocorrências sempre começam abertas, inclusive quando a requisição tenta enviar outro status. A moderação continua restrita ao administrador.
- Títulos de relatos são inseridos como texto nos tooltips do mapa, sem interpretação de HTML.
- Tokens CSRF com caracteres inválidos recebem 403, sem causar erro interno.
- Validação rejeita objetos e listas em campos de texto e exige data com horário.
- Criação, edição, exportação e filtros de data usam o horário de Joinville. Editar apenas o status preserva o instante original. Registros antigos sem fuso continuam consultáveis.
- Service worker armazena apenas recursos públicos e a página de reconexão. Páginas de sessão e API recebem `Cache-Control: no-store`.
- A consulta de ocorrências continua funcionando se a biblioteca do mapa estiver indisponível. Coordenadas também podem ser preenchidas manualmente.
- Exportação apresenta status e gravidade em português; erros de formulário mostram a validação do campo.
- Chaves públicas fixas de sessão foram removidas. O `.env` também é carregado ao iniciar com Python ou Waitress.
- Textos de interface foram simplificados, retirando termos de implementação dos fluxos de consulta e edição.

## Resultados

| Verificação | Resultado |
| --- | --- |
| Pytest | 28 aprovados |
| Cobertura de linhas e ramificações do backend | 84% |
| Roteiro Playwright | 23 verificações aprovadas |
| Responsividade | 375, 768 e 1280 px sem transbordamento horizontal |
| Exceções JavaScript durante o E2E | Nenhuma |
| axe-core 4.12.1, WCAG A/AA | Nenhuma violação nas seis páginas e estados avaliados |
| Lighthouse mobile, servidor local | Desempenho 94; acessibilidade 100; boas práticas 100; SEO 100 |
| Lighthouse — LCP / CLS / bloqueio total | 2,3 s / 0 / 10 ms |
| Dependências Python | `pip check` sem conflitos |
| Sintaxe | Python e JavaScript aprovados |

O E2E cobre consulta pública, filtros e estado vazio, dois perfis, seleção no mapa, criação real no banco local, histórico, moderação, exclusão, logout, conteúdo HTML tratado como texto, relatório baixado e navegação offline. O teste de indisponibilidade do Leaflet confirmou que a lista continua acessível. A Open-Meteo respondeu durante a verificação; o tratamento de falhas externas também é coberto por testes isolados.

A auditoria axe avaliou início, login, offline, 404, administração e diálogo de edição. Verificações automáticas não substituem avaliação manual com tecnologias assistivas. Os números do Lighthouse são uma medição local e podem variar em outro dispositivo, rede ou hospedagem.

## Repetir a verificação

Os comandos de instalação, Pytest e Playwright estão no [README](../README.md#testes). O roteiro está em [tests/browser-review.js](../tests/browser-review.js). As capturas, o relatório baixado e o JSON do Lighthouse desta execução ficam em `output/playwright/`, ignorado pelo Git.

## Limites da entrega

- Vercel está configurada como demonstração com SQLite temporário em `/tmp`; não oferece persistência compartilhada de ocorrências reais.
- Execução local e Docker com volume mantêm o banco. Uma implantação pública exige banco persistente, chave de sessão estável e contas próprias.
- O modo offline permite consultar relatórios já baixados e apresenta orientação para reconectar. Não consulta nem grava ocorrências sem rede.
- Docker não foi executado nesta revisão, pois o runtime não estava instalado. A apresentação PowerPoint não foi revalidada nesta etapa.
- O plano inicial foi identificado como histórico para evitar confusão com a stack e o escopo da entrega final.
