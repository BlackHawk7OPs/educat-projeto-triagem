import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cenariosDisponiveis = [
  "erro-conteudo",
  "bug-plataforma",
  "duvida",
  "outro",
];

function exibirAjuda() {
  console.log(`
Uso:
  node scripts/enviar-webhook.mjs [opções]

Opções:
  --mode production|test       URL de produção ou teste (padrão: production)
  --cenario NOME               erro-conteudo, bug-plataforma, duvida, outro ou aleatorio
  --quantidade N               Envia N solicitações com IDs diferentes (padrão: 1)
  --id ID                      Força um ID específico em uma única solicitação
  --duplicidade                Envia duas vezes o mesmo ID para validar idempotência
  --help                       Mostra esta ajuda

Exemplos:
  npm run webhook
  npm run webhook -- --quantidade 3 --cenario aleatorio
  npm run webhook -- --duplicidade
  npm run webhook -- --cenario bug-plataforma
`);
}

function lerArgumentos(argumentos) {
  const opcoes = {
    mode: "production",
    cenario: "aleatorio",
    quantidade: 1,
    id: null,
    duplicidade: false,
  };

  for (let i = 0; i < argumentos.length; i += 1) {
    const argumento = argumentos[i];

    if (argumento === "--help" || argumento === "-h") {
      exibirAjuda();
      process.exit(0);
    }

    if (argumento === "--duplicidade") {
      opcoes.duplicidade = true;
      continue;
    }

    const valor = argumentos[i + 1];
    if (!valor) throw new Error(`Faltou o valor de ${argumento}`);

    if (argumento === "--mode") opcoes.mode = valor;
    else if (argumento === "--cenario") opcoes.cenario = valor;
    else if (argumento === "--quantidade") opcoes.quantidade = Number(valor);
    else if (argumento === "--id") opcoes.id = valor;
    else throw new Error(`Opção desconhecida: ${argumento}`);

    i += 1;
  }

  if (!["production", "test"].includes(opcoes.mode)) {
    throw new Error("--mode deve ser production ou test");
  }

  if (![...cenariosDisponiveis, "aleatorio"].includes(opcoes.cenario)) {
    throw new Error(`Cenário inválido: ${opcoes.cenario}`);
  }

  if (!Number.isInteger(opcoes.quantidade) || opcoes.quantidade < 1 || opcoes.quantidade > 20) {
    throw new Error("--quantidade deve ser um número inteiro entre 1 e 20");
  }

  if (opcoes.mode === "test" && (opcoes.quantidade > 1 || opcoes.duplicidade)) {
    throw new Error("O webhook-test aceita uma chamada por escuta. Use --mode production para múltiplos testes.");
  }

  if (opcoes.id && opcoes.quantidade > 1 && !opcoes.duplicidade) {
    throw new Error("Use --id com uma única solicitação ou junto de --duplicidade.");
  }

  return opcoes;
}

function gerarId() {
  const instante = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  const sufixo = randomUUID().slice(0, 8).toUpperCase();
  return `SOL-TESTE-${instante}-${sufixo}`;
}

function escolherCenario(nome) {
  if (nome !== "aleatorio") return nome;
  return cenariosDisponiveis[Math.floor(Math.random() * cenariosDisponiveis.length)];
}

async function carregarCenario(nome) {
  const arquivo = path.join(raiz, "examples", "cenarios", `${nome}.json`);
  const cenario = JSON.parse(await readFile(arquivo, "utf8"));

  const mensagens = Array.isArray(cenario.mensagens)
    ? cenario.mensagens.filter(
        (mensagem) => typeof mensagem === "string" && mensagem.trim().length > 0,
      )
    : [cenario.mensagem].filter(
        (mensagem) => typeof mensagem === "string" && mensagem.trim().length > 0,
      );

  if (mensagens.length === 0) {
    throw new Error(`O cenário ${nome} não possui mensagens válidas`);
  }

  const mensagem = mensagens[Math.floor(Math.random() * mensagens.length)];
  const { mensagens: _mensagens, ...dados } = cenario;

  return {
    ...dados,
    mensagem,
  };
}

async function enviar(url, payload, numero, total) {
  console.log(`\n[${numero}/${total}] Enviando ${payload.id_solicitacao}`);
  console.log(`Cenário: ${payload.cenario_teste ?? "não informado"}`);
  console.log(`Mensagem: ${payload.mensagem}`);

  const resposta = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(60_000),
  });

  const texto = await resposta.text();
  let corpo = texto;

  try {
    corpo = texto ? JSON.parse(texto) : null;
  } catch {
    // Mantém o texto original quando a resposta não é JSON.
  }

  console.log(`HTTP ${resposta.status}`);
  console.log(JSON.stringify(corpo, null, 2));

  if (!resposta.ok) {
    throw new Error(`A requisição falhou com HTTP ${resposta.status}`);
  }
}

async function main() {
  const opcoes = lerArgumentos(process.argv.slice(2));
  const endpoint = opcoes.mode === "test" ? "webhook-test" : "webhook";
  const url = `http://localhost:5678/${endpoint}/educat/solicitacoes`;

  const total = opcoes.duplicidade ? 2 : opcoes.quantidade;
  const idDuplicado = opcoes.duplicidade ? (opcoes.id ?? gerarId()) : null;

  let payloadDuplicado = null;
  if (opcoes.duplicidade) {
    const nomeCenario = escolherCenario(opcoes.cenario);
    const payloadBase = await carregarCenario(nomeCenario);

    payloadDuplicado = {
      ...payloadBase,
      id_solicitacao: idDuplicado,
      cenario_teste: nomeCenario,
    };
}

console.log(`Destino: ${url}`);

for (let indice = 0; indice < total; indice += 1) {
  let payload = payloadDuplicado;

  if (!payload) {
    const nomeCenario = escolherCenario(opcoes.cenario);
    const payloadBase = await carregarCenario(nomeCenario);

    payload = {
      ...payloadBase,
      id_solicitacao: opcoes.id ?? gerarId(),
      cenario_teste: nomeCenario,
    };
  }

  await enviar(url, payload, indice + 1, total);
}
}

main().catch((erro) => {
  console.error(`\nErro: ${erro.message}`);
  process.exitCode = 1;
});
