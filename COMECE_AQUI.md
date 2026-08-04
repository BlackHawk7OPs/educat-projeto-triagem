# Comece aqui
Teste Feito pelo Visual Studio Code.
Este é o caminho mais curto para colocar o projeto de pé em uma máquina limpa. O roteiro parte do zero: extrair o ZIP, configurar o ambiente, importar o workflow e testar os três comportamentos principais — processamento normal, solicitação duplicada e fallback da IA.

 **Importante:** 
copie somente os comandos dentro dos blocos. 



## 1. Extraia o ZIP e abra a pasta no vsCODE

Extraia o arquivo e abra no VS Code a pasta que já contém estes itens no primeiro nível:

```text
package.json
docker-compose.yml
.env.example
README.md
```

No terminal integrado do VS Code, confirme:

Execute no terminal do vscode:
Get-Location
Get-ChildItem package.json


Se o segundo comando não encontrar `package.json`, a pasta aberta não é a raiz do projeto.

 **Captura sugerida:** Explorer do VS Code mostrando a estrutura da pasta e o terminal apontando para a raiz do projeto.

==========================================================================================================================

## 2. Confira o que precisa estar instalado

Execute no terminal do vscode:


node --version
npm --version
docker version
docker compose version


O projeto foi preparado com:

- Node.js 22 ou superior;
- Docker Desktop com Docker Compose;
- uma chave da Gemini API, que é o provedor usado no workflow;
- uma chave da OpenAI é opcional e só será necessária se o provedor for trocado;
- VS Code apenas como ambiente de trabalho.

O comando `docker version` deve mostrar as seções `Client` e `Server`. Se aparecer apenas `Client`, abra o Docker Desktop e espere o Engine iniciar.

============================================================================================================================

## 3. Renomeie o arquivo de ambiente e configure as credenciais

Na pasta do projeto existe um arquivo chamado `.env.example`. Ele é apenas um modelo e não contém chaves reais.

Na máquina em que o projeto será executado, renomeie esse arquivo para `.env`:

```powershell
Rename-Item .env.example .env
```

Depois da renomeação, confira:

```powershell
Get-ChildItem -Force
```

Na pasta local deve aparecer somente o arquivo `.env`. O `.env.example` deixa de existir nessa cópia porque foi renomeado.



Abra o arquivo:

```powershell
code .env
```

### 3.1 Gere a chave de criptografia do n8n

O n8n self-hosted não exige uma chave obtida em um site. A chave usada para proteger credenciais e dados locais é gerada na própria máquina.

Execute:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copie o resultado e coloque em:

```env
N8N_ENCRYPTION_KEY=COLE_A_CHAVE_GERADA
```

Não altere essa chave depois que o n8n já tiver credenciais salvas. Se a chave mudar, o n8n pode não conseguir descriptografar as credenciais existentes.

Na primeira abertura de `http://localhost:5678`, o n8n também pedirá a criação de um usuário proprietário local. Esse usuário e essa senha são criados diretamente na tela do n8n; 

### 3.2 Crie a chave do Gemini usada pelo projeto

Este projeto utiliza o Gemini para classificar e resumir os chamados.

Para criar a chave:

1. acesse o Google AI Studio;
2. entre com uma conta Google;
3. abra a área **API Keys** ou clique em **Get API key**;
4. clique em **Create API key**;
5. selecione ou crie um projeto;
6. copie a chave gerada.

Cole a chave no `.env`:

```env
GEMINI_API_KEY=COLE_SUA_CHAVE_GEMINI
GEMINI_MODEL=gemini-3.5-flash-lite
```


## 3.4 Complete as demais variáveis locais

As outras duas chaves são usadas somente pela API mock deste projeto:

```env
EXTERNAL_API_KEY=educat-local-api-key
DESTINATION_TOKEN=educat-local-destination-token
```

Ao terminar, o arquivo `.env` deve ficar parecido com:

```env
N8N_ENCRYPTION_KEY=COLE_A_CHAVE_GERADA
GEMINI_API_KEY=COLE_SUA_CHAVE_GEMINI
GEMINI_MODEL=gemini-3.5-flash-lite
EXTERNAL_API_KEY=educat-local-api-key
DESTINATION_TOKEN=educat-local-destination-token
```

============================================================================================================================

## 4. Rode a verificação do projeto

Antes de subir o Docker:

Execute no terminal do vscode:
npm run verify


