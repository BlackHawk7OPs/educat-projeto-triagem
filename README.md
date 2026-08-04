# Projeto eduCAT — Triagem de solicitações

Este projeto demonstra uma automação de triagem de chamados educacionais com n8n, JavaScript e Gemini.

O fluxo recebe uma solicitação, valida os dados, consulta uma API paginada, trata registros incompletos ou repetidos, usa a IA para classificar o chamado e envia o resultado para um destino de teste.

O cenário é fictício. Nenhum sistema ou dado interno da eduCAT foi utilizado.

Para executar o projeto do zero, siga o arquivo:

```text
COMECE_AQUI.md
```

## Estrutura do projeto

- `n8n/workflows/educat-triagem-chamados.json`: workflow do n8n;
- `src/integracao/tratarRegistros.js`: função de tratamento dos registros;
- `src/integracao/tratarRegistros.test.js`: três testes automatizados;
- `mock-api/`: API local usada para simular os sistemas externos;
- `examples/cenarios/`: mensagens usadas nos testes pelo terminal;
- `scripts/enviar-webhook.mjs`: simula o envio de um chamado por outro sistema;
- `COMECE_AQUI.md`: roteiro completo de instalação e execução;
- `docs/`: explicações complementares e sugestões de capturas.

## O que significa API mock

A palavra *mock* é usada em desenvolvimento para indicar uma simulação de algo real.

Neste projeto, a API mock representa dois sistemas externos: um cadastro de instituições e um destino que recebe a triagem final. Ela responde requisições HTTP de verdade, exige headers de autenticação e trabalha com paginação, mas os dados foram criados apenas para este teste.

## Visão geral do fluxo

```text
Webhook ou execução manual
          |
   validar solicitação
          |
   reservar o ID recebido
      /              novo         duplicado
    |              |
consultar API   responder sem
página 1 e 2    processar de novo
    |
tratar os registros
    |
classificar com Gemini
    |
validar resposta ou usar fallback
    |
montar payload e enviar ao destino
```

A verificação de duplicidade acontece antes da consulta paginada e da chamada da IA. Isso evita custo e processamento desnecessários quando um sistema repete a mesma solicitação.

## Mensagens de teste

O projeto possui 24 mensagens distribuídas entre quatro tipos de chamado:

- erro de conteúdo;
- bug na plataforma;
- dúvida;
- outros assuntos.

No modo manual e no envio pelo terminal, uma mensagem é sorteada a cada execução. O comando de duplicidade é a exceção: nele, o mesmo ID e a mesma mensagem são enviados duas vezes para demonstrar a idempotência.

## Formas de execução

### Teste manual no n8n

O workflow exportado deixa o node `Receber solicitação` desativado inicialmente. Depois de importar, clique em `Execute workflow`. O node `Gerar solicitação de teste` cria um ID e escolhe uma mensagem aleatória.

### Teste como sistema externo

Ative o node `Receber solicitação`, salve e publique o workflow. Depois execute:

```powershell
npm run webhook
```

Outros comandos:

```powershell
npm run webhook:varios
npm run webhook:duplicidade
npm run webhook:conteudo
npm run webhook:bug
npm run webhook:duvida
npm run webhook:outro
```

## Tratamento de falhas

- as chamadas HTTP possuem timeout e tentativas automáticas;
- a resposta do Gemini é validada antes de ser usada;
- se a IA falhar ou devolver um formato inválido, o chamado segue para `triagem_manual`;
- solicitações repetidas são interrompidas antes das etapas mais caras;
- registros sem ID são descartados e duplicidades são removidas pela função JavaScript;
- credenciais ficam no `.env`, que não deve ser enviado ao Git.

## Escolha de uma solução simples

Durante o desenvolvimento, foram avaliadas três formas de montar a automação. Algumas deixavam o fluxo maior, mas não acrescentavam muito à demonstração.

A opção escolhida foi uma solução simples e funcional, suficiente para mostrar integração, paginação, uso de IA, validação, idempotência e tratamento de erros. A intenção não foi montar um sistema completo de produção, e sim apresentar com clareza como o trabalho foi organizado.

## Uso do GPT durante o desenvolvimento

O GPT foi usado como apoio em pontos específicos, principalmente na revisão de trechos de código, organização da documentação e tarefas repetitivas. A configuração do ambiente, os testes, as decisões sobre o fluxo e os ajustes das integrações foram feitos durante o desenvolvimento e a validação do projeto.

## Evolução para produção

Em produção, a reserva de IDs não ficaria somente na memória da API local. Uma opção seria utilizar PostgreSQL com uma restrição `UNIQUE` ou Redis com uma operação atômica. Também seriam necessários logs centralizados, alertas, gestão de segredos, backup do banco e um processo de publicação dos workflows.
