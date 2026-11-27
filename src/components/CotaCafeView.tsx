import { useMemo, useState } from 'react';
import {
  ClipboardList,
  Coffee,
  PackagePlus,
  ShoppingCart,
} from 'lucide-react';
import type { AddProductPayload, Produto, SubTabId } from '../types/market';
import { ProductFormView } from './ProductFormView';
import { ShoppingListTableView } from './ShoppingListTableView';
import { ToBuyTableView } from './ToBuyTableView';

interface CotaCafeViewProps {
  produtos: Produto[];
  knownMarkets: string[];
  onAddProduct: (payload: AddProductPayload) => Promise<boolean>;
  onToggleNeedsBuy: (produto: Produto) => Promise<void>;
  onToggleBought: (produto: Produto) => Promise<void>;
  onUpdateQuantityPrecisa: (
    produto: Produto,
    quantidadePrecisa: string
  ) => Promise<void>;
  onUpdateQuantityBought: (
    produto: Produto,
    quantidadeComprada: number
  ) => Promise<void>;
  onEditProduct: (produto: Produto) => void;
  onRequestDeleteProduct: (produto: Produto) => void;
  onRequestRemoveFromToBuy: (produto: Produto) => void;
  onClearPurchased: () => Promise<void>;
}

export function CotaCafeView({
  produtos,
  knownMarkets,
  onAddProduct,
  onToggleNeedsBuy,
  onToggleBought,
  onUpdateQuantityPrecisa,
  onUpdateQuantityBought,
  onEditProduct,
  onRequestDeleteProduct,
  onRequestRemoveFromToBuy,
  onClearPurchased,
}: CotaCafeViewProps) {
  const [subTab, setSubTab] = useState<SubTabId>('produtos');

  const toBuyCount = useMemo(
    () => produtos.filter((p) => p.precisaComprar).length,
    [produtos]
  );

  const subTabs: {
    id: SubTabId;
    label: string;
    icon: typeof PackagePlus;
    badge?: number;
  }[] = [
    { id: 'produtos', label: 'Produtos', icon: PackagePlus },
    {
      id: 'lista',
      label: 'Lista de Compras',
      icon: ClipboardList,
      badge: produtos.length,
    },
    {
      id: 'precisa-comprar',
      label: 'Precisa Comprar',
      icon: ShoppingCart,
      badge: toBuyCount,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Cabeçalho exclusivo da aba Cota do Café */}
      <div className="flex flex-col gap-4 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50 to-orange-50/70 p-4 shadow-xs dark:border-amber-900/60 dark:from-amber-950/40 dark:to-slate-900 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white shadow-xs">
            <Coffee className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Cota do Café
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Controle separado para itens do café com quantidade base, precisa e comprada
            </p>
          </div>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-amber-200/80 bg-white/90 p-1 dark:border-slate-700 dark:bg-slate-900">
          {subTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`inline-flex min-w-[1.2rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {subTab === 'produtos' && (
        <ProductFormView
          totalProductsCount={produtos.length}
          toBuyCount={toBuyCount}
          knownMarkets={knownMarkets}
          onAddProduct={onAddProduct}
          onGoToList={() => setSubTab('lista')}
          onGoToToBuy={() => setSubTab('precisa-comprar')}
          title="Cadastrar Item — Cota do Café"
          subtitle="Informe o item do café; preço, mercado e quantidades são opcionais"
          productPlaceholder="Ex: Café em Pó (500g), Açúcar, Filtro 103, Leite, Biscoito..."
          listLabel="Lista da Cota do Café"
          showQuantities
        />
      )}

      {subTab === 'lista' && (
        <ShoppingListTableView
          produtos={produtos}
          onToggleNeedsBuy={onToggleNeedsBuy}
          onEditProduct={onEditProduct}
          onRequestDeleteProduct={onRequestDeleteProduct}
          onGoToToBuy={() => setSubTab('precisa-comprar')}
          title="Lista de Compras — Cota do Café"
          emptyHint="Acesse a sub-aba Produtos da Cota do Café para cadastrar os itens."
          showQuantities
          onUpdateQuantityPrecisa={onUpdateQuantityPrecisa}
        />
      )}

      {subTab === 'precisa-comprar' && (
        <ToBuyTableView
          produtos={produtos}
          onToggleBought={onToggleBought}
          onUpdateQuantityBought={onUpdateQuantityBought}
          onEditProduct={onEditProduct}
          onRequestRemoveFromToBuy={onRequestRemoveFromToBuy}
          onClearPurchased={onClearPurchased}
          onGoToList={() => setSubTab('lista')}
          title="Precisa Comprar — Cota do Café"
          showQuantities
        />
      )}
    </div>
  );
}
