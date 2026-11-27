import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Edit3,
  Layers,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CATEGORIAS,
  getCategoriaConfig,
  type AddListItemPayload,
  type ItemLista,
  type Produto,
  type UpdateListItemPayload,
} from '../types/market';
import { formatBRL, formatQuantity, parseDecimalInput } from '../utils/format';

interface ShoppingListViewProps {
  items: ItemLista[];
  produtos: Produto[];
  monthSpent: number;
  monthlyBudget: number;
  onQuickAdd: (payload: AddListItemPayload) => Promise<void>;
  onUpdateItem: (id: string, payload: UpdateListItemPayload) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  onClearBought: () => Promise<void>;
  onOpenNewModal: () => void;
  onOpenEditModal: (item: ItemLista) => void;
  onOpenFinalize: () => void;
}

type StatusFilter = 'todos' | 'pendentes' | 'comprados';

interface ListItemRowProps {
  item: ItemLista;
  onToggle: (item: ItemLista) => void;
  onChangeQty: (item: ItemLista, delta: number) => void;
  onCommitPrice: (item: ItemLista, price: number) => void;
  onEdit: (item: ItemLista) => void;
  onDelete: (item: ItemLista) => void;
}

function ListItemRow({
  item,
  onToggle,
  onChangeQty,
  onCommitPrice,
  onEdit,
  onDelete,
}: ListItemRowProps) {
  const activePrice = item.comprado
    ? item.precoReal > 0
      ? item.precoReal
      : item.precoEstimado
    : item.precoEstimado > 0
    ? item.precoEstimado
    : item.precoReal;

  const [priceDraft, setPriceDraft] = useState(
    activePrice > 0 ? activePrice.toFixed(2).replace('.', ',') : ''
  );

  useEffect(() => {
    setPriceDraft(activePrice > 0 ? activePrice.toFixed(2).replace('.', ',') : '');
  }, [activePrice]);

  const catConfig = getCategoriaConfig(item.categoria);
  const lineTotal = item.quantidade * activePrice;

  const commitPrice = () => {
    const parsed = parseDecimalInput(priceDraft);
    if (Math.abs(parsed - activePrice) > 0.001) {
      onCommitPrice(item, parsed);
    } else {
      setPriceDraft(parsed > 0 ? parsed.toFixed(2).replace('.', ',') : '');
    }
  };

  return (
    <div
      className={`group flex flex-col gap-3 rounded-2xl border p-3.5 transition sm:flex-row sm:items-center sm:justify-between ${
        item.comprado
          ? 'border-emerald-200/80 bg-emerald-50/40'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          onClick={() => onToggle(item)}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition ${
            item.comprado
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-slate-300 bg-white text-transparent hover:border-emerald-500'
          }`}
          aria-label={item.comprado ? 'Desmarcar item' : 'Marcar como comprado'}
        >
          <Check className="h-4 w-4 stroke-[2.5]" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`truncate text-sm font-semibold ${
                item.comprado ? 'text-slate-500 line-through' : 'text-slate-900'
              }`}
            >
              {item.nome}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${catConfig.badgeClass}`}
            >
              {item.categoria}
            </span>
          </div>

          {(item.mercado || item.observacao) && (
            <p className="mt-0.5 truncate text-xs text-slate-500">
              {item.mercado && <span>{item.mercado}</span>}
              {item.mercado && item.observacao && <span> • </span>}
              {item.observacao && <span>{item.observacao}</span>}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 pl-9 sm:justify-end sm:pl-0">
        {/* Controle de quantidade */}
        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => onChangeQty(item, -1)}
            disabled={item.quantidade <= 0.5}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:shadow-xs disabled:opacity-35"
            aria-label="Diminuir quantidade"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[3.4rem] px-1.5 text-center text-xs font-semibold text-slate-800">
            {formatQuantity(item.quantidade)} {item.unidade}
          </span>
          <button
            type="button"
            onClick={() => onChangeQty(item, 1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:shadow-xs"
            aria-label="Aumentar quantidade"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Input rápido de preço unitário */}
        <div className="flex items-center gap-2">
          <div className="relative w-24">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-400">
              R$
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={priceDraft}
              onChange={(e) => setPriceDraft(e.target.value)}
              onBlur={commitPrice}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  (e.target as HTMLInputElement).blur();
                }
              }}
              placeholder="0,00"
              title={
                item.comprado
                  ? 'Preço real unitário no mercado'
                  : 'Preço estimado unitário'
              }
              className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-7 pr-2 text-right text-xs font-semibold text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="w-20 text-right">
            <p className="text-xs font-bold text-slate-900">{formatBRL(lineTotal)}</p>
            <p className="text-[10px] text-slate-400">
              {item.comprado ? 'no carrinho' : 'estimado'}
            </p>
          </div>
        </div>

        {/* Ações */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            title="Editar item"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            title="Remover item"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function ShoppingListView({
  items,
  produtos,
  monthSpent,
  monthlyBudget,
  onQuickAdd,
  onUpdateItem,
  onDeleteItem,
  onClearBought,
  onOpenNewModal,
  onOpenEditModal,
  onOpenFinalize,
}: ShoppingListViewProps) {
  const [quickName, setQuickName] = useState('');
  const [quickQty, setQuickQty] = useState('1');
  const [showQuickSuggestions, setShowQuickSuggestions] = useState(false);
  const [addingQuick, setAddingQuick] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [groupByCategory, setGroupByCategory] = useState(true);

  const stats = useMemo(() => {
    let cartTotal = 0;
    let estimatedTotal = 0;
    let boughtCount = 0;

    for (const item of items) {
      const est = item.precoEstimado > 0 ? item.precoEstimado : item.precoReal;
      estimatedTotal += item.quantidade * est;

      if (item.comprado) {
        boughtCount++;
        const real = item.precoReal > 0 ? item.precoReal : item.precoEstimado;
        cartTotal += item.quantidade * real;
      }
    }

    const progress = items.length > 0 ? Math.round((boughtCount / items.length) * 100) : 0;
    return {
      cartTotal: Math.round(cartTotal * 100) / 100,
      estimatedTotal: Math.round(estimatedTotal * 100) / 100,
      boughtCount,
      totalCount: items.length,
      progress,
    };
  }, [items]);

  const quickSuggestions = useMemo(() => {
    const q = quickName.trim().toLowerCase();
    if (!q) return [];
    return produtos.filter((p) => p.nome.toLowerCase().includes(q)).slice(0, 5);
  }, [quickName, produtos]);

  const categoriesPresent = useMemo(() => {
    const set = new Set(items.map((i) => i.categoria));
    return ['Todas', ...CATEGORIAS.map((c) => c.nome).filter((n) => set.has(n))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((item) => {
        if (statusFilter === 'pendentes' && item.comprado) return false;
        if (statusFilter === 'comprados' && !item.comprado) return false;
        if (categoryFilter !== 'Todas' && item.categoria !== categoryFilter) return false;
        if (q) {
          const hit =
            item.nome.toLowerCase().includes(q) ||
            item.categoria.toLowerCase().includes(q) ||
            item.mercado.toLowerCase().includes(q);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.comprado !== b.comprado) return a.comprado ? 1 : -1;
        return a.nome.localeCompare(b.nome, 'pt-BR');
      });
  }, [items, search, statusFilter, categoryFilter]);

  const groupedItems = useMemo(() => {
    if (!groupByCategory) {
      return [['Todos os itens', filteredItems]] as [string, ItemLista[]][];
    }
    const groups = new Map<string, ItemLista[]>();
    for (const item of filteredItems) {
      const key = item.categoria || 'Outros';
      const arr = groups.get(key) || [];
      arr.push(item);
      groups.set(key, arr);
    }
    return Array.from(groups.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], 'pt-BR')
    );
  }, [filteredItems, groupByCategory]);

  const handleQuickSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nome = quickName.trim();
    if (!nome || addingQuick) return;

    const matchedProduct = produtos.find(
      (p) => p.nome.trim().toLowerCase() === nome.toLowerCase()
    );

    setAddingQuick(true);
    try {
      await onQuickAdd({
        nome,
        quantidade: Math.max(0.01, parseDecimalInput(quickQty) || 1),
        categoria: matchedProduct?.categoria || 'Mercearia',
        unidade: matchedProduct?.unidadePadrao || 'un',
        precoEstimado: matchedProduct?.ultimoPreco || 0,
        mercado: matchedProduct?.ultimoMercado || '',
      });
      setQuickName('');
      setQuickQty('1');
      setShowQuickSuggestions(false);
    } finally {
      setAddingQuick(false);
    }
  };

  const handlePickSuggestion = async (prod: Produto) => {
    if (addingQuick) return;
    setAddingQuick(true);
    try {
      await onQuickAdd({
        nome: prod.nome,
        quantidade: Math.max(0.01, parseDecimalInput(quickQty) || 1),
        categoria: prod.categoria || 'Outros',
        unidade: prod.unidadePadrao || 'un',
        precoEstimado: prod.ultimoPreco || 0,
        mercado: prod.ultimoMercado || '',
      });
      setQuickName('');
      setQuickQty('1');
      setShowQuickSuggestions(false);
    } finally {
      setAddingQuick(false);
    }
  };

  const handleToggleItem = (item: ItemLista) => {
    const nextComprado = !item.comprado;
    const payload: UpdateListItemPayload = { comprado: nextComprado };
    if (nextComprado && item.precoReal <= 0 && item.precoEstimado > 0) {
      payload.precoReal = item.precoEstimado;
    }
    void onUpdateItem(item.id, payload);
  };

  const handleChangeQty = (item: ItemLista, delta: number) => {
    const step = item.unidade === 'kg' || item.unidade === 'L' ? 0.5 : 1;
    const next = Math.max(
      step === 0.5 ? 0.5 : 1,
      Math.round((item.quantidade + delta * step) * 100) / 100
    );
    void onUpdateItem(item.id, { quantidade: next });
  };

  const handleCommitPrice = (item: ItemLista, price: number) => {
    if (item.comprado) {
      void onUpdateItem(item.id, { precoReal: price });
    } else {
      void onUpdateItem(item.id, { precoEstimado: price });
    }
  };

  const handleDeleteWithConfirm = (item: ItemLista) => {
    void onDeleteItem(item.id);
  };

  const handleClearBought = () => {
    if (stats.boughtCount === 0) return;
    if (
      window.confirm(
        `Remover os ${stats.boughtCount} itens marcados sem registrar uma compra no histórico?`
      )
    ) {
      void onClearBought();
    }
  };

  const budgetPercent =
    monthlyBudget > 0 ? Math.min(100, Math.round((monthSpent / monthlyBudget) * 100)) : 0;

  return (
    <div className="space-y-5 pb-28 md:pb-24">
      {/* KPIs superiores */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-600 to-emerald-700 p-4 text-white shadow-sm">
          <p className="text-xs font-medium text-emerald-100">No Carrinho</p>
          <p className="mt-1 text-2xl font-bold tracking-tight">
            {formatBRL(stats.cartTotal)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-100">
            {stats.boughtCount} {stats.boughtCount === 1 ? 'item marcado' : 'itens marcados'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Estimado da Lista</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {formatBRL(stats.estimatedTotal)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {stats.totalCount} {stats.totalCount === 1 ? 'item planejado' : 'itens planejados'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Progresso</p>
            <span className="text-xs font-bold text-emerald-700">{stats.progress}%</span>
          </div>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {stats.boughtCount} / {stats.totalCount}
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${stats.progress}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Orçamento do Mês</p>
            <span
              className={`text-xs font-bold ${
                monthSpent > monthlyBudget && monthlyBudget > 0
                  ? 'text-rose-600'
                  : 'text-slate-700'
              }`}
            >
              {monthlyBudget > 0 ? `${budgetPercent}%` : '—'}
            </span>
          </div>
          <p className="mt-1 text-xl font-bold text-slate-900">{formatBRL(monthSpent)}</p>
          <p className="mt-1 text-[11px] text-slate-500">
            {monthlyBudget > 0
              ? `Meta: ${formatBRL(monthlyBudget)}`
              : 'Defina no Dashboard'}
          </p>
        </div>
      </div>

      {/* Adição rápida */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <form onSubmit={handleQuickSubmit} className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <input
              type="text"
              value={quickName}
              onChange={(e) => {
                setQuickName(e.target.value);
                setShowQuickSuggestions(true);
              }}
              onFocus={() => setShowQuickSuggestions(true)}
              onBlur={() => {
                setTimeout(() => setShowQuickSuggestions(false), 160);
              }}
              placeholder="Adicionar item rápido (ex: Leite, Arroz, Sabonete...)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
            />

            {showQuickSuggestions && quickSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-500">
                  <Sparkles className="h-3 w-3 text-emerald-600" />
                  Clique para adicionar com último preço
                </div>
                {quickSuggestions.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      void handlePickSuggestion(prod);
                    }}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition hover:bg-emerald-50"
                  >
                    <div>
                      <span className="font-medium text-slate-800">{prod.nome}</span>
                      <span className="ml-2 text-xs text-slate-500">
                        ({prod.categoria} • {prod.unidadePadrao})
                      </span>
                    </div>
                    {prod.ultimoPreco > 0 && (
                      <span className="text-xs font-semibold text-emerald-700">
                        {formatBRL(prod.ultimoPreco)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="decimal"
              value={quickQty}
              onChange={(e) => setQuickQty(e.target.value)}
              aria-label="Quantidade"
              title="Quantidade"
              className="w-16 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-center text-sm font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
            />
            <button
              type="submit"
              disabled={addingQuick || !quickName.trim()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50 sm:flex-none"
            >
              <Plus className="h-4 w-4" />
              <span>Adicionar</span>
            </button>
            <button
              type="button"
              onClick={onOpenNewModal}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              + Completo
            </button>
          </div>
        </form>
      </div>

      {/* Barra de filtros */}
      <div className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar na lista..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-medium">
              {(['todos', 'pendentes', 'comprados'] as StatusFilter[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 capitalize transition ${
                    statusFilter === st
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st === 'todos'
                    ? 'Todos'
                    : st === 'pendentes'
                    ? 'Pendentes'
                    : 'No Carrinho'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setGroupByCategory((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                groupByCategory
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Agrupar
            </button>

            {stats.boughtCount > 0 && (
              <button
                type="button"
                onClick={handleClearBought}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
              >
                Limpar marcados
              </button>
            )}
          </div>
        </div>

        {categoriesPresent.length > 2 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {categoriesPresent.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                  categoryFilter === cat
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lista de itens */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            {items.length === 0
              ? 'Sua lista de compras está vazia'
              : 'Nenhum item encontrado com os filtros atuais'}
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            {items.length === 0
              ? 'Use a barra rápida acima ou adicione itens a partir do seu catálogo de produtos.'
              : 'Tente limpar a busca ou selecionar outro filtro de status/categoria.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedItems.map(([groupName, groupList]) => (
            <section key={groupName} className="space-y-2">
              {groupByCategory && (
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {groupName}
                  </h3>
                  <span className="text-xs font-medium text-slate-400">
                    {groupList.length} {groupList.length === 1 ? 'item' : 'itens'}
                  </span>
                </div>
              )}

              <div className="space-y-2">
                {groupList.map((item) => (
                  <ListItemRow
                    key={item.id}
                    item={item}
                    onToggle={handleToggleItem}
                    onChangeQty={handleChangeQty}
                    onCommitPrice={handleCommitPrice}
                    onEdit={onOpenEditModal}
                    onDelete={handleDeleteWithConfirm}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Barra flutuante para finalizar compra */}
      {stats.boughtCount > 0 && (
        <div className="fixed bottom-16 left-0 right-0 z-20 px-4 md:bottom-4">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-2xl border border-emerald-700/20 bg-slate-900 px-4 py-3 text-white shadow-xl">
            <div>
              <p className="text-xs text-slate-300">
                {stats.boughtCount}{' '}
                {stats.boughtCount === 1 ? 'item no carrinho' : 'itens no carrinho'}
              </p>
              <p className="text-lg font-bold text-emerald-400">
                {formatBRL(stats.cartTotal)}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenFinalize}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4" />
              Finalizar Compra
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
