import React from 'react';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import { formatBRL } from '../utils/catalogEngine';

interface FloatingBagButtonProps {
  itemCount: number;
  subtotal: number;
  visible: boolean;
  justAdded: boolean;
  onClick: () => void;
}

export const FloatingBagButton: React.FC<FloatingBagButtonProps> = ({
  itemCount,
  subtotal,
  visible,
  justAdded,
  onClick,
}) => {
  if (!visible || itemCount <= 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6 z-40 flex flex-col items-center gap-2 max-w-[calc(100vw-156px)] sm:max-w-none">
      {justAdded && (
        <div
          role="status"
          aria-live="polite"
          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold shadow-lg whitespace-nowrap"
        >
          Adicionado à sacola!
        </div>
      )}

      <button
        type="button"
        onClick={onClick}
        aria-label={`Abrir sacola (${itemCount} ${itemCount === 1 ? 'item' : 'itens'}, ${formatBRL(subtotal)})`}
        className={`group flex items-center gap-2.5 pl-2.5 pr-3 py-2 rounded-2xl text-white shadow-xl shadow-[#161340]/30 border border-white/20 transition-transform active:scale-95 hover:-translate-y-0.5 ${
          justAdded ? 'ring-4 ring-emerald-400/50' : ''
        }`}
        style={{
          background:
            'linear-gradient(135deg, #161340 0%, #231B59 55%, #2E2270 100%)',
        }}
      >
        <div className="relative w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <ShoppingBag className="w-4 h-4 text-white" aria-hidden="true" />
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#25D366] text-white text-[10px] font-extrabold font-mono tabular-nums flex items-center justify-center shadow-xs">
            {itemCount}
          </span>
        </div>

        <div className="text-left leading-tight min-w-0">
          <div className="text-xs font-bold text-white whitespace-nowrap">Ver Sacola</div>
          <div className="text-[11px] font-mono tabular-nums text-indigo-100 mt-0.5 whitespace-nowrap">
            {itemCount} {itemCount === 1 ? 'item' : 'itens'} · {formatBRL(subtotal)}
          </div>
        </div>

        <ChevronRight
          className="w-4 h-4 text-indigo-200 group-hover:translate-x-0.5 transition-transform shrink-0"
          aria-hidden="true"
        />
      </button>
    </div>
  );
};
