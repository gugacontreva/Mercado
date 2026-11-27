export type SubTabId = 'produtos' | 'lista' | 'precisa-comprar';
export type TabId = SubTabId | 'cota-cafe';
export type DataScope = 'mercado' | 'cafe';

export interface Produto {
  id: string;
  nome: string;
  preco: number;
  mercado: string;
  quantidadeBase: string;
  quantidadePrecisa: string;
  quantidadeComprada: number;
  precisaComprar: boolean;
  comprado: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface AllDataResponse {
  mercado: Produto[];
  cafe: Produto[];
}

export interface AddProductPayload {
  nome: string;
  preco?: number;
  mercado?: string;
  quantidadeBase?: string;
  quantidadePrecisa?: string;
  precisaComprar?: boolean;
}

export interface UpdateProductPayload {
  nome?: string;
  preco?: number;
  mercado?: string;
  quantidadeBase?: string;
  quantidadePrecisa?: string;
  quantidadeComprada?: number;
  precisaComprar?: boolean;
  comprado?: boolean;
}

export interface ClearPurchasedResult {
  updatedCount: number;
  produtos: Produto[];
}

export interface AlertModalState {
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

export interface ConfirmModalState {
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => Promise<void> | void;
}
