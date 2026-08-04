/**
 * @typedef {Object} RegistroNormalizado
 * @property {string} id
 * @property {string} nome
 * @property {string|null} email
 * @property {string|null} produto
 * @property {boolean} ativo
 */

/**
 * @param {unknown} valor
 * @returns {valor is Record<string, unknown>}
 */
function ehObjeto(valor) {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/**
 * @param {unknown} valor
 * @returns {string|null}
 */
function textoLimpo(valor) {
  if (typeof valor !== "string") return null;

  const texto = valor.trim();
  return texto.length > 0 ? texto : null;
}

/**
 * @param {unknown} valor
 * @returns {string|null}
 */
function normalizarId(valor) {
  if (typeof valor !== "string" && typeof valor !== "number") return null;

  const id = String(valor).trim();
  return id.length > 0 ? id : null;
}

/**
 * 
 *
 * @param {unknown} entrada
 * @returns {RegistroNormalizado[]}
 */
export function tratarRegistros(entrada) {
  if (!Array.isArray(entrada) || entrada.length === 0) return [];

  const idsProcessados = new Set();
  const resultado = [];

  for (const item of entrada) {
    if (!ehObjeto(item)) continue;

    const id = normalizarId(item.id);
    if (!id || idsProcessados.has(id)) continue;

    idsProcessados.add(id);

    const nome =
      textoLimpo(item.nome) ??
      textoLimpo(item.nome_fantasia) ??
      textoLimpo(item.name) ??
      "Não informado";

    const emailOriginal = textoLimpo(item.email);
    const produto = textoLimpo(item.produto);

    resultado.push({
      id,
      nome,
      email: emailOriginal?.toLowerCase() ?? null,
      produto,
      ativo: typeof item.ativo === "boolean" ? item.ativo : true,
    });
  }

  return resultado;
}
