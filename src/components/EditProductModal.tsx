import { useEffect, useState, type FormEvent } from 'react';
import { Store, Tag, X } from 'lucide-react';
import type { Produto, UpdateProductPayload } from '../types/market';
import { formatBRL, parseDecimalInput } from '../utils/format';

interface EditProductModalProps {
  produto: Produto | null;
  knownMarkets: string[];
  onClose: () => void;
  onSave: (id: string, payload: UpdateProductPayload) => Promise<void>;
}

export function EditProductModal({
  produto,
  knownMarkets,
  onClose,
  onSave,
}: EditProductModalProps) {
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [mercado, setMercado] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!produto) return;
    setNome(produto.nome);
    setPreco(produto.preco > 0 ? produto.preco.toFixed(2).replace('.', ',') : '');
    setMercado(produto.mercado);
  }, [produto]);

  if (!produto) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSave(produto.id, {
        nome: nome.trim(),
        preco: parseDecimalInput(preco),
        mercado: mercado.trim(),
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Tag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Editar Produto</h2>
              <p className="text-xs text-slate-500">
                Atualize o preço ou mercado caso tenha encontrado oferta melhor
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            Registro anterior: <strong>{formatBRL(produto.preco)}</strong>
            {produto.mercado ? ` em ${produto.mercado}` : ''}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Produto *
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Novo preço (R$) *
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                R$
              </span>
              <input
                type="text"
                inputMode="decimal"
                required
                autoFocus
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
                placeholder="0,00"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Mercado *
            </label>
            <div className="relative">
              <Store className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                list="edit-mercados-sugeridos"
                value={mercado}
                onChange={(e) => setMercado(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
              <datalist id="edit-mercados-sugeridos">
                {knownMarkets.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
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
