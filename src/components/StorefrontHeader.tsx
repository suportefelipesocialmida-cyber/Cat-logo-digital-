import React from 'react';
import { ChevronsDown, Clock, Menu, ShieldCheck, ShoppingBag } from 'lucide-react';
import type { StoreConfig } from '../types/catalog';
import { formatBRL } from '../utils/catalogEngine';

interface StorefrontHeaderProps {
  store: StoreConfig;
  cartCount: number;
  imagesReady?: boolean;
  onOpenMenu: () => void;
  onOpenCart: () => void;
  onScrollToCatalog: () => void;
}

export const StorefrontHeader: React.FC<StorefrontHeaderProps> = ({
  store,
  cartCount,
  imagesReady = true,
  onOpenMenu,
  onOpenCart,
  onScrollToCatalog,
}) => {
  return (
    <header className="bg-white border-b border-slate-200/80">
      {/* Top deep bluish-purple / dark indigo-navy facade banner */}
      <div
        className="text-white"
        style={{
          background:
            'linear-gradient(135deg, #161340 0%, #231B59 52%, #2E2270 100%)',
        }}
      >
        {/* Top Bar strictly above the horizontal divider */}
        <div className="relative z-10 border-b border-white/10">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 pt-3.5 pb-3">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Abrir menu de categorias"
              className="min-w-[40px] min-h-[40px] -ml-1.5 rounded-lg flex items-center justify-center text-white/90 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir sacola de compras (${cartCount} itens)`}
              className="relative min-w-[40px] min-h-[40px] -mr-1.5 rounded-lg inline-flex items-center justify-center text-white/95 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#25D366] text-white text-[10px] font-bold font-mono tabular-nums flex items-center justify-center shadow-sm ring-2 ring-[#1B1648]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Facade Hero strictly from the divider downward */}
        <div className="relative overflow-hidden">
          {store.facadeImageUrl ? (
            <div
              className={`pointer-events-none absolute inset-0 flex justify-center overflow-hidden transition-opacity duration-200 ${
                imagesReady ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div className="relative w-full max-w-[700px] h-full">
                <img
                  src={store.facadeImageUrl}
                  alt=""
                  aria-hidden="true"
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[50%_10%]"
                />
                {/* Soft horizontal & center readability scrim without any top band above divider */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(22, 19, 64, 0.08) 0%, rgba(22, 19, 64, 0.06) 68%, rgba(22, 19, 64, 0.58) 100%), linear-gradient(90deg, #1E1850 0%, rgba(30, 24, 80, 0) 24%, rgba(39, 30, 96, 0) 76%, #271E60 100%), radial-gradient(ellipse 42% 64% at 50% 48%, rgba(22, 19, 64, 0.62) 0%, rgba(22, 19, 64, 0) 100%)',
                  }}
                />
              </div>
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 20% 20%, rgba(165, 180, 252, 0.3) 0%, transparent 50%), radial-gradient(circle at 82% 72%, rgba(139, 92, 246, 0.25) 0%, transparent 45%)',
              }}
            />
          )}

          {/* Written Storefront Facade Logo directly on top of the deep bluish-purple banner */}
          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-16 sm:pt-7 sm:pb-20 text-center">
            <div className="inline-flex flex-col items-center">
              <span className="text-[10px] sm:text-[11px] font-medium tracking-[0.14em] sm:tracking-[0.22em] uppercase text-indigo-200/90">
                {store.facadeSubtitle || 'Catálogo Digital'}
              </span>
              <div
                className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {store.facadeLogoText}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Circular Emblem positioned lower along the bottom banner seam + Store Info */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center -mt-10 sm:-mt-11 pb-6">
          <div className="relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white border-4 border-white shadow-md overflow-hidden flex items-center justify-center">
            {store.logoImageUrl ? (
              <img
                src={store.logoImageUrl}
                alt={`Logo de ${store.storeName}`}
                loading="eager"
                decoding="sync"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-opacity duration-200 ${
                  imagesReady ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : (
              <svg
                viewBox="0 0 64 64"
                className="w-14 h-14 sm:w-16 sm:h-16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <circle
                  cx="32"
                  cy="32"
                  r="27"
                  stroke="#231B59"
                  strokeWidth="2.2"
                  strokeDasharray="3.5 3"
                />
                <circle cx="32" cy="32" r="20" stroke="#231B59" strokeWidth="1.5" opacity="0.25" />
                <path
                  d="M24 27C24 22.5817 27.5817 19 32 19C36.4183 19 40 22.5817 40 27"
                  stroke="#231B59"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M20 27H44L42 43C41.8 44.6 40.5 45.8 38.9 45.8H25.1C23.5 45.8 22.2 44.6 22 43L20 27Z"
                  fill="#231B59"
                />
                <circle cx="28" cy="34" r="1.8" fill="#FFFFFF" />
                <circle cx="36" cy="34" r="1.8" fill="#FFFFFF" />
              </svg>
            )}
          </div>

          <div className="mt-3 text-center max-w-lg">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 inline-flex items-center justify-center gap-1.5">
              <span>{store.storeName.replace(/\.+$/, '')}</span>
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 sm:w-6 sm:h-6 shrink-0"
                role="img"
                aria-label="Perfil verificado"
              >
                <path
                  d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
                  fill="#0095F6"
                />
                <path
                  d="m9 12 2 2 4-4"
                  stroke="#FFFFFF"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {store.description}
            </p>

            <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Clock
                className={`w-3.5 h-3.5 ${store.isOpen ? 'text-emerald-600' : 'text-rose-600'}`}
                aria-hidden="true"
              />
              <span>{store.isOpen ? 'Aberto agora' : 'Fechado no momento'}</span>
            </div>

            <div className="mt-4 flex justify-center">
              <a
                href="#catalog-start"
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToCatalog();
                }}
                className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#231B59] hover:bg-[#161340] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#231B59]/20 transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231B59]"
              >
                <span>Ver catálogos e produtos</span>
                <ChevronsDown
                  className="w-4 h-4 text-indigo-200 motion-safe:animate-[catalog-arrow-nudge_1.8s_ease-in-out_infinite] group-hover:translate-y-0.5 transition-transform"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <div className="mt-4 w-full max-w-md border-t border-slate-200/80 pt-3.5 flex items-center justify-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-[#231B59] shrink-0" aria-hidden="true" />
            <span>Pedido mínimo:</span>
            <span className="font-bold text-slate-900 font-mono tabular-nums">
              {formatBRL(store.minimumOrder)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
