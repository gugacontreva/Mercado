import { useEffect, useState, type FormEvent } from 'react';
import { Store, Tag, X } from 'lucide-react';
import type { Produto, UpdateProductPayload } from '../types/market';
import { formatBRL, parseDecimalInput } from '../utils/format';

interface EditProductModalProps {
  produto: Produto | null;
  knownMarkets: string[];
  showQuantities?: boolean;
  onClose: () => void;
  onSave: (id: string, payload: UpdateProductPayload) => Promise<void>;
}

export function EditProductModal({
  produto,
  knownMarkets,
  showQuantities = false,
  onClose,
  onSave,
}: EditProductModalProps) {
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [mercado, setMercado] = useState('');
  const [quantidadeBase, setQuantidadeBase] = useState('');
  const [quantidadePrecisa, setQuantidadePrecisa] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!produto) return;
    setNome(produto.nome);
    setPreco(produto.preco > 0 ? produto.preco.toFixed(2).replace('.', ',') : '');
    setMercado(produto.mercado);
    setQuantidadeBase(produto.quantidadeBase || '');
    setQuantidadePrecisa(produto.quantidadePrecisa || '');
  }, [produto]);

  if (!produto) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || submitting) return;
    setSubmitting(true);
    try {
      const payload: UpdateProductPayload = {
        nome: nome.trim(),
        preco: parseDecimalInput(preco),
        mercado: mercado.trim(),
      };
      if (showQuantities) {
        payload.quantidadeBase = quantidadeBase.trim();
        payload.quantidadePrecisa = quantidadePrecisa.trim();
      }
      await onSave(produto.id, payload);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs dark:bg-black/70"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              <Tag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Editar Produto
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Atualize o preço ou mercado caso tenha encontrado oferta melhor
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
            Registro anterior:{' '}
            <strong>
              {produto.preco > 0 ? formatBRL(produto.preco) : 'Sem preço cadastrado'}
            </strong>
            {produto.mercado ? ` em ${produto.mercado}` : ''}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Produto *
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Preço (R$){' '}
              <span className="font-normal lowercase text-slate-400">(opcional)</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                R$
              </span>
              <input
                type="text"
                inputMode="decimal"
                autoFocus
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
                placeholder="0,00"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Mercado{' '}
              <span className="font-normal lowercase text-slate-400">(opcional)</span>
            </label>
            <div className="relative">
              <Store className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                list="edit-mercados-sugeridos"
                value={mercado}
                onChange={(e) => setMercado(e.target.value)}
                placeholder="Ex: Atacadão, Carrefour..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <datalist id="edit-mercados-sugeridos">
                {knownMarkets.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
          </div>

          {showQuantities && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Qtd. base{' '}
                  <span className="font-normal lowercase text-slate-400">(opcional)</span>
                </label>
                <input
                  type="text"
                  value={quantidadeBase}
                  onChange={(e) => setQuantidadeBase(e.target.value)}
                  placeholder="Ex: 5"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Qtd. precisa{' '}
                  <span className="font-normal lowercase text-slate-400">(opcional)</span>
                </label>
                <input
                  type="text"
                  value={quantidadePrecisa}
                  onChange={(e) => setQuantidadePrecisa(e.target.value)}
                  placeholder="Ex: 2"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || !nome.trim()}
              className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
