import type {
  AddListItemPayload,
  BootstrapData,
  Compra,
  Configuracoes,
  FinalizePurchasePayload,
  FinalizePurchaseResult,
  ItemCompra,
  ItemLista,
  Produto,
  SaveProductPayload,
  UpdateListItemPayload,
} from '../types/market';
import { getTodayYmd } from '../utils/format';

const STORAGE_KEY = 'meu_mercado_local_store_v1';

function genId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function getRelativeYmd(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getRelativeMonthYmd(monthsAgo: number, day = 12): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

function createSeedData(): BootstrapData {
  const nowIso = new Date().toISOString();
  const d1 = getRelativeYmd(6);
  const d2 = getRelativeMonthYmd(1, 18);
  const d3 = getRelativeMonthYmd(2, 9);

  const produtos: Produto[] = [
    {
      id: 'prod_seed_1',
      nome: 'Arroz Tipo 1 (5kg)',
      categoria: 'Mercearia',
      unidadePadrao: 'pct',
      ultimoPreco: 29.9,
      menorPreco: 26.5,
      ultimoMercado: 'Atacadão',
      ultimaCompraEm: d1,
    },
    {
      id: 'prod_seed_2',
      nome: 'Feijão Carioca (1kg)',
      categoria: 'Mercearia',
      unidadePadrao: 'pct',
      ultimoPreco: 8.49,
      menorPreco: 7.29,
      ultimoMercado: 'Atacadão',
      ultimaCompraEm: d1,
    },
    {
      id: 'prod_seed_3',
      nome: 'Leite Integral',
      categoria: 'Laticínios & Frios',
      unidadePadrao: 'L',
      ultimoPreco: 4.89,
      menorPreco: 4.29,
      ultimoMercado: 'Carrefour',
      ultimaCompraEm: d1,
    },
    {
      id: 'prod_seed_4',
      nome: 'Peito de Frango',
      categoria: 'Açougue & Peixaria',
      unidadePadrao: 'kg',
      ultimoPreco: 21.9,
      menorPreco: 18.9,
      ultimoMercado: 'Atacadão',
      ultimaCompraEm: d2,
    },
    {
      id: 'prod_seed_5',
      nome: 'Banana Prata',
      categoria: 'Hortifruti',
      unidadePadrao: 'kg',
      ultimoPreco: 6.99,
      menorPreco: 5.49,
      ultimoMercado: 'Hortifruti Local',
      ultimaCompraEm: d1,
    },
    {
      id: 'prod_seed_6',
      nome: 'Detergente Líquido',
      categoria: 'Limpeza',
      unidadePadrao: 'un',
      ultimoPreco: 2.79,
      menorPreco: 2.29,
      ultimoMercado: 'Assaí',
      ultimaCompraEm: d2,
    },
    {
      id: 'prod_seed_7',
      nome: 'Café Torrado e Moído (500g)',
      categoria: 'Mercearia',
      unidadePadrao: 'pct',
      ultimoPreco: 22.9,
      menorPreco: 18.9,
      ultimoMercado: 'Carrefour',
      ultimaCompraEm: d3,
    },
  ];

  const itensLista: ItemLista[] = [
    {
      id: 'item_seed_1',
      nome: 'Banana Prata',
      categoria: 'Hortifruti',
      quantidade: 1.5,
      unidade: 'kg',
      precoEstimado: 6.99,
      precoReal: 6.49,
      comprado: true,
      mercado: 'Hortifruti Local',
      observacao: 'Mais maduras',
      criadoEm: nowIso,
      atualizadoEm: nowIso,
    },
    {
      id: 'item_seed_2',
      nome: 'Leite Integral',
      categoria: 'Laticínios & Frios',
      quantidade: 6,
      unidade: 'L',
      precoEstimado: 4.89,
      precoReal: 4.79,
      comprado: true,
      mercado: 'Carrefour',
      observacao: '',
      criadoEm: nowIso,
      atualizadoEm: nowIso,
    },
    {
      id: 'item_seed_3',
      nome: 'Arroz Tipo 1 (5kg)',
      categoria: 'Mercearia',
      quantidade: 1,
      unidade: 'pct',
      precoEstimado: 29.9,
      precoReal: 0,
      comprado: false,
      mercado: 'Atacadão',
      observacao: '',
      criadoEm: nowIso,
      atualizadoEm: nowIso,
    },
    {
      id: 'item_seed_4',
      nome: 'Peito de Frango',
      categoria: 'Açougue & Peixaria',
      quantidade: 2,
      unidade: 'kg',
      precoEstimado: 21.9,
      precoReal: 0,
      comprado: false,
      mercado: 'Atacadão',
      observacao: 'Sem osso',
      criadoEm: nowIso,
      atualizadoEm: nowIso,
    },
    {
      id: 'item_seed_5',
      nome: 'Detergente Líquido',
      categoria: 'Limpeza',
      quantidade: 3,
      unidade: 'un',
      precoEstimado: 2.79,
      precoReal: 0,
      comprado: false,
      mercado: '',
      observacao: 'Neutro',
      criadoEm: nowIso,
      atualizadoEm: nowIso,
    },
  ];

  const compras: Compra[] = [
    {
      id: 'comp_seed_1',
      data: d1,
      mercado: 'Atacadão',
      totalItens: 4,
      valorTotal: 92.23,
      formaPagamento: 'Vale Alimentação',
      observacao: 'Compra semanal',
      criadoEm: `${d1}T18:30:00.000Z`,
      itens: [
        {
          id: 'ic_s1_1',
          compraId: 'comp_seed_1',
          nome: 'Arroz Tipo 1 (5kg)',
          categoria: 'Mercearia',
          quantidade: 1,
          unidade: 'pct',
          precoUnitario: 29.9,
          subtotal: 29.9,
        },
        {
          id: 'ic_s1_2',
          compraId: 'comp_seed_1',
          nome: 'Feijão Carioca (1kg)',
          categoria: 'Mercearia',
          quantidade: 2,
          unidade: 'pct',
          precoUnitario: 8.49,
          subtotal: 16.98,
        },
        {
          id: 'ic_s1_3',
          compraId: 'comp_seed_1',
          nome: 'Leite Integral',
          categoria: 'Laticínios & Frios',
          quantidade: 6,
          unidade: 'L',
          precoUnitario: 4.89,
          subtotal: 29.34,
        },
        {
          id: 'ic_s1_4',
          compraId: 'comp_seed_1',
          nome: 'Banana Prata',
          categoria: 'Hortifruti',
          quantidade: 2.29,
          unidade: 'kg',
          precoUnitario: 6.99,
          subtotal: 16.01,
        },
      ],
    },
    {
      id: 'comp_seed_2',
      data: d2,
      mercado: 'Assaí',
      totalItens: 3,
      valorTotal: 118.42,
      formaPagamento: 'Cartão de Crédito',
      observacao: 'Reposição mês anterior',
      criadoEm: `${d2}T11:15:00.000Z`,
      itens: [
        {
          id: 'ic_s2_1',
          compraId: 'comp_seed_2',
          nome: 'Peito de Frango',
          categoria: 'Açougue & Peixaria',
          quantidade: 3,
          unidade: 'kg',
          precoUnitario: 21.9,
          subtotal: 65.7,
        },
        {
          id: 'ic_s2_2',
          compraId: 'comp_seed_2',
          nome: 'Detergente Líquido',
          categoria: 'Limpeza',
          quantidade: 6,
          unidade: 'un',
          precoUnitario: 2.79,
          subtotal: 16.74,
        },
        {
          id: 'ic_s2_3',
          compraId: 'comp_seed_2',
          nome: 'Sabonete em Barra',
          categoria: 'Higiene Pessoal',
          quantidade: 8,
          unidade: 'un',
          precoUnitario: 4.5,
          subtotal: 35.98,
        },
      ],
    },
    {
      id: 'comp_seed_3',
      data: d3,
      mercado: 'Carrefour',
      totalItens: 2,
      valorTotal: 81.8,
      formaPagamento: 'Pix',
      observacao: '',
      criadoEm: `${d3}T16:45:00.000Z`,
      itens: [
        {
          id: 'ic_s3_1',
          compraId: 'comp_seed_3',
          nome: 'Café Torrado e Moído (500g)',
          categoria: 'Mercearia',
          quantidade: 2,
          unidade: 'pct',
          precoUnitario: 22.9,
          subtotal: 45.8,
        },
        {
          id: 'ic_s3_2',
          compraId: 'comp_seed_3',
          nome: 'Pão de Forma Integral',
          categoria: 'Padaria',
          quantidade: 4,
          unidade: 'pct',
          precoUnitario: 9.0,
          subtotal: 36.0,
        },
      ],
    },
  ];

  return {
    itensLista,
    compras,
    produtos: produtos.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
    configuracoes: {
      orcamentoMensal: 1500,
      mercadoPadrao: 'Atacadão',
    },
  };
}

function loadStore(): BootstrapData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BootstrapData;
      if (parsed && Array.isArray(parsed.itensLista)) {
        return parsed;
      }
    }
  } catch {
    // ignore storage read error
  }
  const seeded = createSeedData();
  saveStore(seeded);
  return seeded;
}

