import React from 'react';
import { ChevronRight, Grid2X2, PlusCircle, Tag, X } from 'lucide-react';
import type { ProductItem, StoreConfig } from '../types/catalog';
import { getCategoryCounts } from '../utils/catalogEngine';

interface CategoryMenuDrawerProps {
  isOpen: boolean;
  store: StoreConfig;
  products: ProductItem[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onOpenManager: () => void;
  onClose: () => void;
}

export const CategoryMenuDrawer: React.FC<CategoryMenuDrawerProps> = ({
  isOpen,
  store,
  products,
  selectedCategory,
  onSelectCategory,
  onOpenManager,
  onClose,
}) => {
  if (!isOpen) return null;

  const categoryCounts = getCategoryCounts(products);

  const handlePick = (category: string) => {
    onSelectCategory(category);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start bg-slate-950/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-menu-drawer-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <aside className="relative z-10 w-full max-w-sm bg-white h-full shadow-2xl border-r border-slate-200 flex flex-col overflow-hidden">
        {/* Header matching storefront palette */}
        <div
          className="px-5 py-5 text-white flex items-start justify-between gap-3"
          style={{
            background:
              'linear-gradient(135deg, #161340 0%, #231B59 52%, #2E2270 100%)',
          }}
        >
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-200">
              Categorias
            </span>
            <h2 id="category-menu-drawer-title" className="text-lg font-bold mt-0.5">
              {store.facadeLogoText || store.storeName}
            </h2>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenManager();
              }}
              className="mt-3 inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold bg-white/12 hover:bg-white/20 text-white border border-white/15 transition-colors whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Meus Produtos</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu de categorias"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-indigo-100 hover:bg-white/15 shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Categories Navigation */}
        <nav aria-label="Menu de categorias da loja" className="flex-1 overflow-y-auto p-4 space-y-2">
          <button
            type="button"
            onClick={() => handlePick('Todos')}
            className={`w-full px-3.5 py-3 rounded-xl flex items-center justify-between gap-3 text-left transition-colors ${
              selectedCategory === 'Todos'
                ? 'bg-[#231B59] text-white'
                : 'bg-[#F7F8FC] text-slate-800 hover:bg-slate-100 border border-slate-200/70'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Grid2X2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-sm font-semibold truncate">Todos os Produtos</span>
            </span>
            <span
              className={`text-xs font-mono tabular-nums px-2 py-0.5 rounded-md ${
                selectedCategory === 'Todos'
                  ? 'bg-white/15 text-white'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {products.length}
            </span>
          </button>

          <div className="pt-3 pb-1 px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Categorias da Loja
            </span>
          </div>

          <ul className="space-y-1.5">
            {categoryCounts.map(({ category, count }) => {
              const active = selectedCategory === category;
              return (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => handlePick(category)}
                    className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors ${
                      active
                        ? 'bg-[#231B59] text-white'
                        : 'bg-white text-slate-800 hover:bg-[#F7F8FC] border border-slate-200/80'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Tag
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-indigo-200' : 'text-[#231B59]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-medium truncate">{category}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-xs font-mono tabular-nums ${
                          active ? 'text-indigo-100' : 'text-slate-500'
                        }`}
                      >
                        {count} {count === 1 ? 'item' : 'itens'}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 ${
                          active ? 'text-indigo-200' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </div>
  );
};
