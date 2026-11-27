/**
 * Regras de negócio da aplicação Meu Mercado.
 */

function normalizeListItem_(raw) {
  return {
    id: String(raw.id || ''),
    nome: String(raw.nome || '').trim(),
    categoria: String(raw.categoria || 'Outros').trim() || 'Outros',
    quantidade: Math.max(0.01, toNumber_(raw.quantidade, 1)),
    unidade: String(raw.unidade || 'un').trim() || 'un',
    precoEstimado: Math.max(0, toNumber_(raw.precoEstimado, 0)),
    precoReal: Math.max(0, toNumber_(raw.precoReal, 0)),
    comprado: toBoolean_(raw.comprado),
    mercado: String(raw.mercado || '').trim(),
    observacao: String(raw.observacao || '').trim(),
    criadoEm: toIsoString_(raw.criadoEm),
    atualizadoEm: toIsoString_(raw.atualizadoEm),
  };
}

function normalizePurchaseItem_(raw) {
  return {
    id: String(raw.id || ''),
    compraId: String(raw.compraId || ''),
    nome: String(raw.nome || '').trim(),
    categoria: String(raw.categoria || 'Outros').trim() || 'Outros',
    quantidade: Math.max(0.01, toNumber_(raw.quantidade, 1)),
    unidade: String(raw.unidade || 'un').trim() || 'un',
    precoUnitario: Math.max(0, toNumber_(raw.precoUnitario, 0)),
    subtotal: Math.max(0, toNumber_(raw.subtotal, 0)),
  };
}

function normalizePurchase_(raw, items) {
  return {
    id: String(raw.id || ''),
    data: toDateString_(raw.data),
    mercado: String(raw.mercado || '').trim() || 'Mercado não informado',
    totalItens: Math.max(0, toNumber_(raw.totalItens, items ? items.length : 0)),
    valorTotal: Math.max(0, toNumber_(raw.valorTotal, 0)),
    formaPagamento: String(raw.formaPagamento || 'Outro').trim() || 'Outro',
    observacao: String(raw.observacao || '').trim(),
    criadoEm: toIsoString_(raw.criadoEm),
    itens: items || [],
  };
}

function normalizeProduct_(raw) {
  return {
    id: String(raw.id || ''),
    nome: String(raw.nome || '').trim(),
    categoria: String(raw.categoria || 'Outros').trim() || 'Outros',
    unidadePadrao: String(raw.unidadePadrao || 'un').trim() || 'un',
    ultimoPreco: Math.max(0, toNumber_(raw.ultimoPreco, 0)),
    menorPreco: Math.max(0, toNumber_(raw.menorPreco, 0)),
    ultimoMercado: String(raw.ultimoMercado || '').trim(),
    ultimaCompraEm: toDateString_(raw.ultimaCompraEm),
  };
}

function getSettings_(ss) {
  const rows = readAllObjects_(ss, SHEETS.CONFIGURACOES);
  const map = {};
  rows.forEach(function (r) {
    if (r.chave) {
      map[String(r.chave)] = r.valor;
    }
  });
  return {
    orcamentoMensal: Math.max(
      0,
      toNumber_(map.orcamentoMensal, DEFAULT_SETTINGS.orcamentoMensal)
    ),
    mercadoPadrao: String(map.mercadoPadrao || DEFAULT_SETTINGS.mercadoPadrao).trim(),
  };
}

function getAllProductsSorted_(ss) {
  return readAllObjects_(ss, SHEETS.PRODUTOS)
    .map(normalizeProduct_)
    .filter(function (p) {
      return p.id && p.nome;
    })
    .sort(function (a, b) {
      return a.nome.localeCompare(b.nome, 'pt-BR');
    });
}

function getAllListItems_(ss) {
  return readAllObjects_(ss, SHEETS.ITENS_LISTA)
    .map(normalizeListItem_)
    .filter(function (item) {
      return item.id && item.nome;
    });
}

function getAllPurchasesWithItems_(ss) {
  const rawPurchases = readAllObjects_(ss, SHEETS.COMPRAS);
  const rawItems = readAllObjects_(ss, SHEETS.ITENS_COMPRA).map(normalizePurchaseItem_);

  const itemsByPurchase = {};
  rawItems.forEach(function (item) {
    if (!itemsByPurchase[item.compraId]) {
      itemsByPurchase[item.compraId] = [];
    }
    itemsByPurchase[item.compraId].push(item);
  });

  return rawPurchases
    .filter(function (p) {
      return p.id;
    })
    .map(function (p) {
      const items = itemsByPurchase[String(p.id)] || [];
      return normalizePurchase_(p, items);
    })
    .sort(function (a, b) {
      if (a.data !== b.data) {
        return b.data.localeCompare(a.data);
      }
      return b.criadoEm.localeCompare(a.criadoEm);
    });
}

