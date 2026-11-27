import { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Edit3,
  ShoppingBag,
  Store,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  getCategoriaConfig,
  type Compra,
  type Configuracoes,
} from '../types/market';
import {
  formatBRL,
  formatMonthLabel,
  getLastNMonthsKeys,
  getMonthKey,
  getTodayYmd,
  parseDecimalInput,
} from '../utils/format';

interface DashboardViewProps {
  compras: Compra[];
  configuracoes: Configuracoes;
  onUpdateSettings: (payload: Partial<Configuracoes>) => Promise<void>;
}

export function DashboardView({
  compras,
  configuracoes,
  onUpdateSettings,
}: DashboardViewProps) {
  const [periodScope, setPeriodScope] = useState<'mes' | 'tudo'>('mes');
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(
    String(configuracoes.orcamentoMensal)
  );
  const [savingBudget, setSavingBudget] = useState(false);

  const currentMonthKey = getMonthKey(getTodayYmd());

  const monthPurchases = useMemo(
    () => compras.filter((c) => getMonthKey(c.data) === currentMonthKey),
    [compras, currentMonthKey]
  );

  const monthStats = useMemo(() => {
    const totalSpent = monthPurchases.reduce((s, c) => s + c.valorTotal, 0);
    const trips = monthPurchases.length;
    const avgTicket = trips > 0 ? totalSpent / trips : 0;
    return { totalSpent, trips, avgTicket };
  }, [monthPurchases]);

  const categoryBreakdown = useMemo(() => {
    const source = periodScope === 'mes' ? monthPurchases : compras;
    const totals = new Map<string, number>();
    let grandTotal = 0;

    for (const compra of source) {
      for (const item of compra.itens) {
        const cat = item.categoria || 'Outros';
        totals.set(cat, (totals.get(cat) || 0) + item.subtotal);
        grandTotal += item.subtotal;
      }
    }

    const list = Array.from(totals.entries())
      .map(([categoria, valor]) => ({
        categoria,
        valor: Math.round(valor * 100) / 100,
        percent: grandTotal > 0 ? (valor / grandTotal) * 100 : 0,
        config: getCategoriaConfig(categoria),
      }))
      .sort((a, b) => b.valor - a.valor);

    return { list, grandTotal };
  }, [compras, monthPurchases, periodScope]);

  const monthlySeries = useMemo(() => {
    const keys = getLastNMonthsKeys(6);
    const totals = new Map<string, number>();
    for (const k of keys) totals.set(k, 0);

    for (const compra of compras) {
      const k = getMonthKey(compra.data);
      if (totals.has(k)) {
        totals.set(k, (totals.get(k) || 0) + compra.valorTotal);
      }
    }

    const values = keys.map((k) => ({
      ym: k,
      label: formatMonthLabel(k),
      valor: Math.round((totals.get(k) || 0) * 100) / 100,
    }));

    const max = Math.max(...values.map((v) => v.valor), 1);
    return { values, max };
  }, [compras]);

  const marketRanking = useMemo(() => {
    const map = new Map<string, { total: number; trips: number }>();
    for (const c of compras) {
      const name = c.mercado || 'Mercado não informado';
      const cur = map.get(name) || { total: 0, trips: 0 };
      cur.total += c.valorTotal;
      cur.trips += 1;
      map.set(name, cur);
    }
    return Array.from(map.entries())
      .map(([mercado, info]) => ({
        mercado,
        total: Math.round(info.total * 100) / 100,
        trips: info.trips,
        avg: info.trips > 0 ? info.total / info.trips : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [compras]);

  const topCategory = categoryBreakdown.list[0];
  const budget = configuracoes.orcamentoMensal;
  const remaining = budget - monthStats.totalSpent;
  const budgetPercent =
    budget > 0 ? Math.min(100, Math.round((monthStats.totalSpent / budget) * 100)) : 0;

  const handleSaveBudget = async () => {
    if (savingBudget) return;
    setSavingBudget(true);
    try {
      await onUpdateSettings({ orcamentoMensal: parseDecimalInput(budgetDraft) });
      setEditingBudget(false);
    } finally {
      setSavingBudget(false);
    }
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* Card de Orçamento Mensal */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Orçamento de {formatMonthLabel(currentMonthKey)}
              </h2>
              <p className="text-xs text-slate-500">
                {budget > 0
                  ? remaining >= 0
                    ? `Você ainda tem ${formatBRL(remaining)} disponíveis este mês`
                    : `Você ultrapassou o orçamento em ${formatBRL(Math.abs(remaining))}`
                  : 'Nenhum limite definido'}
              </p>
            </div>
          </div>

          {editingBudget ? (
            <div className="flex items-center gap-2">
              <div className="relative w-32">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  R$
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={budgetDraft}
                  onChange={(e) => setBudgetDraft(e.target.value)}
                  className="w-full rounded-xl border border-emerald-400 py-1.5 pl-8 pr-2.5 text-sm font-semibold text-slate-900 outline-none"
                />
              </div>
              <button
                type="button"
                disabled={savingBudget}
                onClick={() => void handleSaveBudget()}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Check className="h-3.5 w-3.5" />
                Salvar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setBudgetDraft(String(configuracoes.orcamentoMensal));
                setEditingBudget(true);
              }}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:self-auto"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Meta: {formatBRL(budget)}
            </button>
          )}
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
            <span className="text-slate-600">
              Gasto atual: <strong className="text-slate-900">{formatBRL(monthStats.totalSpent)}</strong>
            </span>
            <span
              className={
                remaining < 0 && budget > 0
                  ? 'font-bold text-rose-600'
                  : 'font-semibold text-emerald-700'
              }
            >
              {budget > 0 ? `${budgetPercent}%` : '—'}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                remaining < 0 && budget > 0
                  ? 'bg-rose-500'
                  : budgetPercent > 80
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${budgetPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            Gasto no Mês
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBRL(monthStats.totalSpent)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <ShoppingBag className="h-4 w-4 text-sky-600" />
            Compras no Mês
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{monthStats.trips}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Store className="h-4 w-4 text-amber-600" />
            Ticket Médio (Mês)
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatBRL(monthStats.avgTicket)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Award className="h-4 w-4 text-violet-600" />
            Maior Categoria
          </div>
          <p className="mt-2 truncate text-lg font-bold text-slate-900">
            {topCategory ? topCategory.categoria : '—'}
          </p>
          <p className="text-xs text-slate-500">
            {topCategory ? formatBRL(topCategory.valor) : 'Sem dados'}
          </p>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Gastos por Categoria */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Gastos por Categoria</h3>
              <p className="text-xs text-slate-500">
                Total analisado: {formatBRL(categoryBreakdown.grandTotal)}
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setPeriodScope('mes')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  periodScope === 'mes'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Mês Atual
              </button>
              <button
                type="button"
                onClick={() => setPeriodScope('tudo')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  periodScope === 'tudo'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Tudo
              </button>
            </div>
          </div>

          {categoryBreakdown.list.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              Nenhuma compra registrada para este período.
            </p>
          ) : (
            <div className="space-y-3">
              {categoryBreakdown.list.map((row) => (
                <div key={row.categoria} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800">{row.categoria}</span>
                    <span className="font-semibold text-slate-700">
                      {formatBRL(row.valor)}{' '}
                      <span className="font-normal text-slate-400">
                        ({row.percent.toFixed(0)}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(3, row.percent)}%`,
                        backgroundColor: row.config.barColor,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Evolução dos Últimos 6 Meses */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              Evolução dos Últimos 6 Meses
            </h3>
            <p className="text-xs text-slate-500">
              Comparativo mensal de gastos no mercado
            </p>
          </div>

          <div className="flex h-52 items-end justify-between gap-2 pt-4">
            {monthlySeries.values.map((m) => {
              const heightPct =
                m.valor > 0 ? Math.max(8, Math.round((m.valor / monthlySeries.max) * 100)) : 0;
              const isCurrent = m.ym === currentMonthKey;
              return (
                <div
                  key={m.ym}
                  className="flex flex-1 flex-col items-center justify-end gap-2 h-full"
                >
                  <span className="text-[10px] font-semibold text-slate-600">
                    {m.valor > 0 ? formatBRL(m.valor).replace(',00', '') : '—'}
                  </span>
                  <div className="flex w-full flex-1 items-end justify-center">
                    <div
                      className={`w-full max-w-[2.5rem] rounded-t-xl transition-all duration-500 ${
                        isCurrent ? 'bg-emerald-600' : 'bg-emerald-300'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${m.label}: ${formatBRL(m.valor)}`}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      isCurrent ? 'font-bold text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {m.label.split('/')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ranking por Mercado */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900">Gastos por Mercado</h3>
        <p className="mb-4 text-xs text-slate-500">
          Onde você mais realiza compras (histórico completo)
        </p>

        {marketRanking.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">
            Nenhum mercado registrado ainda.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {marketRanking.map((m) => (
              <div
                key={m.mercado}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {m.mercado}
                  </p>
                  <p className="text-xs text-slate-500">
                    {m.trips} {m.trips === 1 ? 'ida' : 'idas'} • Média:{' '}
                    {formatBRL(m.avg)}
                  </p>
                </div>
                <span className="ml-2 shrink-0 text-sm font-bold text-emerald-700">
                  {formatBRL(m.total)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
