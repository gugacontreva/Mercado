import {
  ClipboardList,
  Coffee,
  Moon,
  PackagePlus,
  RefreshCw,
  ShoppingBasket,
  ShoppingCart,
  Sun,
} from 'lucide-react';
import type { TabId } from '../types/market';

interface HeaderProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  totalProductsCount: number;
  toBuyCount: number;
  cafeToBuyCount: number;
  isGas: boolean;
  isSyncing: boolean;
  onRefresh: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Header({
  activeTab,
  onTabChange,
  totalProductsCount,
  toBuyCount,
  cafeToBuyCount,
  isGas,
  isSyncing,
  onRefresh,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const tabs: {
    id: TabId;
    label: string;
    mobileLabel: string;
    icon: typeof PackagePlus;
    badge?: number;
    badgeTone?: 'emerald' | 'amber' | 'neutral';
  }[] = [
    {
      id: 'produtos',
      label: 'Produtos',
      mobileLabel: 'Produtos',
      icon: PackagePlus,
    },
    {
      id: 'lista',
      label: 'Lista de Compras',
      mobileLabel: 'Lista',
      icon: ClipboardList,
      badge: totalProductsCount,
      badgeTone: 'neutral',
    },
    {
      id: 'precisa-comprar',
      label: 'Precisa Comprar',
      mobileLabel: 'Comprar',
      icon: ShoppingCart,
      badge: toBuyCount,
      badgeTone: 'emerald',
    },
    {
      id: 'cota-cafe',
      label: 'Cota do Café',
      mobileLabel: 'Cota Café',
      icon: Coffee,
      badge: cafeToBuyCount,
      badgeTone: 'amber',
    },
  ];

  const isDark = theme === 'dark';

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
              <ShoppingBasket className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg">
                  Nosso Mercado Pepe
                </h1>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    isGas
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800'
                      : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800'
                  }`}
                >
                  {isGas ? 'Planilha Google' : 'Modo Local'}
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                Mercado e Cota do Café integrados à planilha
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 lg:flex">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const badgeClass =
                tab.badgeTone === 'emerald'
                  ? 'bg-emerald-600 text-white'
                  : tab.badgeTone === 'amber'
                  ? 'bg-amber-600 text-white'
                  : isActive
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200';

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition xl:text-sm ${
                    isActive
                      ? tab.id === 'cota-cafe'
                        ? 'bg-white text-amber-700 shadow-xs dark:bg-slate-900 dark:text-amber-400'
                        : 'bg-white text-emerald-700 shadow-xs dark:bg-slate-900 dark:text-emerald-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className={`inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              title={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
              aria-label={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-600" />
              )}
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              title="Sincronizar dados com a planilha"
            >
              <RefreshCw
                className={`h-4 w-4 ${isSyncing ? 'animate-spin text-emerald-600 dark:text-emerald-400' : ''}`}
              />
              <span className="hidden sm:inline">
                {isSyncing ? 'Sincronizando...' : 'Atualizar'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Navegação mobile/tablet inferior */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
        <div className="grid grid-cols-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const activeColor =
              tab.id === 'cota-cafe'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400';

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition ${
                  isActive
                    ? activeColor
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className={`absolute -right-2.5 -top-1.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                        tab.badgeTone === 'emerald'
                          ? 'bg-emerald-600 text-white'
                          : tab.badgeTone === 'amber'
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-700 text-white dark:bg-slate-600'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span>{tab.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