/**
 * Retorna todos os dados iniciais necessários para o frontend.
 */
function getBootstrapData_() {
  const ss = getSpreadsheet_();
  ensureSchema_(ss);
  return {
    itensLista: getAllListItems_(ss),
    compras: getAllPurchasesWithItems_(ss),
    produtos: getAllProductsSorted_(ss),
    configuracoes: getSettings_(ss),
  };
}

/**
 * Adiciona um item na lista ativa.
 */
function addListItem_(payload) {
  const nome = String((payload && payload.nome) || '').trim();
  if (!nome) {
    throw new Error('O nome do item é obrigatório.');
  }

  const ss = getSpreadsheet_();
  const now = new Date().toISOString();
  const item = normalizeListItem_({
    id: generateId_('item'),
    nome: nome,
    categoria: (payload && payload.categoria) || 'Outros',
    quantidade: payload ? payload.quantidade : 1,
    unidade: (payload && payload.unidade) || 'un',
    precoEstimado: payload ? payload.precoEstimado : 0,
    precoReal: payload ? payload.precoReal : 0,
    comprado: payload ? payload.comprado : false,
    mercado: (payload && payload.mercado) || '',
    observacao: (payload && payload.observacao) || '',
    criadoEm: now,
    atualizadoEm: now,
  });

  appendObject_(ss, SHEETS.ITENS_LISTA, item);
  return item;
}

/**
 * Atualiza campos de um item da lista ativa.
 */
function updateListItem_(id, payload) {
  if (!id) {
    throw new Error('ID do item é obrigatório.');
  }
  const ss = getSpreadsheet_();
  const now = new Date().toISOString();

  const updated = updateRowById_(ss, SHEETS.ITENS_LISTA, id, function (currentRaw) {
    const current = normalizeListItem_(currentRaw);
    const merged = {
      id: current.id,
      nome:
        payload && payload.nome !== undefined
          ? String(payload.nome).trim() || current.nome
          : current.nome,
      categoria:
        payload && payload.categoria !== undefined
          ? String(payload.categoria).trim() || 'Outros'
          : current.categoria,
      quantidade:
        payload && payload.quantidade !== undefined
          ? Math.max(0.01, toNumber_(payload.quantidade, current.quantidade))
          : current.quantidade,
      unidade:
        payload && payload.unidade !== undefined
          ? String(payload.unidade).trim() || 'un'
          : current.unidade,
      precoEstimado:
        payload && payload.precoEstimado !== undefined
          ? Math.max(0, toNumber_(payload.precoEstimado, 0))
          : current.precoEstimado,
      precoReal:
        payload && payload.precoReal !== undefined
          ? Math.max(0, toNumber_(payload.precoReal, 0))
          : current.precoReal,
      comprado:
        payload && payload.comprado !== undefined
          ? toBoolean_(payload.comprado)
          : current.comprado,
      mercado:
        payload && payload.mercado !== undefined
          ? String(payload.mercado).trim()
          : current.mercado,
      observacao:
        payload && payload.observacao !== undefined
          ? String(payload.observacao).trim()
          : current.observacao,
      criadoEm: current.criadoEm || now,
      atualizadoEm: now,
    };
    return merged;
  });

  return normalizeListItem_(updated);
}

/**
 * Exclui um item da lista ativa.
 */
function deleteListItem_(id) {
  if (!id) {
    throw new Error('ID do item é obrigatório.');
  }
  const ss = getSpreadsheet_();
  const removed = deleteRowById_(ss, SHEETS.ITENS_LISTA, id);
  return { id: id, removed: removed };
}

/**
 * Remove todos os itens marcados como comprados da lista sem salvar compra.
 */
function clearBoughtItems_() {
  const ss = getSpreadsheet_();
  const removed = deleteRowsByPredicate_(ss, SHEETS.ITENS_LISTA, function (row) {
    return toBoolean_(row.comprado);
  });
  return {
    removedIds: removed.map(function (r) {
      return String(r.id);
    }),
  };
}

/**
 * Finaliza uma compra: cria registro em Compras, ItensCompra, atualiza catálogo Produtos
 * e remove os itens finalizados da ItensLista.
 */
