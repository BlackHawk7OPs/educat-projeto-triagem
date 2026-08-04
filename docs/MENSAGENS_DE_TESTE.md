# Mensagens de teste

As mensagens usadas pelo terminal ficam em:

```text
examples/cenarios/erro-conteudo.json
examples/cenarios/bug-plataforma.json
examples/cenarios/duvida.json
examples/cenarios/outro.json
```

As mensagens do teste manual também estão no node `Gerar solicitação de teste` do workflow exportado.

Cada cenário possui seis mensagens. O terminal e o node manual escolhem uma delas aleatoriamente em cada execução.

Para acrescentar novas mensagens no terminal, inclua outro texto dentro do array `mensagens` do arquivo correspondente. Para refletir a mesma alteração no botão manual, atualize também o node `Gerar solicitação de teste` e exporte novamente o workflow.
