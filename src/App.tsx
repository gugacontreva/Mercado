import { useCallback, useEffect, useMemo, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { FinalizeModal } from './components/FinalizeModal';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { ItemModal } from './components/ItemModal';
import { ProductsView } from './components/ProductsView';
import { ShoppingListView } from './components/ShoppingListView';
import { ToastContainer, type ToastMessage } from './components/Toast';
import { gasApi, isGasEnvironment } from './services/gasApi';
import type {
  AddListItemPayload,
  Compra,
  Configuracoes,
  FinalizePurchasePayload,
  ItemLista,
  Produto,
  SaveProductPayload,
  TabId,
  UpdateListItemPayload,
} from './types/market';
import { getMonthKey, getTodayYmd } from './utils/format';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('lista');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [itensLista, setItensLista] = useState<ItemLista[]>([]);
  const [compras, setCompras] = useState<Compra[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [configuracoes, setConfiguracoes] = useState<Configuracoes>({
    orcamentoMensal: 1500,
    mercadoPadrao: '',
  });

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemLista | null>(null);
  const [finalizeModalOpen, setFinalizeModalOpen] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isGas = useMemo(() => isGasEnvironment(), []);

  const pushToast = useCallback(
    (type: ToastMessage['type'], text: string) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, text }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadAll = useCallback(
    async (silent = false) => {
      if (silent) {
        setSyncing(true);
      } else {
        setLoading(true);
      }

      try {
        const data = await gasApi.getBootstrap();
        setItensLista(data.itensLista);
        setCompras(data.compras);
        setProdutos(data.produtos);
        setConfiguracoes(data.configuracoes);
      } catch (err) {
        pushToast(
          'error',
          err instanceof Error ? err.message : 'Erro ao carregar dados da planilha.'
        );
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [pushToast]
  );

  useEffect(() => {
    void loadAll(false);
  }, [loadAll]);

  const pendingCount = useMemo(
    () => itensLista.filter((i) => !i.comprado).length,
    [itensLista]
  );

  const checkedItems = useMemo(
    () => itensLista.filter((i) => i.comprado),
    [itensLista]
  );

  const monthSpent = useMemo(() => {
    const ym = getMonthKey(getTodayYmd());
    return compras
      .filter((c) => getMonthKey(c.data) === ym)
      .reduce((sum, c) => sum + c.valorTotal, 0);
  }, [compras]);

  const knownMarkets = useMemo(() => {
    const set = new Set<string>();
    if (configuracoes.mercadoPadrao) set.add(configuracoes.mercadoPadrao);
    for (const c of compras) {
      if (c.mercado && c.mercado !== 'Mercado não informado') set.add(c.mercado);
    }
    for (const p of produtos) {
      if (p.ultimoMercado) set.add(p.ultimoMercado);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [compras, produtos, configuracoes.mercadoPadrao]);

  const handleAddListItem = async (payload: AddListItemPayload) => {
    try {
      const created = await gasApi.addListItem(payload);
      setItensLista((prev) => [...prev, created]);
      pushToast('success', `"${created.nome}" adicionado à lista.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Falha ao adicionar item.');
      throw err;
    }
  };

  const handleSaveItemModal = async (
    payload: AddListItemPayload,
    editingId?: string
  ) => {
    if (editingId) {
      await handleUpdateListItem(editingId, payload);
      pushToast('success', `"${payload.nome}" atualizado.`);
    } else {
      await handleAddListItem(payload);
    }
  };

  const handleUpdateListItem = async (id: string, payload: UpdateListItemPayload) => {
    const previous = itensLista;
    setItensLista((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...payload } : item))
    );

    try {
      const updated = await gasApi.updateListItem(id, payload);
      setItensLista((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    } catch (err) {
      setItensLista(previous);
      pushToast('error', err instanceof Error ? err.message : 'Falha ao atualizar item.');
    }
  };

  const handleDeleteListItem = async (id: string) => {
    const previous = itensLista;
    const target = itensLista.find((i) => i.id === id);
    setItensLista((prev) => prev.filter((i) => i.id !== id));

    try {
      await gasApi.deleteListItem(id);
      if (target) {
        pushToast('info', `"${target.nome}" removido da lista.`);
      }
    } catch (err) {
      setItensLista(previous);
      pushToast('error', err instanceof Error ? err.message : 'Falha ao remover item.');
    }
  };

  const handleClearBought = async () => {
    const previous = itensLista;
    setItensLista((prev) => prev.filter((i) => !i.comprado));
    try {
      await gasApi.clearBoughtItems();
      pushToast('info', 'Itens marcados removidos da lista.');
    } catch (err) {
      setItensLista(previous);
      pushToast('error', err instanceof Error ? err.message : 'Falha ao limpar itens.');
    }
  };

  const handleFinalizePurchase = async (payload: FinalizePurchasePayload) => {
    try {
      const result = await gasApi.finalizePurchase(payload);
      setCompras((prev) => [result.compra, ...prev]);
      setItensLista(result.itensLista);
      setProdutos(result.produtos);
      pushToast(
        'success',
        `Compra salva no histórico (${result.compra.totalItens} itens)!`
      );
    } catch (err) {
      pushToast(
        'error',
        err instanceof Error ? err.message : 'Falha ao finalizar a compra.'
      );
      throw err;
    }
  };

  const handleRepeatPurchase = async (compraId: string) => {
    try {
      const created = await gasApi.repeatPurchase(compraId);
      setItensLista((prev) => [...prev, ...created]);
      setActiveTab('lista');
      pushToast(
        'success',
        `${created.length} itens adicionados novamente à sua lista!`
      );
    } catch (err) {
      pushToast(
        'error',
        err instanceof Error ? err.message : 'Falha ao repetir compra.'
      );
    }
  };

  const handleDeletePurchase = async (compraId: string) => {
    const previous = compras;
    setCompras((prev) => prev.filter((c) => c.id !== compraId));
    try {
      await gasApi.deletePurchase(compraId);
      pushToast('info', 'Compra removida do histórico.');
    } catch (err) {
      setCompras(previous);
      pushToast('error', err instanceof Error ? err.message : 'Falha ao excluir compra.');
    }
  };

  const handleSaveProduct = async (payload: SaveProductPayload) => {
    try {
      const saved = await gasApi.saveProduct(payload);
      setProdutos((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        const next = exists
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved];
        return next.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      });
      pushToast('success', `Produto "${saved.nome}" salvo.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Falha ao salvar produto.');
      throw err;
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const previous = produtos;
    setProdutos((prev) => prev.filter((p) => p.id !== id));
    try {
      await gasApi.deleteProduct(id);
      pushToast('info', 'Produto removido do catálogo.');
    } catch (err) {
      setProdutos(previous);
      pushToast('error', err instanceof Error ? err.message : 'Falha ao remover produto.');
    }
  };

  const handleAddProductToList = async (prod: Produto) => {
    await handleAddListItem({
      nome: prod.nome,
      categoria: prod.categoria,
      quantidade: 1,
      unidade: prod.unidadePadrao,
      precoEstimado: prod.ultimoPreco,
      mercado: prod.ultimoMercado,
    });
  };

  const handleUpdateSettings = async (payload: Partial<Configuracoes>) => {
    try {
      const updated = await gasApi.updateSettings(payload);
      setConfiguracoes(updated);
      pushToast('success', 'Orçamento mensal atualizado.');
    } catch (err) {
      pushToast(
        'error',
        err instanceof Error ? err.message : 'Falha ao salvar configurações.'
      );
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pendingCount={pendingCount}
        isGas={isGas}
        isSyncing={syncing}
        onRefresh={() => void loadAll(true)}
      />

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
            <div className="h-16 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            <div className="space-y-2">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'lista' && (
              <ShoppingListView
                items={itensLista}
                produtos={produtos}
                monthSpent={monthSpent}
                monthlyBudget={configuracoes.orcamentoMensal}
                onQuickAdd={handleAddListItem}
                onUpdateItem={handleUpdateListItem}
                onDeleteItem={handleDeleteListItem}
                onClearBought={handleClearBought}
                onOpenNewModal={() => {
                  setEditingItem(null);
                  setItemModalOpen(true);
                }}
                onOpenEditModal={(item) => {
                  setEditingItem(item);
                  setItemModalOpen(true);
                }}
                onOpenFinalize={() => setFinalizeModalOpen(true)}
              />
            )}

            {activeTab === 'historico' && (
              <HistoryView
                compras={compras}
                onRepeatPurchase={handleRepeatPurchase}
                onDeletePurchase={handleDeletePurchase}
              />
            )}

            {activeTab === 'dashboard' && (
              <DashboardView
                compras={compras}
                configuracoes={configuracoes}
                onUpdateSettings={handleUpdateSettings}
              />
            )}

            {activeTab === 'produtos' && (
              <ProductsView
                produtos={produtos}
                onSaveProduct={handleSaveProduct}
                onDeleteProduct={handleDeleteProduct}
                onAddProductToList={handleAddProductToList}
              />
            )}
          </>
        )}
      </main>

      <ItemModal
        isOpen={itemModalOpen}
        editingItem={editingItem}
        produtos={produtos}
        defaultMarket={configuracoes.mercadoPadrao}
        onClose={() => {
          setItemModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItemModal}
      />

      <FinalizeModal
        isOpen={finalizeModalOpen}
        checkedItems={checkedItems}
        knownMarkets={knownMarkets}
        defaultMarket={configuracoes.mercadoPadrao}
        onClose={() => setFinalizeModalOpen(false)}
        onConfirm={handleFinalizePurchase}
      />
    </div>
  );
}
