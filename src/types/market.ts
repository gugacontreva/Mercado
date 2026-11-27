export type TabId = 'lista' | 'historico' | 'dashboard' | 'produtos';

export interface ItemLista {
  id: string;
  nome: string;
  categoria: string;
  quantidade: number;
  unidade: string;
  precoEstimado: number;
  precoReal: number;
  comprado: boolean;
  mercado: string;
  observacao: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface ItemCompra {
  id: string;
  compraId: string;
  nome: string;
  categoria: string;
  quantidade: number;
  unidade: string;
  precoUnitario: number;
  subtotal: number;
}

export interface Compra {
  id: string;
  data: string;
  mercado: string;
  totalItens: number;
  valorTotal: number;
  formaPagamento: string;
  observacao: string;
  criadoEm: string;
  itens: ItemCompra[];
}

export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  unidadePadrao: string;
  ultimoPreco: number;
  menorPreco: number;
  ultimoMercado: string;
  ultimaCompraEm: string;
}

export interface Configuracoes {
  orcamentoMensal: number;
  mercadoPadrao: string;
}

export interface BootstrapData {
  itensLista: ItemLista[];
  compras: Compra[];
  produtos: Produto[];
  configuracoes: Configuracoes;
}

export interface AddListItemPayload {
  nome: string;
  categoria?: string;
  quantidade?: number;
  unidade?: string;
  precoEstimado?: number;
  precoReal?: number;
  comprado?: boolean;
  mercado?: string;
  observacao?: string;
}

export interface UpdateListItemPayload {
  nome?: string;
  categoria?: string;
  quantidade?: number;
  unidade?: string;
  precoEstimado?: number;
  precoReal?: number;
  comprado?: boolean;
  mercado?: string;
  observacao?: string;
}

export interface FinalizePurchasePayload {
  itemIds?: string[];
  data: string;
  mercado: string;
  formaPagamento: string;
  observacao?: string;
}

export interface FinalizePurchaseResult {
  compra: Compra;
  itensLista: ItemLista[];
  produtos: Produto[];
}

export interface SaveProductPayload {
  id?: string;
  nome: string;
  categoria: string;
  unidadePadrao: string;
  ultimoPreco: number;
  menorPreco?: number;
  ultimoMercado?: string;
  ultimaCompraEm?: string;
}

export interface CategoriaConfig {
  nome: string;
  badgeClass: string;
  barColor: string;
}

export const CATEGORIAS: CategoriaConfig[] = [
  {
    nome: 'Hortifruti',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    barColor: '#10b981',
  },
  {
    nome: 'Açougue & Peixaria',
    badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    barColor: '#f43f5e',
  },
  {
    nome: 'Laticínios & Frios',
    badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    barColor: '#f59e0b',
  },
  {
    nome: 'Padaria',
    badgeClass: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
    barColor: '#f97316',
  },
  {
    nome: 'Mercearia',
    badgeClass: 'bg-yellow-50 text-yellow-800 ring-1 ring-yellow-200',
    barColor: '#eab308',
  },
  {
    nome: 'Bebidas',
    badgeClass: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
    barColor: '#0ea5e9',
  },
  {
    nome: 'Limpeza',
    badgeClass: 'bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200',
    barColor: '#06b6d4',
  },
  {
    nome: 'Higiene Pessoal',
    badgeClass: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
    barColor: '#8b5cf6',
  },
  {
    nome: 'Congelados',
    badgeClass: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200',
    barColor: '#6366f1',
  },
  {
    nome: 'Pet',
    badgeClass: 'bg-lime-50 text-lime-700 ring-1 ring-lime-200',
    barColor: '#84cc16',
  },
  {
    nome: 'Outros',
    badgeClass: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
    barColor: '#64748b',
  },
];

export function getCategoriaConfig(nome: string): CategoriaConfig {
  return (
    CATEGORIAS.find((c) => c.nome.toLowerCase() === nome.trim().toLowerCase()) ||
    CATEGORIAS[CATEGORIAS.length - 1]
  );
}

export const UNIDADES = [
  'un',
  'kg',
  'g',
  'L',
  'ml',
  'pct',
  'cx',
  'dz',
  'bdj',
  'lata',
] as const;

export const FORMAS_PAGAMENTO = [
  'Cartão de Crédito',
  'Cartão de Débito',
  'Pix',
  'Vale Alimentação',
  'Dinheiro',
  'Outro',
] as const;
