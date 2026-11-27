/**
 * Regras de negócio da aplicação Meu Mercado.
 */

function normalizeProduct_(raw) {
  const precisaComprar = toBoolean_(raw.precisaComprar);
  const comprado = precisaComprar ? toBoolean_(raw.comprado) : false;

  return {
    id: String(raw.id || ''),
    nome: String(raw.nome || '').trim(),
    preco: Math.max(0, Math.round(toNumber_(raw.preco, 0) * 100) / 100),
    mercado: String(raw.mercado || '').trim(),
    precisaComprar: precisaComprar,
    comprado: comprado,
    criadoEm: toIsoString_(raw.criadoEm),
    atualizadoEm: toIsoString_(raw.atualizadoEm),
  };
}

/**
 * Lista todos os produtos cadastrados em ordem alfabética.
 * @return {Array<Object>}
 */
function getProducts_() {
  const ss = getSpreadsheet_();
  ensureSchema_(ss);
  return readAllObjects_(ss, SHEETS.PRODUTOS)
    .map(normalizeProduct_)
    .filter(function (p) {
      return p.id && p.nome;
    })
    .sort(function (a, b) {
      return a.nome.localeCompare(b.nome, 'pt-BR');
    });
}

/**
 * Cadastra um novo produto com preço e mercado da última compra.
 * @param {Object} payload
 * @return {Object}
 */
function addProduct_(payload) {
  const nome = String((payload && payload.nome) || '').trim();
  if (!nome) {
    throw new Error('O nome do produto é obrigatório.');
  }

  const ss = getSpreadsheet_();
  const now = new Date().toISOString();
  const precisaComprar = Boolean(payload && toBoolean_(payload.precisaComprar));

  const product = normalizeProduct_({
    id: generateId_('prod'),
    nome: nome,
    preco: payload ? payload.preco : 0,
    mercado: (payload && payload.mercado) || '',
    precisaComprar: precisaComprar,
    comprado: false,
    criadoEm: now,
    atualizadoEm: now,
  });

  appendObject_(ss, SHEETS.PRODUTOS, product);
  return product;
}

/**
 * Atualiza parcialmente um produto (preço, mercado, nome, precisaComprar, comprado).
 * @param {string} id
 * @param {Object} payload
 * @return {Object}
 */
function updateProduct_(id, payload) {
  if (!id) {
    throw new Error('ID do produto é obrigatório.');
  }

  const ss = getSpreadsheet_();
  const now = new Date().toISOString();

  const updated = updateRowById_(ss, SHEETS.PRODUTOS, id, function (currentRaw) {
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
 * @return {Object}
 */
function deleteProduct_(id) {
  if (!id) {
    throw new Error('ID do produto é obrigatório.');
  }
  const ss = getSpreadsheet_();
  const removed = deleteRowById_(ss, SHEETS.PRODUTOS, id);
  return { id: id, removed: removed };
}

/**
 * Desmarca precisaComprar e comprado de todos os itens já riscados (comprados),
 * mantendo os produtos salvos no catálogo.
 * @return {Object}
 */
function clearPurchasedFlags_() {
  const ss = getSpreadsheet_();
  const now = new Date().toISOString();

  const updatedCount = updateRowsByPredicate_(
    ss,
    SHEETS.PRODUTOS,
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
        precisaComprar: false,
        comprado: false,
        criadoEm: current.criadoEm || now,
        atualizadoEm: now,
      };
    }
  );

  return {
    updatedCount: updatedCount,
    produtos: getProducts_(),
  };
}
