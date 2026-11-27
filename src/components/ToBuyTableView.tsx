import { useEffect, useMemo, useState } from 'react';
import {
  CheckCheck,
  Edit3,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import type { Produto } from '../types/market';
import { formatBRL, formatQuantity, parseDecimalInput } from '../utils/format';

interface ToBuyTableViewProps {
  produtos: Produto[];
  onToggleBought: (produto: Produto) => Promise<void>;
  onUpdateQuantityBought: (
    produto: Produto,
    quantidadeComprada: number
  ) => Promise<void>;
  onEditProduct: (produto: Produto) => void;
  onRequestRemoveFromToBuy: (produto: Produto) => void;
  onClearPurchased: () => Promise<void>;
  onGoToList: () => void;
  title?: string;
  showQuantities?: boolean;
}

interface BoughtQtyCellProps {
  value: number;
  struck: boolean;
  disabled: boolean;
  onLiveChange: (qty: number) => void;
  onCommit: (qty: number) => void;
}

function BoughtQtyCell({
  value,
  struck,
  disabled,
  onLiveChange,
  onCommit,
}: BoughtQtyCellProps) {
  const [draft, setDraft] = useState(formatQuantity(value));

  useEffect(() => {
    setDraft(formatQuantity(value));
  }, [value]);

  const handleInputChange = (raw: string) => {
    setDraft(raw);
    if (raw.trim() === '') {
      onLiveChange(0);
      return;
    }
    onLiveChange(parseDecimalInput(raw));
  };

  const commitDraft = () => {
    const parsed = draft.trim() === '' ? 0 : parseDecimalInput(draft);
    setDraft(formatQuantity(parsed));
    if (Math.abs(parsed - value) > 0.001) {
      onCommit(parsed);
    }
  };

  const step = (delta: number) => {
    const current = draft.trim() === '' ? 0 : parseDecimalInput(draft);
    const next = Math.max(0, Math.round((current + delta) * 100) / 100);
    setDraft(formatQuantity(next));
    onLiveChange(next);
    onCommit(next);
  };

  return (
    <div
      className={`inline-flex items-center rounded-xl border p-0.5 ${
        struck
          ? 'border-slate-200/70 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/60'
          : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
      }`}
    >
      <button
        type="button"
        disabled={disabled || parseDecimalInput(draft) <= 0}
        onClick={() => step(-1)}
        aria-label="Diminuir quantidade comprada"
        className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:shadow-xs disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        <Minus className="h-3 w-3" />
      </button>
      <input
        type="text"
        inputMode="decimal"
        value={draft}
        disabled={disabled}
        onChange={(e) => handleInputChange(e.target.value)}
        onBlur={commitDraft}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            (e.target as HTMLInputElement).blur();
          }
        }}
        aria-label="Quantidade comprada"
        className={`w-12 bg-transparent px-1 text-center text-xs font-semibold outline-none ${
          struck
            ? 'line-through text-slate-400 dark:text-slate-500'
            : 'text-slate-900 dark:text-slate-100'
        }`}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => step(1)}
        aria-label="Aumentar quantidade comprada"
        className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:shadow-xs disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}

