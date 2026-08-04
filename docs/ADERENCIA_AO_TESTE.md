# Conferência com o teste técnico

## Parte 1 — automação

- Webhook POST em `educat/solicitacoes`;
- execução manual para facilitar a demonstração;
- entrada com ID, cliente, mensagem e e-mail;
- autenticação por header;
- consulta paginada em duas páginas;
- união e tratamento dos registros;
- classificação em quatro categorias com Gemini;
- resumo em uma frase;
- validação do JSON retornado pela IA;
- fallback para triagem manual;
- envio do payload para um destino protegido por token.

## Parte 2 — função JavaScript

O arquivo `src/integracao/tratarRegistros.js`:

- remove itens sem ID;
- elimina duplicatas por ID;
- normaliza os campos;
- aceita `null`, lista vazia e entrada malformada;
- ignora itens que não sejam objetos;
- possui três testes automatizados.

## Parte 3 — robustez

O projeto demonstra:

- timeout e retry nas integrações;
- fallback da IA;
- idempotência antes das etapas mais caras;
- resposta específica para solicitação duplicada;
- 24 mensagens de teste distribuídas em quatro cenários;
- credenciais fora do Git;
- logs e histórico de execuções.

## Parte 4 — raciocínio

A documentação explica:

- por que o fluxo foi mantido simples;
- quando uma regra é suficiente e quando o LLM ajuda;
- as dificuldades da integração;
- o uso pontual do GPT como apoio;
- a diferença entre execução manual e Webhook.

## Evolução para produção

Uma versão de produção poderia utilizar PostgreSQL ou Redis para idempotência persistente, gestão centralizada de segredos, logs, alertas, backup e um processo controlado de publicação dos workflows.