Esse comando executa os testes da função obrigatória, verifica a sintaxe dos arquivos JavaScript e confere o workflow exportado.

Resultado esperado:


pass 3
fail 0
Workflow validado: Gemini, Webhook, gatilho manual e ausência de chaves reais.



> **Captura sugerida:** terminal com os três testes passando e a mensagem de validação do workflow.

============================================================================================================================

## 5. Suba o n8n e a API mock

Execute no terminal do vscode:

docker compose up --build -d
docker compose ps


Os dois serviços precisam aparecer em execução. A API mock deve ficar com status `healthy`.

Teste a API:

Execute no terminal do vscode:
Invoke-RestMethod http://localhost:3001/health


Resposta esperada:


status  servico
------  -------
ok      educat-mock-api


## Se as portas já estiverem ocupadas

Verifique se existe outro n8n ou outra versão deste projeto em execução:


docker ps


Pare o projeto antigo na pasta em que ele foi iniciado:

Execute no terminal do vscode:
docker compose down


Depois volte para esta pasta e rode novamente:

Execute no terminal do vscode:
docker compose up --build -d


=============================================================================================================================

## 6. Abra o n8n e importe o workflow

Abra no navegador:


http://localhost:5678


Na primeira execução, o n8n pedirá a criação de um usuário local.

Depois:

1. abra um workflow vazio;
2. clique nos três pontos;
3. escolha **Import from File**;
4. selecione `n8n/workflows/educat-triagem-chamados.json`;


A chave do Gemini é lida do `.env`. Não é necessário colar a chave em nenhum node.

O node **Receber solicitação** vem desativado no arquivo de entrega. Isso foi feito de propósito para que o primeiro teste pelo botão laranja não fique esperando uma chamada de Webhook.

 **Captura sugerida:** workflow importado por inteiro, com os nodes visíveis e o node `Receber solicitação` desativado.

---

# Teste 1 — execução manual pelo botão laranja

## 7. Rode o fluxo manualmente

Com o node **Receber solicitação** desativado, clique em **Execute workflow**.

O fluxo começa em:


Executar manualmente
→ Gerar solicitação de teste
→ Validar solicitação


A solicitação de teste recebe um ID novo a cada execução, por exemplo:

```text
SOL-MANUAL-1785762051000-A8F3C2
```

Também é escolhido um cenário entre:

- erro de conteúdo;
- bug de plataforma;
- dúvida;
- outro.

Pode clicar várias vezes. Como cada execução recebe um ID diferente, o fluxo seguirá normalmente.

No final, abra o node **Preparar resposta final** e confira a saída. O resultado deve conter `status_ia: validado` e a fila correspondente à categoria.

 **Capturas sugeridas:**

 1. execução manual com os nodes verdes;
 2. saída do node `Validar resposta da IA`;
 3. payload do node `Preparar resposta final`.

============================================================================================================================

# Teste 2 — Webhook de produção

## 8. Ative o Webhook

Para testar a entrada real do sistema:

1. clique com o botão direito em **Receber solicitação**;
2. escolha **Enable**;
3. salve o workflow;
4. clique em **Publish**.

Para esse teste, não clique no botão laranja. A URL de produção é acionada por uma requisição externa.

No terminal:

```powershell
npm run webhook
```

O script cria um ID novo e envia um POST para:

```text
http://localhost:5678/webhook/educat/solicitacoes
```

O retorno esperado começa com:

```text
HTTP 200
```

e apresenta o protocolo gerado, a categoria, o resumo e os dados de enriquecimento.

As execuções de produção aparecem na aba **Executions** do n8n. Elas não percorrem os nodes ao vivo no editor.

 **Captura sugerida:** execução de produção aberta na aba `Executions`, mostrando o caminho completo até o destino.

===========================================================================================================================

## 9. Rode mais de um teste sem editar arquivos

Três solicitações diferentes:

```powershell
npm run webhook:varios
```

Também é possível usar o comando completo:

```powershell
npm run webhook -- --quantidade 3 --cenario aleatorio
```

Escolher um cenário:

```powershell
npm run webhook -- --cenario bug-plataforma
npm run webhook -- --cenario duvida
npm run webhook -- --cenario outro
```

Forçar um ID específico:

```powershell
npm run webhook -- --id SOL-AVALIACAO-001
```

=============================================================================================================================

# Teste 3 — solicitação duplicada

