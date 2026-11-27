import { useMemo, useState, type FormEvent } from 'react';
import {
  Edit3,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORIAS,
  UNIDADES,
  getCategoriaConfig,
  type Produto,
  type SaveProductPayload,
} from '../types/market';
import { formatBRL, formatDateBR, parseDecimalInput } from '../utils/format';

interface ProductsViewProps {
  produtos: Produto[];
  onSaveProduct: (payload: SaveProductPayload) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onAddProductToList: (produto: Produto) => Promise<void>;
}

export function ProductsView({
  produtos,
  onSaveProduct,
  onDeleteProduct,
  onAddProductToList,
}: ProductsViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);

  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('Mercearia');
  const [unidadePadrao, setUnidadePadrao] = useState('un');
  const [ultimoPreco, setUltimoPreco] = useState('');
  const [ultimoMercado, setUltimoMercado] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return produtos.filter((p) => {
      if (categoryFilter !== 'Todas' && p.categoria !== categoryFilter) return false;
      if (q) {
        return (
          p.nome.toLowerCase().includes(q) ||
          p.categoria.toLowerCase().includes(q) ||
          p.ultimoMercado.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [produtos, search, categoryFilter]);

  const openCreate = () => {
    setEditingId(undefined);
    setNome('');
    setCategoria('Mercearia');
    setUnidadePadrao('un');
    setUltimoPreco('');
    setUltimoMercado('');
    setShowForm(true);
  };

  const openEdit = (prod: Produto) => {
    setEditingId(prod.id);
    setNome(prod.nome);
    setCategoria(prod.categoria);
    setUnidadePadrao(prod.unidadePadrao);
    setUltimoPreco(prod.ultimoPreco > 0 ? String(prod.ultimoPreco) : '');
    setUltimoMercado(prod.ultimoMercado);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSaveProduct({
        id: editingId,
        nome: nome.trim(),
        categoria,
        unidadePadrao,
        ultimoPreco: parseDecimalInput(ultimoPreco),
        ultimoMercado: ultimoMercado.trim(),
      });
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (prod: Produto) => {
    if (window.confirm(`Remover "${prod.nome}" do catálogo de produtos?`)) {
      void onDeleteProduct(prod.id);
    }
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* Cabeçalho e filtros */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">Catálogo de Produtos</h2>
          <p className="text-xs text-slate-500">
            Histórico automático de último preço e menor preço já pago ({produtos.length}{' '}
            itens)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar produto..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500"
          >
            <option value="Todas">Todas categorias</option>
            {CATEGORIAS.map((c) => (
              <option key={c.nome} value={c.nome}>
                {c.nome}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Novo Produto
          </button>
        </div>
      </div>

      {/* Formulário inline */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-xs"
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              {editingId ? 'Editar Produto' : 'Cadastrar Novo Produto'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Nome do produto *"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 lg:col-span-2"
            />
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
            >
              {CATEGORIAS.map((c) => (
                <option key={c.nome} value={c.nome}>
                  {c.nome}
                </option>
              ))}
            </select>
            <select
              value={unidadePadrao}
              onChange={(e) => setUnidadePadrao(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
            >
              {UNIDADES.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
            <input
              type="text"
              inputMode="decimal"
              value={ultimoPreco}
              onChange={(e) => setUltimoPreco(e.target.value)}
              placeholder="Preço (R$)"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              value={ultimoMercado}
              onChange={(e) => setUltimoMercado(e.target.value)}
              placeholder="Último mercado onde comprou (opcional)"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 sm:max-w-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting || !nome.trim()}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {submitting ? 'Salvando...' : 'Salvar Produto'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Grade de produtos */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Package className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            Nenhum produto encontrado
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Os produtos são cadastrados automaticamente quando você finaliza uma compra, ou
            você pode cadastrá-los manualmente aqui.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((prod) => {
            const cat = getCategoriaConfig(prod.categoria);
            return (
              <div
                key={prod.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {prod.nome}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${cat.badgeClass}`}
                        >
                          {prod.categoria}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          • {prod.unidadePadrao}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(prod)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        title="Editar produto"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(prod)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Excluir produto"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
                    <div>
                      <p className="text-[10px] uppercase text-slate-400">Último preço</p>
                      <p className="font-bold text-slate-900">
                        {prod.ultimoPreco > 0 ? formatBRL(prod.ultimoPreco) : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="flex items-center gap-1 text-[10px] uppercase text-emerald-700">
                        <Tag className="h-2.5 w-2.5" />
                        Menor preço
                      </p>
                      <p className="font-bold text-emerald-700">
                        {prod.menorPreco > 0 ? formatBRL(prod.menorPreco) : '—'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="min-w-0 text-[11px] text-slate-500">
                    <p className="truncate">
                      {prod.ultimoMercado || 'Mercado não informado'}
                    </p>
                    {prod.ultimaCompraEm && (
                      <p className="text-[10px] text-slate-400">
                        Em {formatDateBR(prod.ultimaCompraEm)}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => void onAddProductToList(prod)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    + Lista
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
