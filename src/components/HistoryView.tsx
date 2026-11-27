import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Receipt,
  RotateCcw,
  Search,
  Store,
  Trash2,
} from 'lucide-react';
import { getCategoriaConfig, type Compra } from '../types/market';
import {
  formatBRL,
  formatDateBR,
  formatMonthLabel,
  formatQuantity,
  getMonthKey,
} from '../utils/format';

interface HistoryViewProps {
  compras: Compra[];
  onRepeatPurchase: (compraId: string) => Promise<void>;
  onDeletePurchase: (compraId: string) => Promise<void>;
}

export function HistoryView({
  compras,
  onRepeatPurchase,
  onDeletePurchase,
}: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('todos');
  const [marketFilter, setMarketFilter] = useState('todos');
  const [expandedId, setExpandedId] = useState<string | null>(
    compras[0]?.id ?? null
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const monthOptions = useMemo(() => {
    const keys = Array.from(
      new Set(compras.map((c) => getMonthKey(c.data)).filter(Boolean))
    ).sort((a, b) => b.localeCompare(a));
    return keys;
  }, [compras]);

  const marketOptions = useMemo(() => {
    return Array.from(
      new Set(compras.map((c) => c.mercado).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [compras]);

  const filteredCompras = useMemo(() => {
    const q = search.trim().toLowerCase();
    return compras.filter((c) => {
      if (monthFilter !== 'todos' && getMonthKey(c.data) !== monthFilter) return false;
      if (marketFilter !== 'todos' && c.mercado !== marketFilter) return false;
      if (q) {
        const hitMarket = c.mercado.toLowerCase().includes(q);
        const hitObs = c.observacao.toLowerCase().includes(q);
        const hitItem = c.itens.some((i) => i.nome.toLowerCase().includes(q));
        if (!hitMarket && !hitObs && !hitItem) return false;
      }
      return true;
    });
  }, [compras, search, monthFilter, marketFilter]);

  const totalFiltered = useMemo(
    () => filteredCompras.reduce((sum, c) => sum + c.valorTotal, 0),
    [filteredCompras]
  );

  const handleRepeat = async (compraId: string) => {
    setBusyId(compraId);
    try {
      await onRepeatPurchase(compraId);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (compra: Compra) => {
    if (
      !window.confirm(
        `Excluir a compra de ${formatDateBR(compra.data)} no ${compra.mercado} (${formatBRL(
          compra.valorTotal
        )})?`
      )
    ) {
      return;
    }
    setBusyId(compra.id);
    try {
      await onDeletePurchase(compra.id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* Resumo e filtros */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Histórico de Compras
            </h2>
            <p className="text-xs text-slate-500">
              {filteredCompras.length}{' '}
              {filteredCompras.length === 1 ? 'compra exibida' : 'compras exibidas'} • Total:{' '}
              <span className="font-semibold text-emerald-700">
                {formatBRL(totalFiltered)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-[180px] flex-1 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar item ou mercado..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="todos">Todos os meses</option>
              {monthOptions.map((ym) => (
                <option key={ym} value={ym}>
                  {formatMonthLabel(ym)}
                </option>
              ))}
            </select>

            <select
              value={marketFilter}
              onChange={(e) => setMarketFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="todos">Todos os mercados</option>
              {marketOptions.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredCompras.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Receipt className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            Nenhuma compra registrada
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Quando você marcar itens como comprados na sua lista e clicar em &quot;Finalizar
            Compra&quot;, o recibo aparecerá aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCompras.map((compra) => {
            const isExpanded = expandedId === compra.id;
            const isBusy = busyId === compra.id;

            return (
              <div
                key={compra.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-slate-300"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpandedId(isExpanded ? null : compra.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedId(isExpanded ? null : compra.id);
                    }
                  }}
                  className="flex cursor-pointer flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        <Store className="h-4 w-4 text-emerald-600" />
                        {compra.mercado}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                        <Calendar className="h-3 w-3" />
                        {formatDateBR(compra.data)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                        <CreditCard className="h-3 w-3" />
                        {compra.formaPagamento}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {compra.totalItens}{' '}
                      {compra.totalItens === 1 ? 'item' : 'itens'}
                      {compra.observacao ? ` • ${compra.observacao}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-lg font-bold text-emerald-700">
                      {formatBRL(compra.valorTotal)}
                    </span>
                    <span className="rounded-lg bg-slate-100 p-1.5 text-slate-500">
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/70 p-4">
                    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase text-slate-500">
                          <tr>
                            <th className="px-3 py-2 font-semibold">Item</th>
                            <th className="hidden px-3 py-2 font-semibold sm:table-cell">
                              Categoria
                            </th>
                            <th className="px-3 py-2 text-right font-semibold">Qtd</th>
                            <th className="px-3 py-2 text-right font-semibold">Unit.</th>
                            <th className="px-3 py-2 text-right font-semibold">Subtotal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {compra.itens.map((item) => {
                            const cat = getCategoriaConfig(item.categoria);
                            return (
                              <tr key={item.id}>
                                <td className="px-3 py-2 font-medium text-slate-800">
                                  {item.nome}
                                </td>
                                <td className="hidden px-3 py-2 sm:table-cell">
                                  <span
                                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${cat.badgeClass}`}
                                  >
                                    {item.categoria}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-right text-slate-600">
                                  {formatQuantity(item.quantidade)} {item.unidade}
                                </td>
                                <td className="px-3 py-2 text-right text-slate-600">
                                  {formatBRL(item.precoUnitario)}
                                </td>
                                <td className="px-3 py-2 text-right font-semibold text-slate-900">
                                  {formatBRL(item.subtotal)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRepeat(compra.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Repetir Compra na Lista
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(compra)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Excluir
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