function finalizePurchase_(payload) {
  const ss = getSpreadsheet_();
  const listItems = getAllListItems_(ss);

  const requestedIds =
    payload && Array.isArray(payload.itemIds) && payload.itemIds.length > 0
      ? payload.itemIds.map(String)
      : null;

  const selectedItems = listItems.filter(function (item) {
    if (requestedIds) {
      return requestedIds.indexOf(item.id) !== -1;
    }
    return item.comprado === true;
  });

  if (selectedItems.length === 0) {
    throw new Error('Nenhum item marcado no carrinho para finalizar a compra.');
  }

  const purchaseId = generateId_('comp');
  const nowIso = new Date().toISOString();
  const purchaseDate =
    payload && payload.data
      ? toDateString_(payload.data)
      : Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
  const mercado =
    String((payload && payload.mercado) || '').trim() || 'Mercado não informado';
  const formaPagamento =
    String((payload && payload.formaPagamento) || '').trim() || 'Outro';
  const observacao = String((payload && payload.observacao) || '').trim();

  let valorTotal = 0;
  const purchaseItems = selectedItems.map(function (item) {
    const unitPrice = item.precoReal > 0 ? item.precoReal : item.precoEstimado;
    const subtotal = Math.round(item.quantidade * unitPrice * 100) / 100;
    valorTotal += subtotal;
    return {
      id: generateId_('ic'),
      compraId: purchaseId,
      nome: item.nome,
      categoria: item.categoria,
      quantidade: item.quantidade,
      unidade: item.unidade,
      precoUnitario: unitPrice,
      subtotal: subtotal,
    };
  });

  valorTotal = Math.round(valorTotal * 100) / 100;

  const purchaseRecord = {
    id: purchaseId,
    data: purchaseDate,
    mercado: mercado,
    totalItens: purchaseItems.length,
    valorTotal: valorTotal,
    formaPagamento: formaPagamento,
    observacao: observacao,
    criadoEm: nowIso,
  };

  appendObject_(ss, SHEETS.COMPRAS, purchaseRecord);
  appendObjects_(ss, SHEETS.ITENS_COMPRA, purchaseItems);

  // Atualiza catálogo de produtos (upsert em memória e grava alterações)
  const existingProducts = getAllProductsSorted_(ss);
  const productsByName = {};
  existingProducts.forEach(function (p) {
    productsByName[normalizeText_(p.nome)] = p;
  });

  const newProductsToAppend = [];

  purchaseItems.forEach(function (pi) {
    const key = normalizeText_(pi.nome);
    if (!key) return;

    const existing = productsByName[key];
    if (existing) {
      const nextUltimoPreco =
        pi.precoUnitario > 0 ? pi.precoUnitario : existing.ultimoPreco;
      let nextMenorPreco = existing.menorPreco;
      if (pi.precoUnitario > 0) {
        nextMenorPreco =
          existing.menorPreco > 0
            ? Math.min(existing.menorPreco, pi.precoUnitario)
            : pi.precoUnitario;
      }
      const nextMercado =
        mercado !== 'Mercado não informado' ? mercado : existing.ultimoMercado;

      updateRowById_(ss, SHEETS.PRODUTOS, existing.id, function () {
        return {
          id: existing.id,
          nome: existing.nome,
          categoria: pi.categoria || existing.categoria,
          unidadePadrao: pi.unidade || existing.unidadePadrao,
          ultimoPreco: nextUltimoPreco,
          menorPreco: nextMenorPreco,
          ultimoMercado: nextMercado,
          ultimaCompraEm: purchaseDate,
        };
      });

      productsByName[key] = {
        id: existing.id,
        nome: existing.nome,
        categoria: pi.categoria || existing.categoria,
        unidadePadrao: pi.unidade || existing.unidadePadrao,
        ultimoPreco: nextUltimoPreco,
        menorPreco: nextMenorPreco,
        ultimoMercado: nextMercado,
        ultimaCompraEm: purchaseDate,
      };
    } else {
      const createdProduct = {
        id: generateId_('prod'),
        nome: pi.nome,
        categoria: pi.categoria || 'Outros',
        unidadePadrao: pi.unidade || 'un',
        ultimoPreco: pi.precoUnitario,
        menorPreco: pi.precoUnitario,
        ultimoMercado: mercado !== 'Mercado não informado' ? mercado : '',
        ultimaCompraEm: purchaseDate,
      };
      productsByName[key] = createdProduct;
      newProductsToAppend.push(createdProduct);
    }
  });

  if (newProductsToAppend.length > 0) {
    appendObjects_(ss, SHEETS.PRODUTOS, newProductsToAppend);
  }

  // Remove itens finalizados da lista ativa
  const finalizedIdSet = {};
  selectedItems.forEach(function (item) {
    finalizedIdSet[item.id] = true;
  });

  deleteRowsByPredicate_(ss, SHEETS.ITENS_LISTA, function (row) {
    return Boolean(finalizedIdSet[String(row.id)]);
  });

  return {
    compra: normalizePurchase_(purchaseRecord, purchaseItems),
    itensLista: getAllListItems_(ss),
    produtos: getAllProductsSorted_(ss),
  };
}

/**
 * Exclui uma compra e todos os seus itens do histórico.
 */