## 10. Comprove a idempotência

Execute:

```powershell
npm run webhook:duplicidade
```

O script envia duas vezes o mesmo `id_solicitacao`.

A primeira chamada segue o fluxo normal. A segunda passa por:

```text
Receber solicitação
→ Validar solicitação
→ Reservar idempotência
→ É uma nova solicitação?
→ Preparar resposta duplicada
```

A segunda resposta deve conter:

```json
{
  "sucesso": true,
  "duplicado": true,
  "mensagem": "Solicitação já recebida anteriormente; nenhum novo processamento foi executado."
}
```

Quando isso acontece, o fluxo não consulta novamente as páginas da API, não chama o Gemini e não cria outro protocolo.

 **Captura sugerida:** segunda execução mostrando apenas a rota de duplicidade e a saída de `Preparar resposta duplicada`.

=============================================================================================================================

# Teste opcional — fallback da IA

## 11. Veja como o fluxo se comporta quando a IA falha

O fallback já está implementado no node **Validar resposta da IA**. Se o Gemini estiver indisponível, retornar erro ou enviar um JSON fora do formato esperado, o workflow continua e encaminha a solicitação para `triagem_manual`.

Para demonstrar esse comportamento de forma controlada:

1. altere temporariamente `GEMINI_API_KEY` no `.env` para um valor inválido;
2. recrie o container do n8n:

```powershell
docker compose up -d --force-recreate n8n
```

3. execute uma solicitação:

```powershell
npm run webhook
```

A resposta deve mostrar algo parecido com:

```json
{
  "categoria": "outro",
  "status_ia": "fallback: ...",
  "fila_destino": "triagem_manual"
}
```

Depois do teste, restaure a chave correta no `.env` e recrie o container novamente:

```powershell
docker compose up -d --force-recreate n8n
```

Esse teste é opcional. Não deixe uma chave inválida no arquivo antes de entregar ou demonstrar o projeto.

 **Captura sugerida:** saída com `status_ia` iniciando por `fallback` e fila `triagem_manual`.

============================================================================================================================

## 12. Consulte o que chegou ao destino

```powershell
Invoke-RestMethod http://localhost:3001/api/triagens |
  ConvertTo-Json -Depth 20
```

A consulta mostra os payloads encaminhados pela automação.

============================================================================================================================

## 13. Logs e diagnóstico

Logs do n8n:

```powershell
docker compose logs --tail 200 n8n
```

Logs da API mock:

```powershell
docker compose logs --tail 200 mock-api
```

Acompanhar em tempo real:

```powershell
docker compose logs -f
```

### Webhook retorna 404

Confira estes pontos:

- o node **Receber solicitação** está ativado;
- o workflow foi salvo e publicado;
- a URL usa `/webhook/`, e não `/webhook-test/`.

### O botão laranja fica aguardando

Desative temporariamente o node **Receber solicitação** e rode novamente. O Webhook fica esperando uma chamada externa; o gatilho manual é o que deve iniciar o teste pelo botão.

### O PowerShell mostra vários erros estranhos

Copie apenas o comando. Não copie o texto `PS C:\...>` nem as linhas de resultado exibidas no terminal.

=============================================================================================================================

## 14. Encerre o ambiente

```powershell
docker compose down
```

Esse comando preserva o usuário, o workflow e o histórico do n8n.

Use `docker compose down -v` somente se realmente quiser apagar o volume e começar do zero.


=============================================================================================================================

Recapitulando principais comandos:

depois que estivar rodando e api funcionando teste estes comandos:

npm run webhook

docker compose ps
O comando envia uma requisição POST para:
http://localhost:5678/webhook/educat/solicitacoes

O resultado esperado começa com:
HTTP 200
e retorna algo parecido com:
{
  "sucesso": true,
  "id_solicitacao": "SOL-TESTE-...",
  "protocolo_destino": "TRI-00001"
}

Enviar três chamados diferentes:
npm run webhook -- --quantidade 3 --cenario aleatorio

Enviar um cenário de bug:
npm run webhook -- --cenario bug-plataforma

Enviar uma dúvida:
npm run webhook -- --cenario duvida

Testar duplicidade:
npm run webhook:duplicidade

Nesse último comando, o mesmo ID é enviado duas vezes. A primeira solicitação percorre o fluxo completo e a segunda cai em:
É uma nova solicitação? → false
 Preparar resposta duplicada