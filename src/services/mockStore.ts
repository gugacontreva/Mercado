import type {
  AddProductPayload,
  AllDataResponse,
  ClearPurchasedResult,
  DataScope,
  Produto,
  UpdateProductPayload,
} from '../types/market';
import { normalizeProductNameKey } from '../utils/format';

const STORAGE_KEYS: Record<DataScope, string> = {
  mercado: 'meu_mercado_produtos_v2',
  cafe: 'nosso_mercado_cota_cafe_v1',
};

function genId(scope: DataScope): string {
  const prefix = scope === 'cafe' ? 'cafe' : 'prod';
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createSeedProducts(scope: DataScope): Produto[] {
  const now = new Date().toISOString();

  if (scope === 'cafe') {
    return [
      {
        id: 'cafe_seed_1',
        nome: 'Café Torrado e Moído (500g)',
        preco: 22.9,
        mercado: 'Carrefour',
        quantidadeBase: '4',
        quantidadePrecisa: '2',
        quantidadeComprada: 2,
        precisaComprar: true,
        comprado: false,
        criadoEm: now,
        atualizadoEm: now,
      },
      {
        id: 'cafe_seed_2',
        nome: 'Açúcar Refinado (1kg)',
        preco: 4.99,
        mercado: 'Atacadão',
        quantidadeBase: '3',
        quantidadePrecisa: '1',
        quantidadeComprada: 1,
        precisaComprar: true,
        comprado: false,
        criadoEm: now,
        atualizadoEm: now,
      },
      {
        id: 'cafe_seed_3',
        nome: 'Filtro de Papel nº 103 (30un)',
        preco: 6.49,
        mercado: 'Assaí',
        quantidadeBase: '2',
        quantidadePrecisa: '',
        quantidadeComprada: 1,
        precisaComprar: false,
        comprado: false,
        criadoEm: now,
        atualizadoEm: now,
      },
      {
        id: 'cafe_seed_4',
        nome: 'Leite Integral (1L)',
        preco: 4.89,
        mercado: 'Carrefour',
        quantidadeBase: '6',
        quantidadePrecisa: '',
        quantidadeComprada: 1,
        precisaComprar: false,
        comprado: false,
        criadoEm: now,
        atualizadoEm: now,
      },
      {
        id: 'cafe_seed_5',
        nome: 'Biscoito Cream Cracker',
        preco: 5.79,
        mercado: 'Atacadão',
        quantidadeBase: '4',
        quantidadePrecisa: '',
        quantidadeComprada: 1,
        precisaComprar: false,
        comprado: false,
        criadoEm: now,
        atualizadoEm: now,
      },
    ].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }

  return [
    {
      id: 'prod_seed_1',
      nome: 'Arroz Tipo 1 (5kg)',
      preco: 29.9,
      mercado: 'Atacadão',
      quantidadeBase: '',
      quantidadePrecisa: '',
      quantidadeComprada: 1,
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
      quantidadeBase: '',
      quantidadePrecisa: '',
      quantidadeComprada: 2,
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
      quantidadeBase: '',
      quantidadePrecisa: '',
      quantidadeComprada: 6,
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
      quantidadeBase: '',
      quantidadePrecisa: '',
      quantidadeComprada: 1,
      precisaComprar: false,
      comprado: false,
      criadoEm: now,
      atualizadoEm: now,
    },
    {
      id: 'prod_seed_5',
      nome: 'Detergente Líquido',
      preco: 2.79,
      mercado: 'Assaí',
      quantidadeBase: '',
      quantidadePrecisa: '',
      quantidadeComprada: 1,
      precisaComprar: false,
      comprado: false,
      criadoEm: now,
      atualizadoEm: now,
    },
  ].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

function normalizeLocalProduct(p: Partial<Produto>): Produto {
  const rawQty = p.quantidadeComprada;
  const qty =
    rawQty === undefined || rawQty === null || Number.isNaN(Number(rawQty))
      ? 1
      : Math.max(0, Math.round(Number(rawQty) * 100) / 100);

  return {
    id: String(p.id || ''),
    nome: String(p.nome || '').trim(),
    preco: Math.max(0, Math.round((Number(p.preco) || 0) * 100) / 100),
    mercado: String(p.mercado || '').trim(),
    quantidadeBase: String(p.quantidadeBase || '').trim(),
    quantidadePrecisa: String(p.quantidadePrecisa || '').trim(),
    quantidadeComprada: qty,
    precisaComprar: Boolean(p.precisaComprar),
    comprado: p.precisaComprar ? Boolean(p.comprado) : false,
    criadoEm: String(p.criadoEm || ''),
    atualizadoEm: String(p.atualizadoEm || ''),
  };
}

function loadProducts(scope: DataScope): Produto[] {
  const key = STORAGE_KEYS[scope];
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Produto>[];
      if (Array.isArray(parsed)) {
        return parsed
          .map(normalizeLocalProduct)
          .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      }
    }
  } catch {
    // ignore storage read error
  }
  const seeded = createSeedProducts(scope);
  saveProducts(scope, seeded);
  return seeded;
}

