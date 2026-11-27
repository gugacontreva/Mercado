import type {
  AddListItemPayload,
  BootstrapData,
  Configuracoes,
  FinalizePurchasePayload,
  FinalizePurchaseResult,
  ItemLista,
  Produto,
  SaveProductPayload,
  UpdateListItemPayload,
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
            reject(new Error(parsed.error || 'Erro desconhecido no servidor Apps Script.'));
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
  await new Promise((r) => setTimeout(r, 90));
  return fn();
}

export const gasApi = {
  getBootstrap(): Promise<BootstrapData> {
    if (isGasEnvironment()) {
      return callGas<BootstrapData>('apiGetBootstrap');
    }
    return delayLocal(() => mockStore.getBootstrap());
  },

  addListItem(payload: AddListItemPayload): Promise<ItemLista> {
    if (isGasEnvironment()) {
      return callGas<ItemLista>('apiAddListItem', payload);
    }
    return delayLocal(() => mockStore.addListItem(payload));
  },

  updateListItem(id: string, payload: UpdateListItemPayload): Promise<ItemLista> {
    if (isGasEnvironment()) {
      return callGas<ItemLista>('apiUpdateListItem', id, payload);
    }
    return delayLocal(() => mockStore.updateListItem(id, payload));
  },

  deleteListItem(id: string): Promise<{ id: string; removed: boolean }> {
    if (isGasEnvironment()) {
      return callGas<{ id: string; removed: boolean }>('apiDeleteListItem', id);
    }
    return delayLocal(() => mockStore.deleteListItem(id));
  },

  clearBoughtItems(): Promise<{ removedIds: string[] }> {
    if (isGasEnvironment()) {
      return callGas<{ removedIds: string[] }>('apiClearBoughtItems');
    }
    return delayLocal(() => mockStore.clearBoughtItems());
  },

  finalizePurchase(payload: FinalizePurchasePayload): Promise<FinalizePurchaseResult> {
    if (isGasEnvironment()) {
      return callGas<FinalizePurchaseResult>('apiFinalizePurchase', payload);
    }
    return delayLocal(() => mockStore.finalizePurchase(payload));
  },

  deletePurchase(compraId: string): Promise<{ compraId: string }> {
    if (isGasEnvironment()) {
      return callGas<{ compraId: string }>('apiDeletePurchase', compraId);
    }
    return delayLocal(() => mockStore.deletePurchase(compraId));
  },

  repeatPurchase(compraId: string): Promise<ItemLista[]> {
    if (isGasEnvironment()) {
      return callGas<ItemLista[]>('apiRepeatPurchase', compraId);
    }
    return delayLocal(() => mockStore.repeatPurchase(compraId));
  },

  saveProduct(payload: SaveProductPayload): Promise<Produto> {
    if (isGasEnvironment()) {
      return callGas<Produto>('apiSaveProduct', payload);
    }
    return delayLocal(() => mockStore.saveProduct(payload));
  },

  deleteProduct(id: string): Promise<{ id: string; removed: boolean }> {
    if (isGasEnvironment()) {
      return callGas<{ id: string; removed: boolean }>('apiDeleteProduct', id);
    }
    return delayLocal(() => mockStore.deleteProduct(id));
  },

  updateSettings(payload: Partial<Configuracoes>): Promise<Configuracoes> {
    if (isGasEnvironment()) {
      return callGas<Configuracoes>('apiUpdateSettings', payload);
    }
    return delayLocal(() => mockStore.updateSettings(payload));
  },
};