export function ToBuyTableView({
  produtos,
  onToggleBought,
  onUpdateQuantityBought,
  onEditProduct,
  onRequestRemoveFromToBuy,
  onClearPurchased,
  onGoToList,
  title = 'Produtos que Precisam Comprar',
  showQuantities = false,
}: ToBuyTableViewProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [liveQtyMap, setLiveQtyMap] = useState<Record<string, number>>({});

  const toBuyItems = useMemo(
    () => produtos.filter((p) => p.precisaComprar),
    [produtos]
  );

  // Sincroniza quando a lista vinda do estado global mudar
  useEffect(() => {
    setLiveQtyMap({});
  }, [produtos]);

  const getEffectiveQty = (item: Produto): number => {
    return liveQtyMap[item.id] !== undefined
      ? liveQtyMap[item.id]
      : item.quantidadeComprada;
  };

  const stats = useMemo(() => {
    let boughtCount = 0;
    let totalEstimated = 0;

    for (const item of toBuyItems) {
      const qty =
        liveQtyMap[item.id] !== undefined
          ? liveQtyMap[item.id]
          : item.quantidadeComprada;
      totalEstimated += item.preco * qty;
      if (item.comprado) boughtCount++;
    }

    return {
      totalCount: toBuyItems.length,
      boughtCount,
      pendingCount: toBuyItems.length - boughtCount,
      totalEstimated: Math.round(totalEstimated * 100) / 100,
    };
  }, [toBuyItems, liveQtyMap]);

  const handleToggleBought = async (prod: Produto) => {
    if (busyId) return;
    setBusyId(prod.id);
    try {
      await onToggleBought(prod);
    } finally {
      setBusyId(null);
    }
  };

  const handleCommitQty = async (prod: Produto, nextQty: number) => {
    setBusyId(prod.id);
    try {
      await onUpdateQuantityBought(prod, nextQty);
    } finally {
      setBusyId(null);
    }
  };

  const handleClearPurchased = async () => {
    if (clearing || stats.boughtCount === 0) return;
    setClearing(true);
    try {
      await onClearPurchased();
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Faltam pegar
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {stats.pendingCount}{' '}
            <span className="text-sm font-medium text-slate-400 dark:text-slate-500">
              / {stats.totalCount}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Riscados (no carrinho)
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {stats.boughtCount}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-600 to-emerald-700 p-4 text-white shadow-xs dark:border-emerald-800">
          <p className="text-xs font-medium text-emerald-100">Total previsto</p>
          <p className="mt-1 text-2xl font-bold">{formatBRL(stats.totalEstimated)}</p>
        </div>
      </div>

      {/* Cabeçalho da tabela */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Marque o checkbox para riscar a linha toda. Ajuste a{' '}
            <strong>Qtd. Comprada</strong> para multiplicar pelo valor e atualizar o total
            previsto.
          </p>
        </div>

        {stats.boughtCount > 0 && (
          <button
            type="button"
            disabled={clearing}
            onClick={() => void handleClearPurchased()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            <CheckCheck className="h-4 w-4 text-emerald-400 dark:text-white" />
            {clearing
              ? 'Limpando...'
              : `Concluir itens riscados (${stats.boughtCount})`}
          </button>
        )}
      </div>

      {toBuyItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Nenhum produto marcado como &quot;Precisa comprar&quot;
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            Vá até a <strong>Lista de Compras</strong> e marque a coluna{' '}
            <em>Precisa comprar</em> nos itens que estão faltando.
          </p>
          <button
            type="button"
            onClick={onGoToList}
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700"
          >
            Ir para Lista de Compras
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="w-20 px-4 py-3 text-center font-semibold">
                    Comprado
                  </th>
                  <th className="px-4 py-3 font-semibold">Produto</th>
                  {showQuantities && (
                    <>
                      <th className="px-3 py-3 text-center font-semibold">
                        Qtd. Base
                      </th>
                      <th className="px-3 py-3 text-center font-semibold">
                        Qtd. Precisa
                      </th>
                    </>
                  )}
                  <th className="px-3 py-3 text-center font-semibold">
                    Qtd. Comprada
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">Preço Unit.</th>
                  <th className="px-4 py-3 text-right font-semibold">Subtotal</th>
                  <th className="px-4 py-3 font-semibold">Mercado</th>
                  <th className="w-36 px-4 py-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {toBuyItems.map((prod) => {
                  const isBusy = busyId === prod.id;
                  const struck = prod.comprado;
                  const qty = getEffectiveQty(prod);
                  const subtotal = Math.round(prod.preco * qty * 100) / 100;

                  return (
                    <tr
                      key={prod.id}
                      className={`transition ${
                        struck
                          ? 'bg-emerald-50/50 text-slate-400 dark:bg-emerald-950/30 dark:text-slate-500'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={struck}
                          disabled={isBusy}
                          onChange={() => void handleToggleBought(prod)}
                          aria-label={`Riscar ${prod.nome}`}
                          className="h-5 w-5 cursor-pointer rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800"
                        />
                      </td>

                      <td
                        className={`px-4 py-3 font-semibold ${
                          struck
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {prod.nome}
                      </td>

                      {showQuantities && (
                        <>
                          <td
                            className={`px-3 py-3 text-center ${
                              struck
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {prod.quantidadeBase || '—'}
                          </td>
                          <td
                            className={`px-3 py-3 text-center font-medium ${
                              struck
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {prod.quantidadePrecisa || '—'}
                          </td>
                        </>
                      )}

                      <td className="px-3 py-3 text-center">
                        <BoughtQtyCell
                          value={prod.quantidadeComprada}
                          struck={struck}
                          disabled={isBusy}
                          onLiveChange={(next) =>
                            setLiveQtyMap((prev) => ({
                              ...prev,
                              [prod.id]: next,
                            }))
                          }
                          onCommit={(next) => void handleCommitQty(prod, next)}
                        />
                      </td>

                      <td
                        className={`px-4 py-3 text-right font-medium ${
                          struck
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {prod.preco > 0 ? formatBRL(prod.preco) : '—'}
                      </td>

                      <td
                        className={`px-4 py-3 text-right font-bold ${
                          struck
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {prod.preco > 0 ? formatBRL(subtotal) : '—'}
                      </td>

                      <td
                        className={`px-4 py-3 ${
                          struck
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {prod.mercado || '—'}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onEditProduct(prod)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
                            title="Atualizar para preço melhor"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onRequestRemoveFromToBuy(prod)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                            title="Tirar de Precisa Comprar"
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
