import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 3001);
const externalApiKey = process.env.EXTERNAL_API_KEY ?? "educat-local-api-key";
const destinationToken = process.env.DESTINATION_TOKEN ?? "educat-local-destination-token";

const instituicoes = [
  {
    id: "INST-101",
    nome_fantasia: "Colégio Horizonte",
    email: "tecnologia@colegiohorizonte.edu.br",
    produto: "Exams",
    ativo: true,
  },
  {
    id: "INST-102",
    nome_fantasia: "Instituição Exemplo",
    email: "coordenacao@exemplo.edu.br",
    produto: "Banco de Questões",
    ativo: true,
  },
  {
    id: "INST-103",
    nome_fantasia: "Rede Saber",
    email: null,
    produto: "Inscrições",
  },
  {
    id: "INST-102",
    nome_fantasia: "Instituição Exemplo - duplicado",
    email: "duplicado@exemplo.edu.br",
    produto: "Banco de Questões",
    ativo: true,
  },
  {
    nome_fantasia: "Registro sem ID",
    email: "invalido@exemplo.edu.br",
    produto: "ERP Educacional",
  },
];

const triagensRecebidas = [];
const solicitacoesReservadas = new Set();

function responder(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

async function lerJson(req) {
  const partes = [];
  for await (const parte of req) partes.push(parte);

  if (partes.length === 0) return {};

  const texto = Buffer.concat(partes).toString("utf8");
  return JSON.parse(texto);
}

function apiKeyValida(req) {
  const apiKey = req.headers["x-api-key"];
  const bearer = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  return apiKey === externalApiKey || bearer === externalApiKey;
}

function tokenDestinoValido(req) {
  return req.headers["x-destination-token"] === destinationToken;
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

    if (req.method === "GET" && url.pathname === "/health") {
      return responder(res, 200, { status: "ok", servico: "educat-mock-api" });
    }

    if (req.method === "GET" && url.pathname === "/api/instituicoes") {
      if (!apiKeyValida(req)) {
        return responder(res, 401, { erro: "API key inválida ou ausente" });
      }

      const page = Math.max(Number(url.searchParams.get("page") ?? 1), 1);
      const limit = Math.max(Number(url.searchParams.get("limit") ?? 3), 1);
      const inicio = (page - 1) * limit;
      const fim = inicio + limit;

      return responder(res, 200, {
        page,
        limit,
        total_registros: instituicoes.length,
        total_pages: Math.ceil(instituicoes.length / limit),
        data: instituicoes.slice(inicio, fim),
      });
    }

    if (req.method === "POST" && url.pathname === "/api/idempotencia/reservar") {
      if (!tokenDestinoValido(req)) {
        return responder(res, 401, { erro: "Token do destino inválido ou ausente" });
      }

      const body = await lerJson(req);
      const id = typeof body.id_solicitacao === "string"
        ? body.id_solicitacao.trim()
        : "";

      if (!id) {
        return responder(res, 400, { erro: "id_solicitacao é obrigatório" });
      }

      const nova = !solicitacoesReservadas.has(id);
      if (nova) solicitacoesReservadas.add(id);

      return responder(res, nova ? 201 : 200, {
        id_solicitacao: id,
        nova,
        mensagem: nova
          ? "Solicitação reservada para processamento"
          : "Solicitação já havia sido processada",
      });
    }

    if (req.method === "POST" && url.pathname === "/api/triagens") {
      if (!tokenDestinoValido(req)) {
        return responder(res, 401, { erro: "Token do destino inválido ou ausente" });
      }

      const body = await lerJson(req);
      const registro = { recebido_em: new Date().toISOString(), payload: body };
      triagensRecebidas.push(registro);
      console.log("[DESTINO] Triagem recebida:", JSON.stringify(registro, null, 2));

      return responder(res, 201, {
        salvo: true,
        protocolo_destino: `TRI-${String(triagensRecebidas.length).padStart(5, "0")}`,
      });
    }

    if (req.method === "GET" && url.pathname === "/api/triagens") {
      return responder(res, 200, { total: triagensRecebidas.length, data: triagensRecebidas });
    }

    return responder(res, 404, { erro: "Rota não encontrada" });
  } catch (erro) {
    console.error(erro);
    return responder(res, 400, { erro: "Requisição inválida", detalhe: erro.message });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`eduCAT mock API ouvindo em http://0.0.0.0:${port}`);
});
