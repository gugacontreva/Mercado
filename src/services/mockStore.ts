import type {
  AddProductPayload,
  ClearPurchasedResult,
  Produto,
  UpdateProductPayload,
} from '../types/market';

const STORAGE_KEY = 'meu_mercado_produtos_v2';

function genId(): string {
  return `prod_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createSeedProducts(): Produto[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'prod_seed_1',
      nome: 'Arroz Tipo 1 (5kg)',
      preco: 29.9,
      mercado: 'Atacadão',
      precisaComprar: true,
      comprado: false,
      criadoEm: now,
      atualizadoEm: now,
    },
    {
      id: 'prod_seed_2',
      nome: 'Feijão Carioca (1kg)',
      preco: 8.49,
      mercado: 'Atacadão',
      precisaComprar: true,
      comprado: false,
      criadoEm: now,
      atualizadoEm: now,
    },
    {
      id: 'prod_seed_3',
      nome: 'Leite Integral (1L)',
      preco: 4.89,
      mercado: 'Carrefour',
      precisaComprar: true,
      comprado: true,
      criadoEm: now,
      atualizadoEm: now,
    },
    {
      id: 'prod_seed_4',
      nome: 'Peito de Frango (1kg)',
      preco: 21.9,
      mercado: 'Assaí',
      precisaComprar: false,
      comprado: false,
      criadoEm: now,
      atualizadoEm: now,
    },
    {
      id: 'prod_seed_5',
      nome: 'Café Torrado e Moído (500g)',
      preco: 22.9,
      mercado: 'Carrefour',
      precisaComprar: false,
      comprado: false,
      criadoEm: now,
      atualizadoEm: now,
    },
  ].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

function loadProducts(): Produto[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Produto[];
      if (Array.isArray(parsed)) {
        return parsed.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      }
    }
  } catch {
    // ignore storage read error
  }
  const seeded = createSeedProducts();
  saveProducts(seeded);
  return seeded;
}

function saveProducts(produtos: Produto[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(produtos));
  } catch {
    // ignore storage write error
  }
}

export const mockStore = {
  getProducts(): Produto[] {
    return loadProducts();
  },

  addProduct(payload: AddProductPayload): Produto {
    const nome = payload.nome.trim();
    if (!nome) throw new Error('O nome do produto é obrigatório.');

    const list = loadProducts();
    const now = new Date().toISOString();
    const created: Produto = {
      id: genId(),
      nome,
      preco: Math.max(0, Math.round((payload.preco || 0) * 100) / 100),
      mercado: (payload.mercado || '').trim(),
      precisaComprar: Boolean(payload.precisaComprar),
      comprado: false,
      criadoEm: now,
      atualizadoEm: now,
    };

    list.push(created);
    list.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    saveProducts(list);
    return created;
  },

  updateProduct(id: string, payload: UpdateProductPayload): Produto {
    const list = loadProducts();
    const idx = list.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Produto não encontrado.');

    const cur = list[idx];
    const nextNome =
      payload.nome !== undefined ? payload.nome.trim() : cur.nome;
    if (!nextNome) throw new Error('O nome do produto não pode ficar vazio.');

    const nextPrecisaComprar =
      payload.precisaComprar !== undefined
        ? payload.precisaComprar
        : cur.precisaComprar;
    const nextComprado = nextPrecisaComprar
      ? payload.comprado !== undefined
        ? payload.comprado
        : cur.comprado
      : false;

    const updated: Produto = {
      ...cur,
      nome: nextNome,
      preco:
        payload.preco !== undefined
          ? Math.max(0, Math.round(payload.preco * 100) / 100)
          : cur.preco,
      mercado:
        payload.mercado !== undefined ? payload.mercado.trim() : cur.mercado,
      precisaComprar: nextPrecisaComprar,
      comprado: nextComprado,
      atualizadoEm: new Date().toISOString(),
    };

    list[idx] = updated;
    list.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    saveProducts(list);
    return updated;
  },

  deleteProduct(id: string): { id: string; removed: boolean } {
    const list = loadProducts();
    const next = list.filter((p) => p.id !== id);
    saveProducts(next);
    return { id, removed: next.length < list.length };
  },

  clearPurchasedFlags(): ClearPurchasedResult {
    const list = loadProducts();
    const now = new Date().toISOString();
    let updatedCount = 0;

    const next = list.map((p) => {
      if (p.precisaComprar && p.comprado) {
        updatedCount++;
        return {
          ...p,
          precisaComprar: false,
          comprado: false,
          atualizadoEm: now,
        };
      }
      return p;
    });

    saveProducts(next);
    return { updatedCount, produtos: next };
  },
};
