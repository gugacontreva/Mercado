import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertModal } from './components/AlertModal';
import { EditProductModal } from './components/EditProductModal';
import { Header } from './components/Header';
import { ProductFormView } from './components/ProductFormView';
import { ShoppingListTableView } from './components/ShoppingListTableView';
import { ToBuyTableView } from './components/ToBuyTableView';
import { gasApi, isGasEnvironment } from './services/gasApi';
import type {
  AddProductPayload,
  AlertModalState,
  Produto,
  TabId,
  UpdateProductPayload,
} from './types/market';
import { formatBRL } from './utils/format';

type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'nosso_mercado_pepe_theme';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // ignore storage read error
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('produtos');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [editingProduct, setEditingProduct] = useState<Produto | null>(null);
  const [alertModal, setAlertModal] = useState<AlertModalState | null>(null);

  const isGas = useMemo(() => isGasEnvironment(), []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage write error
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const showAlert = useCallback(
    (type: AlertModalState['type'], title: string, message: string) => {
      setAlertModal({ type, title, message });
    },
    []
  );

  const loadProducts = useCallback(
    async (manualRefresh = false) => {
      if (manualRefresh) {
        setSyncing(true);
      } else {
        setLoading(true);
      }

      try {
        const list = await gasApi.getProducts();
        setProdutos(list);
        if (manualRefresh) {
          showAlert(
            'success',
            'Dados sincronizados',
            `Planilha atualizada com sucesso (${list.length} produtos carregados).`
          );
        }
      } catch (err) {
        showAlert(
          'error',
          'Erro ao carregar dados',
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar os produtos da planilha.'
        );
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [showAlert]
  );

  useEffect(() => {
    void loadProducts(false);
  }, [loadProducts]);

  const toBuyCount = useMemo(
    () => produtos.filter((p) => p.precisaComprar).length,
    [produtos]
  );

  const knownMarkets = useMemo(() => {
    const set = new Set<string>();
    for (const p of produtos) {
      if (p.mercado.trim()) set.add(p.mercado.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [produtos]);

  const handleAddProduct = async (payload: AddProductPayload): Promise<boolean> => {
    try {
      const created = await gasApi.addProduct(payload);
      setProdutos((prev) =>
        [...prev, created].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      );
      showAlert(
        'success',
        'Produto cadastrado',
        `"${created.nome}" (${formatBRL(created.preco)}${
          created.mercado ? ` - ${created.mercado}` : ''
        }) foi incluído com sucesso${
          created.precisaComprar ? ' e marcado em "Precisa Comprar".' : '.'
        }`
      );
      return true;
    } catch (err) {
      showAlert(
        'error',
        'Erro ao cadastrar produto',
        err instanceof Error ? err.message : 'Não foi possível incluir o produto.'
      );
      return false;
    }
  };

  const handleToggleNeedsBuy = async (prod: Produto) => {
    const nextValue = !prod.precisaComprar;
    const previous = produtos;

    setProdutos((prev) =>
      prev.map((p) =>
        p.id === prod.id
          ? {
              ...p,
              precisaComprar: nextValue,
              comprado: nextValue ? p.comprado : false,
            }
          : p
      )
    );

    try {
      const updated = await gasApi.updateProduct(prod.id, {
        precisaComprar: nextValue,
      });
      setProdutos((prev) =>
        prev.map((p) => (p.id === prod.id ? updated : p))
      );
    } catch (err) {
      setProdutos(previous);
      showAlert(
        'error',
        'Erro ao atualizar produto',
        err instanceof Error ? err.message : 'Não foi possível atualizar o status.'
      );
    }
  };

  const handleToggleBought = async (prod: Produto) => {
    const nextBought = !prod.comprado;
    const previous = produtos;

    setProdutos((prev) =>
      prev.map((p) => (p.id === prod.id ? { ...p, comprado: nextBought } : p))
    );

    try {
      const updated = await gasApi.updateProduct(prod.id, {
        comprado: nextBought,
      });
      setProdutos((prev) =>
        prev.map((p) => (p.id === prod.id ? updated : p))
      );
    } catch (err) {
      setProdutos(previous);
      showAlert(
        'error',
        'Erro ao riscar item',
        err instanceof Error ? err.message : 'Não foi possível atualizar o item.'
      );
    }
  };

  const handleSaveEdit = async (id: string, payload: UpdateProductPayload) => {
    try {
      const updated = await gasApi.updateProduct(id, payload);
      setProdutos((prev) =>
        prev
          .map((p) => (p.id === id ? updated : p))
          .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      );
      showAlert(
        'success',
        'Produto atualizado',
        `"${updated.nome}" atualizado para ${formatBRL(updated.preco)}${
          updated.mercado ? ` em ${updated.mercado}` : ''
        }.`
      );
    } catch (err) {
      showAlert(
        'error',
        'Erro ao editar produto',
        err instanceof Error ? err.message : 'Não foi possível salvar as alterações.'
      );
      throw err;
    }
  };

  const handleDeleteProduct = async (prod: Produto) => {
    const previous = produtos;
    setProdutos((prev) => prev.filter((p) => p.id !== prod.id));
    try {
      await gasApi.deleteProduct(prod.id);
      showAlert(
        'info',
        'Produto excluído',
        `"${prod.nome}" foi removido permanentemente do cadastro.`
      );
    } catch (err) {
      setProdutos(previous);
      showAlert(
        'error',
        'Erro ao excluir produto',
        err instanceof Error ? err.message : 'Não foi possível excluir o produto.'
      );
    }
  };

  const handleRemoveFromToBuy = async (prod: Produto) => {
    const previous = produtos;
    setProdutos((prev) =>
      prev.map((p) =>
        p.id === prod.id ? { ...p, precisaComprar: false, comprado: false } : p
      )
    );
    try {
      const updated = await gasApi.updateProduct(prod.id, {
        precisaComprar: false,
        comprado: false,
      });
      setProdutos((prev) =>
        prev.map((p) => (p.id === prod.id ? updated : p))
      );
      showAlert(
        'info',
        'Item retirado da compra',
        `"${updated.nome}" foi removido da lista "Precisa Comprar", mas continua salvo no cadastro.`
      );
    } catch (err) {
      setProdutos(previous);
      showAlert(
        'error',
        'Erro ao remover item',
        err instanceof Error ? err.message : 'Não foi possível remover o item.'
      );
    }
  };

  const handleClearPurchased = async () => {
    try {
      const result = await gasApi.clearPurchasedFlags();
      setProdutos(result.produtos);
      showAlert(
        'success',
        'Lista limpa com sucesso',
        `${result.updatedCount} ${
          result.updatedCount === 1
            ? 'item riscado foi concluído e retirado'
            : 'itens riscados foram concluídos e retirados'
        } de "Precisa Comprar".`
      );
    } catch (err) {
      showAlert(
        'error',
        'Erro ao limpar lista',
        err instanceof Error
          ? err.message
          : 'Não foi possível limpar os itens riscados.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalProductsCount={produtos.length}
        toBuyCount={toBuyCount}
        isGas={isGas}
        isSyncing={syncing}
        onRefresh={() => void loadProducts(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        {loading ? (
          <div className="space-y-4">
            <div className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
              <div className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'produtos' && (
              <ProductFormView
                totalProductsCount={produtos.length}
                toBuyCount={toBuyCount}
                knownMarkets={knownMarkets}
                onAddProduct={handleAddProduct}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'lista' && (
              <ShoppingListTableView
                produtos={produtos}
                onToggleNeedsBuy={handleToggleNeedsBuy}
                onEditProduct={setEditingProduct}
                onDeleteProduct={handleDeleteProduct}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'precisa-comprar' && (
              <ToBuyTableView
                produtos={produtos}
                onToggleBought={handleToggleBought}
                onEditProduct={setEditingProduct}
                onRemoveFromToBuy={handleRemoveFromToBuy}
                onClearPurchased={handleClearPurchased}
                onNavigate={setActiveTab}
              />
            )}
          </>
        )}
      </main>

      <EditProductModal
        produto={editingProduct}
        knownMarkets={knownMarkets}
        onClose={() => setEditingProduct(null)}
        onSave={handleSaveEdit}
      />

      <AlertModal
        alert={alertModal}
        onClose={() => setAlertModal(null)}
      />
    </div>
  );
}
