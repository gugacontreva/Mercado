import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Sparkles, X } from 'lucide-react';
import {
  CATEGORIAS,
  UNIDADES,
  type AddListItemPayload,
  type ItemLista,
  type Produto,
} from '../types/market';
import { formatBRL, parseDecimalInput } from '../utils/format';

interface ItemModalProps {
  isOpen: boolean;
  editingItem: ItemLista | null;
  produtos: Produto[];
  defaultMarket: string;
  onClose: () => void;
  onSave: (payload: AddListItemPayload, editingId?: string) => Promise<void>;
}

export function ItemModal({
  isOpen,
  editingItem,
  produtos,
  defaultMarket,
  onClose,
  onSave,
}: ItemModalProps) {
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('Mercearia');
  const [quantidade, setQuantidade] = useState('1');
  const [unidade, setUnidade] = useState('un');
  const [precoEstimado, setPrecoEstimado] = useState('');
  const [precoReal, setPrecoReal] = useState('');
  const [mercado, setMercado] = useState('');
  const [observacao, setObservacao] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setNome(editingItem.nome);
      setCategoria(editingItem.categoria);
      setQuantidade(String(editingItem.quantidade));
      setUnidade(editingItem.unidade);
      setPrecoEstimado(editingItem.precoEstimado > 0 ? String(editingItem.precoEstimado) : '');
      setPrecoReal(editingItem.precoReal > 0 ? String(editingItem.precoReal) : '');
      setMercado(editingItem.mercado);
      setObservacao(editingItem.observacao);
    } else {
      setNome('');
      setCategoria('Mercearia');
      setQuantidade('1');
      setUnidade('un');
      setPrecoEstimado('');
      setPrecoReal('');
      setMercado(defaultMarket || '');
      setObservacao('');
    }
    setShowSuggestions(false);
  }, [isOpen, editingItem, defaultMarket]);

  const suggestions = useMemo(() => {
    const query = nome.trim().toLowerCase();
    if (!query || editingItem) return [];
    return produtos
      .filter((p) => p.nome.toLowerCase().includes(query))
      .slice(0, 6);
  }, [nome, produtos, editingItem]);

  if (!isOpen) return null;

  const handleSelectProduct = (prod: Produto) => {
    setNome(prod.nome);
    setCategoria(prod.categoria || 'Outros');
    setUnidade(prod.unidadePadrao || 'un');
    if (prod.ultimoPreco > 0) {
      setPrecoEstimado(String(prod.ultimoPreco));
    }
    if (prod.ultimoMercado) {
      setMercado(prod.ultimoMercado);
    }
    setShowSuggestions(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSave(
        {
          nome: nome.trim(),
          categoria,
          quantidade: Math.max(0.01, parseDecimalInput(quantidade) || 1),
          unidade,
          precoEstimado: parseDecimalInput(precoEstimado),
          precoReal: parseDecimalInput(precoReal),
          mercado: mercado.trim(),
          observacao: observacao.trim(),
        },
        editingItem?.id
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            {editingItem ? 'Editar item da lista' : 'Novo item na lista'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="relative">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Nome do produto *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={nome}
              onChange={(e) => {
                setNome(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Ex: Arroz Tipo 1, Leite Integral..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-500">
                  <Sparkles className="h-3 w-3 text-emerald-600" />
                  Sugestões do seu catálogo
                </div>
                {suggestions.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => handleSelectProduct(prod)}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition hover:bg-emerald-50"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{prod.nome}</p>
                      <p className="text-xs text-slate-500">
                        {prod.categoria} • {prod.unidadePadrao}
                        {prod.ultimoMercado ? ` • ${prod.ultimoMercado}` : ''}
                      </p>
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Categoria
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              >
                {CATEGORIAS.map((cat) => (
                  <option key={cat.nome} value={cat.nome}>
                    {cat.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Qtd
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={quantidade}
                  onChange={(e) => setQuantidade(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Unidade
                </label>
                <select
                  value={unidade}
                  onChange={(e) => setUnidade(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                >
                  {UNIDADES.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Preço estimado (un.)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                  R$
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={precoEstimado}
                  onChange={(e) => setPrecoEstimado(e.target.value)}
                  placeholder="0,00"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Preço real (un.)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                  R$
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={precoReal}
                  onChange={(e) => setPrecoReal(e.target.value)}
                  placeholder="0,00"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Mercado preferencial (opcional)
            </label>
            <input
              type="text"
              value={mercado}
              onChange={(e) => setMercado(e.target.value)}
              placeholder="Ex: Atacadão, Carrefour, Hortifruti..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Observação (opcional)
            </label>
            <input
              type="text"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Marca, tamanho, detalhe..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || !nome.trim()}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? 'Salvando...' : editingItem ? 'Salvar alterações' : 'Adicionar item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
