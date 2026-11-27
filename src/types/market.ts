export type TabId = 'produtos' | 'lista' | 'precisa-comprar';

export interface Produto {
  id: string;
  nome: string;
  preco: number;
  mercado: string;
  precisaComprar: boolean;
  comprado: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface AddProductPayload {
  nome: string;
  preco: number;
  mercado: string;
  precisaComprar?: boolean;
}

export interface UpdateProductPayload {
  nome?: string;
  preco?: number;
  mercado?: string;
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