function saveProducts(scope: DataScope, produtos: Produto[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS[scope], JSON.stringify(produtos));
  } catch {
    // ignore storage write error
  }
}

export const mockStore = {
  getAllData(): AllDataResponse {
    return {
      mercado: loadProducts('mercado'),
      cafe: loadProducts('cafe'),
    };
  },

  getProducts(scope: DataScope = 'mercado'): Produto[] {
    return loadProducts(scope);
  },

  addProduct(payload: AddProductPayload, scope: DataScope = 'mercado'): Produto {
    const nome = payload.nome.trim();
    if (!nome) throw new Error('O nome do produto é obrigatório.');

    const list = loadProducts(scope);
    const key = normalizeProductNameKey(nome);
    if (list.some((p) => normalizeProductNameKey(p.nome) === key)) {
      throw new Error(`O produto "${nome}" já está cadastrado nesta lista.`);
    }

    const now = new Date().toISOString();
    const created: Produto = {
      id: genId(scope),
      nome,
      preco: Math.max(0, Math.round((payload.preco ?? 0) * 100) / 100),
      mercado: (payload.mercado || '').trim(),
      quantidadeBase: (payload.quantidadeBase || '').trim(),
      quantidadePrecisa: (payload.quantidadePrecisa || '').trim(),
      quantidadeComprada: 1,
      precisaComprar: Boolean(payload.precisaComprar),
      comprado: false,
      criadoEm: now,
      atualizadoEm: now,
    };

    list.push(created);
    list.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    saveProducts(scope, list);
    return created;
  },

  updateProduct(
    id: string,
    payload: UpdateProductPayload,
    scope: DataScope = 'mercado'
  ): Produto {
    const list = loadProducts(scope);
    const idx = list.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Produto não encontrado.');

    const cur = list[idx];
    const nextNome =
      payload.nome !== undefined ? payload.nome.trim() : cur.nome;
    if (!nextNome) throw new Error('O nome do produto não pode ficar vazio.');

    if (payload.nome !== undefined) {
      const nextKey = normalizeProductNameKey(nextNome);
      if (
        list.some(
          (p) => p.id !== id && normalizeProductNameKey(p.nome) === nextKey
        )
      ) {
        throw new Error(
          `O produto "${nextNome}" já está cadastrado nesta lista.`
        );
      }
    }

    const nextPrecisaComprar =
      payload.precisaComprar !== undefined
        ? payload.precisaComprar
        : cur.precisaComprar;
    const nextComprado = nextPrecisaComprar
      ? payload.comprado !== undefined
        ? payload.comprado
        : cur.comprado
      : false;
    const nextQuantidadeComprada = nextPrecisaComprar
      ? payload.quantidadeComprada !== undefined
        ? Math.max(0, Math.round(payload.quantidadeComprada * 100) / 100)
        : cur.quantidadeComprada
      : 1;

    const updated: Produto = {
      ...cur,
      nome: nextNome,
      preco:
        payload.preco !== undefined
          ? Math.max(0, Math.round(payload.preco * 100) / 100)
          : cur.preco,
      mercado:
        payload.mercado !== undefined ? payload.mercado.trim() : cur.mercado,
      quantidadeBase:
        payload.quantidadeBase !== undefined
          ? payload.quantidadeBase.trim()
          : cur.quantidadeBase,
      quantidadePrecisa:
        payload.quantidadePrecisa !== undefined
          ? payload.quantidadePrecisa.trim()
          : cur.quantidadePrecisa,
      quantidadeComprada: nextQuantidadeComprada,
      precisaComprar: nextPrecisaComprar,
      comprado: nextComprado,
      atualizadoEm: new Date().toISOString(),
    };

    list[idx] = updated;
    list.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    saveProducts(scope, list);
    return updated;
  },

  deleteProduct(
    id: string,
    scope: DataScope = 'mercado'
  ): { id: string; removed: boolean } {
    const list = loadProducts(scope);
    const next = list.filter((p) => p.id !== id);
    saveProducts(scope, next);
    return { id, removed: next.length < list.length };
  },

  clearPurchasedFlags(scope: DataScope = 'mercado'): ClearPurchasedResult {
    const list = loadProducts(scope);
    const now = new Date().toISOString();
    let updatedCount = 0;

    const next = list.map((p) => {
      if (p.precisaComprar && p.comprado) {
        updatedCount++;
        return {
          ...p,
          precisaComprar: false,
          comprado: false,
          quantidadeComprada: 1,
          atualizadoEm: now,
        };
      }
      return p;
    });

    saveProducts(scope, next);
    return { updatedCount, produtos: next };
  },
};
