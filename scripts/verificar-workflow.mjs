import { access, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arquivo = path.join(raiz, "n8n", "workflows", "educat-triagem-chamados.json");
const texto = await readFile(arquivo, "utf8");
const workflow = JSON.parse(texto);

const obrigatorios = [
  "Receber solicitação",
  "Executar manualmente",
  "Gerar solicitação de teste",
  "Validar solicitação",
  "Reservar idempotência",
  "É uma nova solicitação?",
  "Preparar resposta duplicada",
  "Instituições - página 1",
  "Instituições - página 2",
  "Juntar páginas",
  "Tratar dados paginados",
  "Classificar com Gemini",
  "Validar resposta da IA",
  "Montar payload final",
  "Encaminhar para destino",
  "Preparar resposta final",
];

const nomes = new Set(workflow.nodes.map((node) => node.name));
const faltantes = obrigatorios.filter((nome) => !nomes.has(nome));
if (faltantes.length > 0) {
  throw new Error(`Nodes obrigatórios ausentes: ${faltantes.join(", ")}`);
}

if (/sk-proj-|AIza[0-9A-Za-z_-]{20,}/.test(texto)) {
  throw new Error("O workflow exportado parece conter uma chave real.");
}

if (texto.includes("Classificar com OpenAI") || texto.includes("OPENAI_API_KEY")) {
  throw new Error("O workflow ainda contém configuração antiga da OpenAI.");
}

if (!texto.includes("gemini-2.5-flash-lite")) {
  throw new Error("O modelo Gemini esperado não foi encontrado no workflow.");
}

const webhook = workflow.nodes.find((node) => node.name === "Receber solicitação");
if (webhook?.parameters?.responseMode !== "lastNode") {
  throw new Error("O Webhook deve responder quando o último node terminar.");
}

const manual = workflow.nodes.find((node) => node.name === "Gerar solicitação de teste");
if (!manual?.parameters?.jsCode?.includes("mensagens")) {
  throw new Error("O gatilho manual não possui uma lista de mensagens aleatórias.");
}

const cenarios = ["erro-conteudo", "bug-plataforma", "duvida", "outro"];
let totalMensagens = 0;
for (const nome of cenarios) {
  const arquivoCenario = path.join(raiz, "examples", "cenarios", `${nome}.json`);
  const cenario = JSON.parse(await readFile(arquivoCenario, "utf8"));
  if (!Array.isArray(cenario.mensagens) || cenario.mensagens.length < 5) {
    throw new Error(`O cenário ${nome} deve ter pelo menos cinco mensagens.`);
  }
  totalMensagens += cenario.mensagens.length;
}

await access(path.join(raiz, ".env.example"));

console.log(
  `Projeto validado: ${totalMensagens} mensagens de teste, Webhook, execução manual, ` +
  "idempotência, Gemini e ausência de chaves reais.",
);
