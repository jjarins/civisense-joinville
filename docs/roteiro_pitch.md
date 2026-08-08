# Roteiro do Pitch — CiviSense Joinville

## 1. Problema — 30 segundos

Relatos de buracos, alagamentos e iluminação defeituosa aparecem em grupos de mensagens, mas desaparecem no fluxo da conversa. Depois, não é possível pesquisar o histórico de um bairro ou mostrar o conjunto de registros em uma reunião.

## 2. Solução — 40 segundos

O CiviSense centraliza cada ocorrência com categoria, bairro, gravidade, status e localização. A tela principal permite combinar filtros sem recarregar a página e mostra o mesmo recorte no mapa, na lista e nos indicadores.

## 3. Demonstração — 2 minutos

1. Entrar com a conta de morador.
2. Cadastrar uma ocorrência e marcar o ponto no mapa.
3. Mostrar o novo item na lista e abrir o histórico.
4. Filtrar por bairro e gravidade.
5. Entrar como administrador e atualizar o status.
6. Exportar o relatório HTML e abri-lo sem o servidor.

## 4. Parte técnica — 1 minuto

- Flask e Jinja2 no backend;
- SQLite com cinco tabelas e chaves estrangeiras;
- Repository e Service Layer para separar SQL e regras;
- API REST consumida com `fetch()` no JavaScript Vanilla;
- sessão, senha com hash, CSRF e perfis de acesso;
- integração Open-Meteo, PWA, Docker e testes automatizados.

## 5. Encerramento — 20 segundos

O resultado não pretende substituir um canal oficial. Ele demonstra como uma aplicação simples e bem estruturada pode transformar relatos dispersos em informação pesquisável, auditável e útil para a comunidade.
