import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { tratarRegistros } from "./tratarRegistros.js";

describe("tratarRegistros", () => {
  it("remove sem id, deduplica e normaliza campos", () => {
    const entrada = [
      { id: 1, nome: " Ana ", email: "ANA@X.COM" },
      { id: 1, nome: "Ana duplicada", email: "outra@x.com" },
      { id: 2, nome: "Beto", email: null },
      { nome: "Sem ID", email: "z@x.com" },
      null,
      "item inválido",
    ];

    assert.deepEqual(tratarRegistros(entrada), [
      {
        id: "1",
        nome: "Ana",
        email: "ana@x.com",
        produto: null,
        ativo: true,
      },
      {
        id: "2",
        nome: "Beto",
        email: null,
        produto: null,
        ativo: true,
      },
    ]);
  });

  it("aceita null, lista vazia e entrada malformada sem quebrar", () => {
    assert.deepEqual(tratarRegistros(null), []);
    assert.deepEqual(tratarRegistros([]), []);
    assert.deepEqual(tratarRegistros({ id: 1 }), []);
  });

  it("normaliza o formato usado pela API mock educacional", () => {
    const entrada = [
      {
        id: "INST-103",
        nome_fantasia: " Rede Saber ",
        email: "ATENDIMENTO@REDESABER.EDU.BR",
        produto: "Inscrições",
        ativo: false,
      },
    ];

    assert.deepEqual(tratarRegistros(entrada), [
      {
        id: "INST-103",
        nome: "Rede Saber",
        email: "atendimento@redesaber.edu.br",
        produto: "Inscrições",
        ativo: false,
      },
    ]);
  });
});
