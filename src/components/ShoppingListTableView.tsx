import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ClipboardList,
  Edit3,
  Search,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import type { Produto } from '../types/market';
import { formatBRL } from '../utils/format';

interface ShoppingListTableViewProps {
  produtos: Produto[];
  onToggleNeedsBuy: (produto: Produto) => Promise<void>;
  onEditProduct: (produto: Produto) => void;
  onRequestDeleteProduct: (produto: Produto) => void;
  onGoToToBuy: () => void;
  title?: string;
  emptyHint?: string;
  showQuantities?: boolean;
  onUpdateQuantityPrecisa?: (
    produto: Produto,
    quantidadePrecisa: string
  ) => Promise<void>;
}

type StatusFilter = 'todos' | 'marcados' | 'nao-marcados';

interface InlineQuantityInputProps {
  value: string;
  disabled: boolean;
  onCommit: (nextValue: string) => void;
}

function InlineQuantityInput({
  value,
  disabled,
  onCommit,
}: InlineQuantityInputProps) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed !== value) {
      onCommit(trimmed);
    } else {
      setDraft(value);
    }
  };

  return (
    <input
      type="text"
      value={draft}
      disabled={disabled}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          (e.target as HTMLInputElement).blur();
        }
      }}
      placeholder="—"
      aria-label="Quantidade que precisa"
      className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs font-medium text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
    />
  );
}

export function ShoppingListTableView({
  produtos,
  onToggleNeedsBuy,
  onEditProduct,
  onRequestDeleteProduct,
  onGoToToBuy,
  title = 'Lista de Compras',
  emptyHint = 'Acesse a aba Produtos para cadastrar o item, o preço e o mercado da última compra.',
  showQuantities = false,
  onUpdateQuantityPrecisa,
}: ShoppingListTableViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [busyId, setBusyId] = useState<string | null>(null);

  const toBuyCount = useMemo(
    () => produtos.filter((p) => p.precisaComprar).length,
    [produtos]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return produtos.filter((p) => {
      if (statusFilter === 'marcados' && !p.precisaComprar) return false;
      if (statusFilter === 'nao-marcados' && p.precisaComprar) return false;
      if (q) {
        return (
          p.nome.toLowerCase().includes(q) ||
          p.mercado.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [produtos, search, statusFilter]);

  const handleToggle = async (prod: Produto) => {
    if (busyId) return;
    setBusyId(prod.id);
    try {
      await onToggleNeedsBuy(prod);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Marque na coluna <strong>Precisa comprar</strong> os produtos que vão para a sua
            lista de compra ({toBuyCount} selecionados)
          </p>
        </div>

        {toBuyCount > 0 && (
          <button
            type="button"
            onClick={onGoToToBuy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700"
          >
            <ShoppingCart className="h-4 w-4" />
            Ver Precisa Comprar ({toBuyCount})
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar produto ou mercado..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900">
          {(
            [
              { id: 'todos', label: 'Todos' },
              { id: 'marcados', label: 'Precisa comprar' },
              { id: 'nao-marcados', label: 'Não marcados' },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 transition ${
                statusFilter === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabela */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {produtos.length === 0
              ? 'Nenhum produto cadastrado ainda'
              : 'Nenhum produto encontrado com esses filtros'}
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            {produtos.length === 0
              ? emptyHint
              : 'Limpe a busca ou altere o filtro acima para visualizar outros produtos.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="w-36 px-4 py-3 text-center font-semibold">
                    Precisa comprar
                  </th>
                  <th className="px-4 py-3 font-semibold">Produto</th>
                  {showQuantities && (
                    <>
                      <th className="px-4 py-3 text-center font-semibold">
                        Qtd. Base
                      </th>
                      <th className="px-4 py-3 text-center font-semibold">
                        Qtd. Precisa
                      </th>
                    </>
                  )}
                  <th className="px-4 py-3 text-right font-semibold">
                    Último preço
                  </th>
                  <th className="px-4 py-3 font-semibold">Último mercado</th>
                  <th className="w-28 px-4 py-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((prod) => {
                  const isBusy = busyId === prod.id;
                  return (
                    <tr
                      key={prod.id}
                      className={`transition ${
                        prod.precisaComprar
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/25'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={prod.precisaComprar}
                          disabled={isBusy}
                          onChange={() => void handleToggle(prod)}
                          aria-label={`Marcar ${prod.nome} como precisa comprar`}
                          className="h-5 w-5 cursor-pointer rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800"
                        />
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                        {prod.nome}
                      </td>
                      {showQuantities && (
                        <>
                          <td className="px-4 py-3 text-center text-slate-600 dark:text-slate-300">
                            {prod.quantidadeBase || '—'}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {onUpdateQuantityPrecisa ? (
                              <InlineQuantityInput
                                value={prod.quantidadePrecisa}
                                disabled={isBusy}
                                onCommit={(nextVal) =>
                                  void onUpdateQuantityPrecisa(prod, nextVal)
                                }
                              />
                            ) : (
                              <span className="text-slate-600 dark:text-slate-300">
                                {prod.quantidadePrecisa || '—'}
                              </span>
                            )}
                          </td>
                        </>
                      )}
                      <td className="px-4 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                        {prod.preco > 0 ? formatBRL(prod.preco) : '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {prod.mercado || '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onEditProduct(prod)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            title="Editar produto"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onRequestDeleteProduct(prod)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                            title="Excluir produto"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
