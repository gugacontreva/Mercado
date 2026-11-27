/**
 * Regras de negócio da aplicação Nosso Mercado Pepe (Mercado e Cota do Café).
 */

function normalizeProduct_(raw) {
  const precisaComprar = toBoolean_(raw.precisaComprar);
  const comprado = precisaComprar ? toBoolean_(raw.comprado) : false;

  return {
    id: String(raw.id || ''),
    nome: String(raw.nome || '').trim(),
    preco: Math.max(0, Math.round(toNumber_(raw.preco, 0) * 100) / 100),
    mercado: String(raw.mercado || '').trim(),
    quantidadeBase: String(raw.quantidadeBase || '').trim(),
    quantidadePrecisa: String(raw.quantidadePrecisa || '').trim(),
    precisaComprar: precisaComprar,
    comprado: comprado,
    criadoEm: toIsoString_(raw.criadoEm),
    atualizadoEm: toIsoString_(raw.atualizadoEm),
  };
}

/**
 * Carrega simultaneamente os produtos de Mercado e Cota do Café.
 * @return {{mercado: Array<Object>, cafe: Array<Object>}}
 */
function getAllData_() {
  const ss = getSpreadsheet_();
  ensureSchema_(ss);
  return {
    mercado: readNormalizedProducts_(ss, SHEETS.PRODUTOS),
    cafe: readNormalizedProducts_(ss, SHEETS.COTA_CAFE),
  };
}

function readNormalizedProducts_(ss, sheetName) {
  return readAllObjects_(ss, sheetName)
    .map(normalizeProduct_)
    .filter(function (p) {
      return p.id && p.nome;
    })
    .sort(function (a, b) {
      return a.nome.localeCompare(b.nome, 'pt-BR');
    });
}

/**
 * Lista todos os produtos cadastrados no escopo informado em ordem alfabética.
 * @param {string=} scope
 * @return {Array<Object>}
 */
function getProducts_(scope) {
  const ss = getSpreadsheet_();
  ensureSchema_(ss);
  const sheetName = resolveSheetName_(scope);
  return readNormalizedProducts_(ss, sheetName);
}

/**
 * Cadastra um novo produto com preço (opcional) e mercado da última compra.
 * @param {Object} payload
 * @param {string=} scope
 * @return {Object}
 */
function addProduct_(payload, scope) {
  const nome = String((payload && payload.nome) || '').trim();
  if (!nome) {
    throw new Error('O nome do produto é obrigatório.');
  }

  const ss = getSpreadsheet_();
  const sheetName = resolveSheetName_(scope);
  const now = new Date().toISOString();
  const precisaComprar = Boolean(payload && toBoolean_(payload.precisaComprar));

  const product = normalizeProduct_({
    id: generateId_(scope === 'cafe' ? 'cafe' : 'prod'),
    nome: nome,
    preco: payload && payload.preco !== undefined ? payload.preco : 0,
    mercado: (payload && payload.mercado) || '',
    quantidadeBase: (payload && payload.quantidadeBase) || '',
    quantidadePrecisa: (payload && payload.quantidadePrecisa) || '',
    precisaComprar: precisaComprar,
    comprado: false,
    criadoEm: now,
    atualizadoEm: now,
  });

  appendObject_(ss, sheetName, product);
  return product;
}

/**
 * Atualiza parcialmente um produto (preço, mercado, nome, quantidades, flags).
 * @param {string} id
 * @param {Object} payload
 * @param {string=} scope
 * @return {Object}
 */
function updateProduct_(id, payload, scope) {
  if (!id) {
    throw new Error('ID do produto é obrigatório.');
  }

  const ss = getSpreadsheet_();
  const sheetName = resolveSheetName_(scope);
  const now = new Date().toISOString();

  const updated = updateRowById_(ss, sheetName, id, function (currentRaw) {
    const current = normalizeProduct_(currentRaw);
    const nextNome =
      payload && payload.nome !== undefined
        ? String(payload.nome).trim()
        : current.nome;

    if (!nextNome) {
      throw new Error('O nome do produto não pode ficar vazio.');
    }

    const nextPrecisaComprar =
      payload && payload.precisaComprar !== undefined
        ? toBoolean_(payload.precisaComprar)
        : current.precisaComprar;

    let nextComprado =
      payload && payload.comprado !== undefined
        ? toBoolean_(payload.comprado)
        : current.comprado;

    if (!nextPrecisaComprar) {
      nextComprado = false;
    }

    return {
      id: current.id,
      nome: nextNome,
      preco:
        payload && payload.preco !== undefined
          ? Math.max(0, Math.round(toNumber_(payload.preco, 0) * 100) / 100)
          : current.preco,
      mercado:
        payload && payload.mercado !== undefined
          ? String(payload.mercado).trim()
          : current.mercado,
      quantidadeBase:
        payload && payload.quantidadeBase !== undefined
          ? String(payload.quantidadeBase).trim()
          : current.quantidadeBase,
      quantidadePrecisa:
        payload && payload.quantidadePrecisa !== undefined
          ? String(payload.quantidadePrecisa).trim()
          : current.quantidadePrecisa,
      precisaComprar: nextPrecisaComprar,
      comprado: nextComprado,
      criadoEm: current.criadoEm || now,
      atualizadoEm: now,
    };
  });

  return normalizeProduct_(updated);
}

/**
 * Remove um produto cadastrado pelo ID.
 * @param {string} id
 * @param {string=} scope
 * @return {Object}
 */
function deleteProduct_(id, scope) {
  if (!id) {
    throw new Error('ID do produto é obrigatório.');
  }
  const ss = getSpreadsheet_();
  const sheetName = resolveSheetName_(scope);
  const removed = deleteRowById_(ss, sheetName, id);
  return { id: id, removed: removed };
}

/**
 * Desmarca precisaComprar e comprado de todos os itens já riscados (comprados),
 * mantendo os produtos salvos no catálogo.
 * @param {string=} scope
 * @return {Object}
 */
function clearPurchasedFlags_(scope) {
  const ss = getSpreadsheet_();
  const sheetName = resolveSheetName_(scope);
  const now = new Date().toISOString();

  const updatedCount = updateRowsByPredicate_(
    ss,
    sheetName,
    function (row) {
      return toBoolean_(row.precisaComprar) && toBoolean_(row.comprado);
    },
    function (row) {
      const current = normalizeProduct_(row);
      return {
        id: current.id,
        nome: current.nome,
        preco: current.preco,
        mercado: current.mercado,
        quantidadeBase: current.quantidadeBase,
        quantidadePrecisa: current.quantidadePrecisa,
        precisaComprar: false,
        comprado: false,
        criadoEm: current.criadoEm || now,
        atualizadoEm: now,
      };
    }
  );

  return {
    updatedCount: updatedCount,
    produtos: readNormalizedProducts_(ss, sheetName),
  };
}
