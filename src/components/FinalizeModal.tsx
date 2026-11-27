import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, Receipt, X } from 'lucide-react';
import {
  FORMAS_PAGAMENTO,
  type FinalizePurchasePayload,
  type ItemLista,
} from '../types/market';
import { formatBRL, formatQuantity, getTodayYmd } from '../utils/format';

interface FinalizeModalProps {
  isOpen: boolean;
  checkedItems: ItemLista[];
  knownMarkets: string[];
  defaultMarket: string;
  onClose: () => void;
  onConfirm: (payload: FinalizePurchasePayload) => Promise<void>;
}

export function FinalizeModal({
  isOpen,
  checkedItems,
  knownMarkets,
  defaultMarket,
  onClose,
  onConfirm,
}: FinalizeModalProps) {
  const [data, setData] = useState(getTodayYmd());
  const [mercado, setMercado] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<string>(FORMAS_PAGAMENTO[0]);
  const [observacao, setObservacao] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setData(getTodayYmd());
    const itemMarket = checkedItems.find((i) => i.mercado.trim())?.mercado || '';
    setMercado(itemMarket || defaultMarket || '');
    setFormaPagamento(FORMAS_PAGAMENTO[0]);
    setObservacao('');
  }, [isOpen, checkedItems, defaultMarket]);

  const { total, zeroPriceCount } = useMemo(() => {
    let sum = 0;
    let zeros = 0;
    for (const item of checkedItems) {
      const unit = item.precoReal > 0 ? item.precoReal : item.precoEstimado;
      if (unit <= 0) zeros++;
      sum += item.quantidade * unit;
    }
    return { total: Math.round(sum * 100) / 100, zeroPriceCount: zeros };
  }, [checkedItems]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || checkedItems.length === 0) return;
    setSubmitting(true);
    try {
      await onConfirm({
        itemIds: checkedItems.map((i) => i.id),
        data,
        mercado: mercado.trim() || 'Mercado não informado',
        formaPagamento,
        observacao: observacao.trim(),
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Finalizar Compra</h2>
              <p className="text-xs text-slate-500">
                Os {checkedItems.length} itens do carrinho serão salvos no histórico
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                Total da compra ({checkedItems.length} itens)
              </span>
              <span className="text-xl font-bold text-emerald-700">{formatBRL(total)}</span>
            </div>
            <div className="mt-2.5 max-h-36 space-y-1 overflow-y-auto pr-1 text-xs text-slate-600">
              {checkedItems.map((item) => {
                const unit = item.precoReal > 0 ? item.precoReal : item.precoEstimado;
                const sub = item.quantidade * unit;
                return (
                  <div key={item.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">
                      {formatQuantity(item.quantidade)} {item.unidade} × {item.nome}
                    </span>
                    <span className="shrink-0 font-medium text-slate-800">
                      {formatBRL(sub)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {zeroPriceCount > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                {zeroPriceCount}{' '}
                {zeroPriceCount === 1
                  ? 'item está com preço R$ 0,00.'
                  : 'itens estão com preço R$ 0,00.'}{' '}
                Você pode fechar esta janela para preencher os valores na lista antes de finalizar,
                ou continuar mesmo assim.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Data da compra *
              </label>
              <input
                type="date"
                required
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Forma de pagamento
              </label>
              <select
                value={formaPagamento}
                onChange={(e) => setFormaPagamento(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              >
                {FORMAS_PAGAMENTO.map((fp) => (
                  <option key={fp} value={fp}>
                    {fp}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Mercado *
            </label>
            <input
              type="text"
              required
              list="mercados-conhecidos"
              value={mercado}
              onChange={(e) => setMercado(e.target.value)}
              placeholder="Ex: Atacadão, Carrefour, Assaí..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
            <datalist id="mercados-conhecidos">
              {knownMarkets.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Observação (opcional)
            </label>
            <input
              type="text"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Ex: Compra mensal, promoção de carnes..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Voltar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Finalizando...' : 'Confirmar e Salvar Compra'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