function saveStore(data: BootstrapData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage write error
  }
}

export const mockStore = {
  getBootstrap(): BootstrapData {
    return loadStore();
  },

  addListItem(payload: AddListItemPayload): ItemLista {
    const store = loadStore();
    const now = new Date().toISOString();
    const item: ItemLista = {
      id: genId('item'),
      nome: payload.nome.trim(),
      categoria: payload.categoria || 'Outros',
      quantidade: Math.max(0.01, payload.quantidade ?? 1),
      unidade: payload.unidade || 'un',
      precoEstimado: Math.max(0, payload.precoEstimado ?? 0),
      precoReal: Math.max(0, payload.precoReal ?? 0),
      comprado: Boolean(payload.comprado),
      mercado: (payload.mercado || '').trim(),
      observacao: (payload.observacao || '').trim(),
      criadoEm: now,
      atualizadoEm: now,
    };
    store.itensLista.push(item);
    saveStore(store);
    return item;
  },

  updateListItem(id: string, payload: UpdateListItemPayload): ItemLista {
    const store = loadStore();
    const idx = store.itensLista.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Item não encontrado.');
    const cur = store.itensLista[idx];
    const updated: ItemLista = {
      ...cur,
      nome: payload.nome !== undefined ? payload.nome.trim() || cur.nome : cur.nome,
      categoria: payload.categoria !== undefined ? payload.categoria : cur.categoria,
      quantidade:
        payload.quantidade !== undefined
          ? Math.max(0.01, payload.quantidade)
          : cur.quantidade,
      unidade: payload.unidade !== undefined ? payload.unidade : cur.unidade,
      precoEstimado:
        payload.precoEstimado !== undefined
          ? Math.max(0, payload.precoEstimado)
          : cur.precoEstimado,
      precoReal:
        payload.precoReal !== undefined ? Math.max(0, payload.precoReal) : cur.precoReal,
      comprado: payload.comprado !== undefined ? payload.comprado : cur.comprado,
      mercado: payload.mercado !== undefined ? payload.mercado.trim() : cur.mercado,
      observacao:
        payload.observacao !== undefined ? payload.observacao.trim() : cur.observacao,
      atualizadoEm: new Date().toISOString(),
    };
    store.itensLista[idx] = updated;
    saveStore(store);
    return updated;
  },

  deleteListItem(id: string): { id: string; removed: boolean } {
    const store = loadStore();
    const before = store.itensLista.length;
    store.itensLista = store.itensLista.filter((i) => i.id !== id);
    saveStore(store);
    return { id, removed: store.itensLista.length < before };
  },

  clearBoughtItems(): { removedIds: string[] } {
    const store = loadStore();
    const removedIds = store.itensLista.filter((i) => i.comprado).map((i) => i.id);
    store.itensLista = store.itensLista.filter((i) => !i.comprado);
    saveStore(store);
    return { removedIds };
  },

  finalizePurchase(payload: FinalizePurchasePayload): FinalizePurchaseResult {
    const store = loadStore();
    const idSet = payload.itemIds?.length ? new Set(payload.itemIds) : null;
    const selected = store.itensLista.filter((i) => (idSet ? idSet.has(i.id) : i.comprado));
    if (selected.length === 0) {
      throw new Error('Nenhum item selecionado para finalizar.');
    }

    const compraId = genId('comp');
    const purchaseDate = payload.data || getTodayYmd();
    const mercado = payload.mercado.trim() || 'Mercado não informado';
    let valorTotal = 0;

    const itensCompra: ItemCompra[] = selected.map((item) => {
      const precoUnitario = item.precoReal > 0 ? item.precoReal : item.precoEstimado;
      const subtotal = Math.round(item.quantidade * precoUnitario * 100) / 100;
      valorTotal += subtotal;
      return {
        id: genId('ic'),
        compraId,
        nome: item.nome,
        categoria: item.categoria,
        quantidade: item.quantidade,
        unidade: item.unidade,
        precoUnitario,
        subtotal,
      };
    });

    valorTotal = Math.round(valorTotal * 100) / 100;

    const compra: Compra = {
      id: compraId,
      data: purchaseDate,
      mercado,
      totalItens: itensCompra.length,
      valorTotal,
      formaPagamento: payload.formaPagamento || 'Outro',
      observacao: (payload.observacao || '').trim(),
      criadoEm: new Date().toISOString(),
      itens: itensCompra,
    };

    store.compras = [compra, ...store.compras];

    const selectedIds = new Set(selected.map((i) => i.id));
    store.itensLista = store.itensLista.filter((i) => !selectedIds.has(i.id));

    for (const pi of itensCompra) {
      const key = pi.nome.trim().toLowerCase();
      const idx = store.produtos.findIndex((p) => p.nome.trim().toLowerCase() === key);
      if (idx >= 0) {
        const cur = store.produtos[idx];
        const nextUltimo = pi.precoUnitario > 0 ? pi.precoUnitario : cur.ultimoPreco;
        const nextMenor =
          pi.precoUnitario > 0
            ? cur.menorPreco > 0
              ? Math.min(cur.menorPreco, pi.precoUnitario)
              : pi.precoUnitario
            : cur.menorPreco;
        store.produtos[idx] = {
          ...cur,
          categoria: pi.categoria || cur.categoria,
          unidadePadrao: pi.unidade || cur.unidadePadrao,
          ultimoPreco: nextUltimo,
          menorPreco: nextMenor,
          ultimoMercado: mercado !== 'Mercado não informado' ? mercado : cur.ultimoMercado,
          ultimaCompraEm: purchaseDate,
        };
      } else {
        store.produtos.push({
          id: genId('prod'),
          nome: pi.nome,
          categoria: pi.categoria,
          unidadePadrao: pi.unidade,
          ultimoPreco: pi.precoUnitario,
          menorPreco: pi.precoUnitario,
          ultimoMercado: mercado !== 'Mercado não informado' ? mercado : '',
          ultimaCompraEm: purchaseDate,
        });
      }
    }

    store.produtos.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    saveStore(store);

    return {
      compra,
      itensLista: store.itensLista,
      produtos: store.produtos,
    };
  },

  deletePurchase(compraId: string): { compraId: string } {
    const store = loadStore();
    store.compras = store.compras.filter((c) => c.id !== compraId);
    saveStore(store);
    return { compraId };
  },

  repeatPurchase(compraId: string): ItemLista[] {
    const store = loadStore();
    const target = store.compras.find((c) => c.id === compraId);
    if (!target) throw new Error('Compra não encontrada.');
    const now = new Date().toISOString();
    const created = target.itens.map((item) => ({
      id: genId('item'),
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
    }));
    store.itensLista.push(...created);
    saveStore(store);
    return created;
  },

  saveProduct(payload: SaveProductPayload): Produto {
    const store = loadStore();
    const menor =
      payload.menorPreco && payload.menorPreco > 0
        ? payload.ultimoPreco > 0
          ? Math.min(payload.menorPreco, payload.ultimoPreco)
          : payload.menorPreco
        : payload.ultimoPreco;

    if (payload.id) {
      const idx = store.produtos.findIndex((p) => p.id === payload.id);
      if (idx === -1) throw new Error('Produto não encontrado.');
      const updated: Produto = {
        ...store.produtos[idx],
        nome: payload.nome.trim(),
        categoria: payload.categoria,
        unidadePadrao: payload.unidadePadrao,
        ultimoPreco: Math.max(0, payload.ultimoPreco),
        menorPreco: Math.max(0, menor),
        ultimoMercado: (payload.ultimoMercado || '').trim(),
        ultimaCompraEm: payload.ultimaCompraEm ?? store.produtos[idx].ultimaCompraEm,
      };
      store.produtos[idx] = updated;
      store.produtos.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      saveStore(store);
      return updated;
    }

    const created: Produto = {
      id: genId('prod'),
      nome: payload.nome.trim(),
      categoria: payload.categoria,
      unidadePadrao: payload.unidadePadrao,
      ultimoPreco: Math.max(0, payload.ultimoPreco),
      menorPreco: Math.max(0, menor),
      ultimoMercado: (payload.ultimoMercado || '').trim(),
      ultimaCompraEm: payload.ultimaCompraEm || '',
    };
    store.produtos.push(created);
    store.produtos.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    saveStore(store);
    return created;
  },

  deleteProduct(id: string): { id: string; removed: boolean } {
    const store = loadStore();
    const before = store.produtos.length;
    store.produtos = store.produtos.filter((p) => p.id !== id);
    saveStore(store);
    return { id, removed: store.produtos.length < before };
  },

  updateSettings(payload: Partial<Configuracoes>): Configuracoes {
    const store = loadStore();
    store.configuracoes = {
      orcamentoMensal:
        payload.orcamentoMensal !== undefined
          ? Math.max(0, payload.orcamentoMensal)
          : store.configuracoes.orcamentoMensal,
      mercadoPadrao:
        payload.mercadoPadrao !== undefined
          ? payload.mercadoPadrao.trim()
          : store.configuracoes.mercadoPadrao,
    };
    saveStore(store);
    return store.configuracoes;
  },
};
