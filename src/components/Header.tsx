import {
  BarChart3,
  History,
  Package,
  RefreshCw,
  ShoppingBasket,
  ShoppingCart,
} from 'lucide-react';
import type { TabId } from '../types/market';

interface HeaderProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  pendingCount: number;
  isGas: boolean;
  isSyncing: boolean;
  onRefresh: () => void;
}

const TABS: { id: TabId; label: string; icon: typeof ShoppingCart }[] = [
  { id: 'lista', label: 'Lista', icon: ShoppingCart },
  { id: 'historico', label: 'Histórico', icon: History },
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'produtos', label: 'Produtos', icon: Package },
];

export function Header({
  activeTab,
  onTabChange,
  pendingCount,
  isGas,
  isSyncing,
  onRefresh,
}: HeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
              <ShoppingBasket className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  Meu Mercado
                </h1>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    isGas
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                  }`}
                >
                  {isGas ? 'Planilha Google' : 'Modo Local'}
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">
                Planeje sua lista, acompanhe preços e controle seus gastos
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 md:flex">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'lista' && pendingCount > 0 && (
                    <span
                      className={`ml-0.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                        isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
            title="Sincronizar dados com a planilha"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
            <span className="hidden sm:inline">{isSyncing ? 'Sincronizando...' : 'Atualizar'}</span>
          </button>
        </div>
      </header>

      {/* Navegação mobile inferior */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
        <div className="grid grid-cols-4">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition ${
                  isActive ? 'text-emerald-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {tab.id === 'lista' && pendingCount > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                      {pendingCount}
                    </span>
                  )}
                </div>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
