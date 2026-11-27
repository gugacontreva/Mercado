import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ClipboardList,
  PackagePlus,
  ShoppingCart,
  Store,
} from 'lucide-react';
import type { AddProductPayload, TabId } from '../types/market';
import { parseDecimalInput } from '../utils/format';

interface ProductFormViewProps {
  totalProductsCount: number;
  toBuyCount: number;
  knownMarkets: string[];
  onAddProduct: (payload: AddProductPayload) => Promise<boolean>;
  onNavigate: (tab: TabId) => void;
}

export function ProductFormView({
  totalProductsCount,
  toBuyCount,
  knownMarkets,
  onAddProduct,
  onNavigate,
}: ProductFormViewProps) {
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [mercado, setMercado] = useState('');
  const [precisaComprar, setPrecisaComprar] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || submitting) return;

    setSubmitting(true);
    try {
      const ok = await onAddProduct({
        nome: nome.trim(),
        preco: parseDecimalInput(preco),
        mercado: mercado.trim(),
        precisaComprar,
      });
      if (ok) {
        setNome('');
        setPreco('');
        setMercado('');
        setPrecisaComprar(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <PackagePlus className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Cadastrar Produto
            </h2>
            <p className="text-xs text-slate-500">
              Informe o nome do produto, o preço e o mercado da última compra
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="produto-nome"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Produto *
            </label>
            <input
              id="produto-nome"
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Arroz Tipo 1 (5kg), Leite Integral, Sabonete..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="produto-preco"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Preço da última compra (R$) *
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                  R$
                </span>
                <input
                  id="produto-preco"
                  type="text"
                  inputMode="decimal"
                  required
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                  placeholder="0,00"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="produto-mercado"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Mercado da última compra *
              </label>
              <div className="relative">
                <Store className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="produto-mercado"
                  type="text"
                  required
                  list="mercados-sugeridos"
                  value={mercado}
                  onChange={(e) => setMercado(e.target.value)}
                  placeholder="Ex: Atacadão, Carrefour, Assaí..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
                <datalist id="mercados-sugeridos">
                  {knownMarkets.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 transition hover:bg-slate-100/70">
            <input
              type="checkbox"
              checked={precisaComprar}
              onChange={(e) => setPrecisaComprar(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>Já marcar como &quot;Precisa comprar&quot;</span>
          </label>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting || !nome.trim()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50 sm:w-auto"
            >
              <PackagePlus className="h-4 w-4" />
              {submitting ? 'Salvando...' : 'Incluir Produto'}
            </button>
          </div>
        </form>
      </div>

      {/* Atalhos para os outros menus */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('lista')}
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-emerald-300 hover:bg-emerald-50/30"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Lista de Compras</p>
              <p className="text-xs text-slate-500">
                {totalProductsCount}{' '}
                {totalProductsCount === 1
                  ? 'produto cadastrado'
                  : 'produtos cadastrados'}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('precisa-comprar')}
          className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 text-left shadow-xs transition hover:border-emerald-300 hover:bg-emerald-50"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Precisa Comprar</p>
              <p className="text-xs text-emerald-700">
                {toBuyCount}{' '}
                {toBuyCount === 1 ? 'produto selecionado' : 'produtos selecionados'}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-emerald-600" />
        </button>
      </div>
    </div>
  );
}
