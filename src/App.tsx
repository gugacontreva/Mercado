import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertModal } from './components/AlertModal';
import { ConfirmModal } from './components/ConfirmModal';
import { CotaCafeView } from './components/CotaCafeView';
import { EditProductModal } from './components/EditProductModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ProductFormView } from './components/ProductFormView';
import { ShoppingListTableView } from './components/ShoppingListTableView';
import { ToBuyTableView } from './components/ToBuyTableView';
import { gasApi, isGasEnvironment } from './services/gasApi';
import type {
  AddProductPayload,
  AlertModalState,
  ConfirmModalState,
  DataScope,
  Produto,
  TabId,
  UpdateProductPayload,
} from './types/market';
import { formatBRL, normalizeProductNameKey } from './utils/format';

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

  const [mercadoProdutos, setMercadoProdutos] = useState<Produto[]>([]);
  const [cafeProdutos, setCafeProdutos] = useState<Produto[]>([]);

  const [editingTarget, setEditingTarget] = useState<{
    produto: Produto;
    scope: DataScope;
  } | null>(null);
  const [alertModal, setAlertModal] = useState<AlertModalState | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);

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

  const loadAllData = useCallback(
    async (manualRefresh = false) => {
      if (manualRefresh) {
        setSyncing(true);
      } else {
        setLoading(true);
      }

      try {
        const data = await gasApi.getAllData();
        setMercadoProdutos(data.mercado);
        setCafeProdutos(data.cafe);
        if (manualRefresh) {
          showAlert(
            'success',
            'Dados sincronizados',
            `Planilha atualizada (${data.mercado.length} itens no Mercado e ${data.cafe.length} na Cota do Café).`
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
    void loadAllData(false);
  }, [loadAllData]);

  const mercadoToBuyCount = useMemo(
    () => mercadoProdutos.filter((p) => p.precisaComprar).length,
    [mercadoProdutos]
  );

  const cafeToBuyCount = useMemo(
    () => cafeProdutos.filter((p) => p.precisaComprar).length,
    [cafeProdutos]
  );

  const knownMarkets = useMemo(() => {
    const set = new Set<string>();
    for (const p of [...mercadoProdutos, ...cafeProdutos]) {
      if (p.mercado.trim()) set.add(p.mercado.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [mercadoProdutos, cafeProdutos]);

  const getStatePair = (scope: DataScope) =>
    scope === 'cafe'
      ? { list: cafeProdutos, setList: setCafeProdutos }
      : { list: mercadoProdutos, setList: setMercadoProdutos };

  const handleAddProduct = async (
    payload: AddProductPayload,
    scope: DataScope
  ): Promise<boolean> => {
    const { list, setList } = getStatePair(scope);
    const candidateKey = normalizeProductNameKey(payload.nome);
    const alreadyExists = list.some(
      (p) => normalizeProductNameKey(p.nome) === candidateKey
    );

    if (alreadyExists) {
      showAlert(
        'error',
        'Produto já cadastrado',
        `O produto "${payload.nome.trim()}" já está cadastrado nesta lista. Não é permitido incluir o mesmo produto duas vezes.`
      );
      return false;
    }

    try {
      const created = await gasApi.addProduct(payload, scope);
      setList((prev) =>
        [...prev, created].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      );
      const priceSummary =
        created.preco > 0 ? formatBRL(created.preco) : 'Sem preço';
      showAlert(
        'success',
        'Produto cadastrado',
        `"${created.nome}" (${priceSummary}${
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

  const handleToggleNeedsBuy = async (prod: Produto, scope: DataScope) => {
    const { list, setList } = getStatePair(scope);
    const nextValue = !prod.precisaComprar;
    const previous = list;

    setList((prev) =>
      prev.map((p) =>
        p.id === prod.id
          ? {
              ...p,
              precisaComprar: nextValue,
              comprado: nextValue ? p.comprado : false,
              quantidadeComprada: nextValue ? p.quantidadeComprada : 1,
            }
          : p
      )
    );

    try {
      const updated = await gasApi.updateProduct(
        prod.id,
        { precisaComprar: nextValue },
        scope
      );
      setList((prev) => prev.map((p) => (p.id === prod.id ? updated : p)));
    } catch (err) {
      setList(previous);
      showAlert(
        'error',
        'Erro ao atualizar produto',
        err instanceof Error ? err.message : 'Não foi possível atualizar o status.'
      );
    }
  };

  const handleToggleBought = async (prod: Produto, scope: DataScope) => {
    const { list, setList } = getStatePair(scope);
    const nextBought = !prod.comprado;
    const previous = list;

    setList((prev) =>
      prev.map((p) => (p.id === prod.id ? { ...p, comprado: nextBought } : p))
    );

    try {
      const updated = await gasApi.updateProduct(
        prod.id,
        { comprado: nextBought },
        scope
      );
      setList((prev) => prev.map((p) => (p.id === prod.id ? updated : p)));
    } catch (err) {
      setList(previous);
      showAlert(
        'error',
        'Erro ao riscar item',
        err instanceof Error ? err.message : 'Não foi possível atualizar o item.'
      );
    }
  };

  const handleUpdateQuantityPrecisa = async (
    prod: Produto,
    quantidadePrecisa: string,
    scope: DataScope
  ) => {
    const { list, setList } = getStatePair(scope);
    const previous = list;

    setList((prev) =>
      prev.map((p) =>
        p.id === prod.id ? { ...p, quantidadePrecisa } : p
      )
    );

    try {
      const updated = await gasApi.updateProduct(
        prod.id,
        { quantidadePrecisa },
        scope
      );
      setList((prev) => prev.map((p) => (p.id === prod.id ? updated : p)));
    } catch (err) {
      setList(previous);
      showAlert(
        'error',
        'Erro ao atualizar quantidade',
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar a quantidade que precisa.'
      );
    }
  };

  const handleUpdateQuantityBought = async (
    prod: Produto,
    quantidadeComprada: number,
    scope: DataScope
  ) => {
    const { list, setList } = getStatePair(scope);
    const previous = list;

    setList((prev) =>
      prev.map((p) =>
        p.id === prod.id ? { ...p, quantidadeComprada } : p
      )
    );

    try {
      const updated = await gasApi.updateProduct(
        prod.id,
        { quantidadeComprada },
        scope
      );
      setList((prev) => prev.map((p) => (p.id === prod.id ? updated : p)));
    } catch (err) {
      setList(previous);
      showAlert(
        'error',
        'Erro ao atualizar quantidade comprada',
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar a quantidade comprada.'
      );
    }
  };

  const handleSaveEdit = async (id: string, payload: UpdateProductPayload) => {
    if (!editingTarget) return;
    const { scope } = editingTarget;
    const { list, setList } = getStatePair(scope);

    if (payload.nome !== undefined) {
      const nextKey = normalizeProductNameKey(payload.nome);
      const duplicate = list.some(
        (p) => p.id !== id && normalizeProductNameKey(p.nome) === nextKey
      );
      if (duplicate) {
        const msg = `Já existe um produto chamado "${payload.nome.trim()}" nesta lista.`;
        showAlert('error', 'Produto duplicado', msg);
        throw new Error(msg);
      }
    }

    try {
      const updated = await gasApi.updateProduct(id, payload, scope);
      setList((prev) =>
        prev
          .map((p) => (p.id === id ? updated : p))
          .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      );
      const priceSummary =
        updated.preco > 0 ? formatBRL(updated.preco) : 'Sem preço';
      showAlert(
        'success',
        'Produto atualizado',
        `"${updated.nome}" atualizado (${priceSummary}${
          updated.mercado ? ` - ${updated.mercado}` : ''
        }).`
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

  const requestDeleteProduct = (prod: Produto, scope: DataScope) => {
    setConfirmModal({
      title: 'Excluir produto',
      message: `Deseja excluir "${prod.nome}" da lista de produtos? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      variant: 'danger',
      onConfirm: async () => {
        const { list, setList } = getStatePair(scope);
        const previous = list;
        setList((prev) => prev.filter((p) => p.id !== prod.id));
        try {
          await gasApi.deleteProduct(prod.id, scope);
          showAlert(
            'info',
            'Produto excluído',
            `"${prod.nome}" foi removido permanentemente do cadastro.`
          );
        } catch (err) {
          setList(previous);
          showAlert(
            'error',
            'Erro ao excluir produto',
            err instanceof Error
              ? err.message
              : 'Não foi possível excluir o produto.'
          );
        }
      },
    });
  };

  const requestRemoveFromToBuy = (prod: Produto, scope: DataScope) => {
    setConfirmModal({
      title: 'Retirar de Precisa Comprar',
      message: `Deseja retirar "${prod.nome}" de Precisa Comprar? O produto continuará salvo na Lista de Compras.`,
      confirmLabel: 'Retirar',
      variant: 'danger',
      onConfirm: async () => {
        const { list, setList } = getStatePair(scope);
        const previous = list;
        setList((prev) =>
          prev.map((p) =>
            p.id === prod.id
              ? {
                  ...p,
                  precisaComprar: false,
                  comprado: false,
                  quantidadeComprada: 1,
                }
              : p
          )
        );
        try {
          const updated = await gasApi.updateProduct(
            prod.id,
            { precisaComprar: false, comprado: false, quantidadeComprada: 1 },
            scope
          );
          setList((prev) =>
            prev.map((p) => (p.id === prod.id ? updated : p))
          );
          showAlert(
            'info',
            'Item retirado da compra',
            `"${updated.nome}" foi removido da lista "Precisa Comprar", mas continua salvo no cadastro.`
          );
        } catch (err) {
          setList(previous);
          showAlert(
            'error',
            'Erro ao remover item',
            err instanceof Error
              ? err.message
              : 'Não foi possível remover o item.'
          );
        }
      },
    });
  };

  const handleClearPurchased = async (scope: DataScope) => {
    const { setList } = getStatePair(scope);
    try {
      const result = await gasApi.clearPurchasedFlags(scope);
      setList(result.produtos);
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
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalProductsCount={mercadoProdutos.length}
        toBuyCount={mercadoToBuyCount}
        cafeToBuyCount={cafeToBuyCount}
        isGas={isGas}
        isSyncing={syncing}
        onRefresh={() => void loadAllData(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 pb-8 sm:px-6">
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
                totalProductsCount={mercadoProdutos.length}
                toBuyCount={mercadoToBuyCount}
                knownMarkets={knownMarkets}
                onAddProduct={(payload) => handleAddProduct(payload, 'mercado')}
                onGoToList={() => setActiveTab('lista')}
                onGoToToBuy={() => setActiveTab('precisa-comprar')}
              />
            )}

            {activeTab === 'lista' && (
              <ShoppingListTableView
                produtos={mercadoProdutos}
                onToggleNeedsBuy={(prod) => handleToggleNeedsBuy(prod, 'mercado')}
                onEditProduct={(produto) =>
                  setEditingTarget({ produto, scope: 'mercado' })
                }
                onRequestDeleteProduct={(prod) =>
                  requestDeleteProduct(prod, 'mercado')
                }
                onGoToToBuy={() => setActiveTab('precisa-comprar')}
              />
            )}

            {activeTab === 'precisa-comprar' && (
              <ToBuyTableView
                produtos={mercadoProdutos}
                onToggleBought={(prod) => handleToggleBought(prod, 'mercado')}
                onUpdateQuantityBought={(prod, qty) =>
                  handleUpdateQuantityBought(prod, qty, 'mercado')
                }
                onEditProduct={(produto) =>
                  setEditingTarget({ produto, scope: 'mercado' })
                }
                onRequestRemoveFromToBuy={(prod) =>
                  requestRemoveFromToBuy(prod, 'mercado')
                }
                onClearPurchased={() => handleClearPurchased('mercado')}
                onGoToList={() => setActiveTab('lista')}
              />
            )}

            {activeTab === 'cota-cafe' && (
              <CotaCafeView
                produtos={cafeProdutos}
                knownMarkets={knownMarkets}
                onAddProduct={(payload) => handleAddProduct(payload, 'cafe')}
                onToggleNeedsBuy={(prod) => handleToggleNeedsBuy(prod, 'cafe')}
                onToggleBought={(prod) => handleToggleBought(prod, 'cafe')}
                onUpdateQuantityPrecisa={(prod, qty) =>
                  handleUpdateQuantityPrecisa(prod, qty, 'cafe')
                }
                onUpdateQuantityBought={(prod, qty) =>
                  handleUpdateQuantityBought(prod, qty, 'cafe')
                }
                onEditProduct={(produto) =>
                  setEditingTarget({ produto, scope: 'cafe' })
                }
                onRequestDeleteProduct={(prod) =>
                  requestDeleteProduct(prod, 'cafe')
                }
                onRequestRemoveFromToBuy={(prod) =>
                  requestRemoveFromToBuy(prod, 'cafe')
                }
                onClearPurchased={() => handleClearPurchased('cafe')}
              />
            )}
          </>
        )}
      </main>

      <Footer />

      <EditProductModal
        produto={editingTarget?.produto ?? null}
        knownMarkets={knownMarkets}
        showQuantities={editingTarget?.scope === 'cafe'}
        onClose={() => setEditingTarget(null)}
        onSave={handleSaveEdit}
      />

      <ConfirmModal
        confirmState={confirmModal}
        onClose={() => setConfirmModal(null)}
      />

      <AlertModal
        alert={alertModal}
        onClose={() => setAlertModal(null)}
      />
    </div>
  );
}