function deletePurchase_(compraId) {
  if (!compraId) {
    throw new Error('ID da compra é obrigatório.');
  }
  const ss = getSpreadsheet_();
  deleteRowById_(ss, SHEETS.COMPRAS, compraId);
  deleteRowsByPredicate_(ss, SHEETS.ITENS_COMPRA, function (row) {
    return String(row.compraId) === String(compraId);
  });
  return { compraId: compraId };
}

/**
 * Copia os itens de uma compra passada para a lista ativa.
 */
function repeatPurchase_(compraId) {
  if (!compraId) {
    throw new Error('ID da compra é obrigatório.');
  }
  const ss = getSpreadsheet_();
  const purchases = getAllPurchasesWithItems_(ss);
  const target = purchases.find(function (p) {
    return p.id === String(compraId);
  });

  if (!target || !target.itens || target.itens.length === 0) {
    throw new Error('Compra não encontrada ou sem itens.');
  }

  const now = new Date().toISOString();
  const newItems = target.itens.map(function (item) {
    return normalizeListItem_({
      id: generateId_('item'),
      nome: item.nome,
      categoria: item.categoria,
      quantidade: item.quantidade,
      unidade: item.unidade,
      precoEstimado: item.precoUnitario,
      precoReal: 0,
      comprado: false,
      mercado: target.mercado !== 'Mercado não informado' ? target.mercado : '',
      observacao: '',
      criadoEm: now,
      atualizadoEm: now,
    });
  });

  appendObjects_(ss, SHEETS.ITENS_LISTA, newItems);
  return newItems;
}

/**
 * Cria ou atualiza um produto no catálogo.
 */
function saveProduct_(payload) {
  const nome = String((payload && payload.nome) || '').trim();
  if (!nome) {
    throw new Error('O nome do produto é obrigatório.');
  }

  const ss = getSpreadsheet_();
  const id = payload && payload.id ? String(payload.id) : '';
  const ultimoPreco = Math.max(0, toNumber_(payload && payload.ultimoPreco, 0));
  const menorPrecoRaw = Math.max(0, toNumber_(payload && payload.menorPreco, 0));
  const menorPreco =
    menorPrecoRaw > 0
      ? ultimoPreco > 0
        ? Math.min(menorPrecoRaw, ultimoPreco)
        : menorPrecoRaw
      : ultimoPreco;

  if (id) {
    const updated = updateRowById_(ss, SHEETS.PRODUTOS, id, function (currentRaw) {
      const current = normalizeProduct_(currentRaw);
      return {
        id: current.id,
        nome: nome,
        categoria: String((payload && payload.categoria) || current.categoria || 'Outros').trim(),
        unidadePadrao: String((payload && payload.unidadePadrao) || current.unidadePadrao || 'un').trim(),
        ultimoPreco: ultimoPreco,
        menorPreco: menorPreco,
        ultimoMercado: String(
          payload && payload.ultimoMercado !== undefined
            ? payload.ultimoMercado
            : current.ultimoMercado
        ).trim(),
        ultimaCompraEm:
          payload && payload.ultimaCompraEm !== undefined
            ? toDateString_(payload.ultimaCompraEm)
            : current.ultimaCompraEm,
      };
    });
    return normalizeProduct_(updated);
  }

  const created = normalizeProduct_({
    id: generateId_('prod'),
    nome: nome,
    categoria: (payload && payload.categoria) || 'Outros',
    unidadePadrao: (payload && payload.unidadePadrao) || 'un',
    ultimoPreco: ultimoPreco,
    menorPreco: menorPreco,
    ultimoMercado: (payload && payload.ultimoMercado) || '',
    ultimaCompraEm: (payload && payload.ultimaCompraEm) || '',
  });

  appendObject_(ss, SHEETS.PRODUTOS, created);
  return created;
}

/**
 * Remove um produto do catálogo.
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
 * Atualiza as configurações gerais (orçamento mensal e mercado padrão).
 */
function updateSettings_(payload) {
  const ss = getSpreadsheet_();
  const current = getSettings_(ss);

  const orcamentoMensal =
    payload && payload.orcamentoMensal !== undefined
      ? Math.max(0, toNumber_(payload.orcamentoMensal, current.orcamentoMensal))
      : current.orcamentoMensal;

  const mercadoPadrao =
    payload && payload.mercadoPadrao !== undefined
      ? String(payload.mercadoPadrao).trim()
      : current.mercadoPadrao;

  upsertKeyValue_(ss, 'orcamentoMensal', orcamentoMensal);
  upsertKeyValue_(ss, 'mercadoPadrao', mercadoPadrao);

  return {
    orcamentoMensal: orcamentoMensal,
    mercadoPadrao: mercadoPadrao,
  };
}
