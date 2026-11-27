import type {
  AddProductPayload,
  AllDataResponse,
  ClearPurchasedResult,
  DataScope,
  Produto,
  UpdateProductPayload,
} from '../types/market';
import { mockStore } from './mockStore';

interface GasScriptRunner {
  withSuccessHandler: (cb: (result: string) => void) => GasScriptRunner;
  withFailureHandler: (cb: (error: unknown) => void) => GasScriptRunner;
  [fnName: string]: ((...args: unknown[]) => void) | unknown;
}

declare global {
  interface Window {
    google?: {
      script?: {
        run?: GasScriptRunner;
      };
    };
  }
}

interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function isGasEnvironment(): boolean {
  return typeof window !== 'undefined' && Boolean(window.google?.script?.run);
}

function callGas<T>(functionName: string, ...args: unknown[]): Promise<T> {
  return new Promise((resolve, reject) => {
    const runner = window.google?.script?.run;
    if (!runner) {
      reject(new Error('Ambiente Google Apps Script não disponível.'));
      return;
    }

    const configured = runner
      .withSuccessHandler((rawResponse: string) => {
        try {
          const parsed = JSON.parse(rawResponse) as ApiEnvelope<T>;
          if (!parsed.ok) {
            reject(
              new Error(parsed.error || 'Erro desconhecido no servidor Apps Script.')
            );
            return;
          }
          resolve(parsed.data as T);
        } catch (err) {
          reject(
            new Error(
              `Falha ao interpretar resposta de ${functionName}: ${
                err instanceof Error ? err.message : String(err)
              }`
            )
          );
        }
      })
      .withFailureHandler((err: unknown) => {
        const message =
          err instanceof Error
            ? err.message
            : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : String(err);
        reject(new Error(message || `Falha ao executar ${functionName}.`));
      });

    const fn = configured[functionName];
    if (typeof fn !== 'function') {
      reject(new Error(`Função GAS não encontrada: ${functionName}`));
      return;
    }
    (fn as (...callArgs: unknown[]) => void)(...args);
  });
}

async function delayLocal<T>(fn: () => T): Promise<T> {
  await new Promise((r) => setTimeout(r, 80));
  return fn();
}

export const gasApi = {
  getAllData(): Promise<AllDataResponse> {
    if (isGasEnvironment()) {
      return callGas<AllDataResponse>('apiGetAllData');
    }
    return delayLocal(() => mockStore.getAllData());
  },

  getProducts(scope: DataScope = 'mercado'): Promise<Produto[]> {
    if (isGasEnvironment()) {
      return callGas<Produto[]>('apiGetProducts', scope);
    }
    return delayLocal(() => mockStore.getProducts(scope));
  },

  addProduct(
    payload: AddProductPayload,
    scope: DataScope = 'mercado'
  ): Promise<Produto> {
    if (isGasEnvironment()) {
      return callGas<Produto>('apiAddProduct', payload, scope);
    }
    return delayLocal(() => mockStore.addProduct(payload, scope));
  },

  updateProduct(
    id: string,
    payload: UpdateProductPayload,
    scope: DataScope = 'mercado'
  ): Promise<Produto> {
    if (isGasEnvironment()) {
      return callGas<Produto>('apiUpdateProduct', id, payload, scope);
    }
    return delayLocal(() => mockStore.updateProduct(id, payload, scope));
  },

  deleteProduct(
    id: string,
    scope: DataScope = 'mercado'
  ): Promise<{ id: string; removed: boolean }> {
    if (isGasEnvironment()) {
      return callGas<{ id: string; removed: boolean }>(
        'apiDeleteProduct',
        id,
        scope
      );
    }
    return delayLocal(() => mockStore.deleteProduct(id, scope));
  },

  clearPurchasedFlags(
    scope: DataScope = 'mercado'
  ): Promise<ClearPurchasedResult> {
    if (isGasEnvironment()) {
      return callGas<ClearPurchasedResult>('apiClearPurchasedFlags', scope);
    }
    return delayLocal(() => mockStore.clearPurchasedFlags(scope));
  },
};
