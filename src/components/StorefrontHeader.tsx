import React, { useEffect, useState } from 'react';
import { ChevronDown, Menu, ShoppingBag } from 'lucide-react';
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

const VerifiedBadge: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} role="img" aria-label="Perfil verificado">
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
);

const StoreLogoEmblem: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 40 40"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Handle curving cleanly inside bag rim */}
    <path
      d="M14.8 16.5V12.2C14.8 9.2 16.7 7.5 19 7.5C21.3 7.5 23.2 9.2 23.2 12.2V16.5"
      stroke="#161340"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    {/* A-line shopping bag outline */}
    <path
      d="M11 14H27L29.15 29.4C29.3 30.5 28.45 31.5 27.3 31.5H10.7C9.55 31.5 8.7 30.5 8.85 29.4L11 14Z"
      stroke="#161340"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    {/* Handle eyelet dots */}
    <circle cx="14.8" cy="17.2" r="1.2" fill="#161340" />
    <circle cx="23.2" cy="17.2" r="1.2" fill="#161340" />
    {/* Bottom-right pointer cursor halo + arrow */}
    <path
      d="M24.2 24.2L32.4 27.7L29.1 29.1L27.7 32.4L24.2 24.2Z"
      fill="#161340"
      stroke="#FFFFFF"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <path
      d="M24.2 24.2L32.4 27.7L29.1 29.1L27.7 32.4L24.2 24.2Z"
      fill="#161340"
    />
  </svg>
);

export const StorefrontHeader: React.FC<StorefrontHeaderProps> = ({
  store,
  cartCount,
  imagesReady = true,
  onOpenMenu,
  onOpenCart,
  onScrollToCatalog,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 120);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const displayName = store.storeName.replace(/\.+$/, '');

  return (
    <header className="bg-white border-b border-slate-200/80">
      {/* Sticky compact bar shown while scrolling down (Image 1 layout: menu -> circle icon + name + verified -> bag) */}
      {isScrolled && (
        <div
          className="fixed top-0 inset-x-0 z-30 h-14 text-white border-b border-white/15 shadow-lg motion-safe:animate-[sticky-header-in_180ms_cubic-bezier(0.16,1,0.3,1)]"
          style={{
            background:
              'linear-gradient(135deg, #161340 0%, #231B59 52%, #2E2270 100%)',
          }}
        >
          <div className="mx-auto max-w-6xl h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Abrir menu de categorias"
              className="min-w-[40px] min-h-[40px] -ml-1.5 rounded-lg flex items-center justify-center text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center justify-center gap-2.5 min-w-0"
            >
              <span className="w-9 h-9 rounded-full bg-white shadow-xs flex items-center justify-center overflow-hidden shrink-0">
                {store.logoImageUrl ? (
                  <img
                    src={store.logoImageUrl}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <StoreLogoEmblem className="w-6 h-6" />
                )}
              </span>
              <span
                className="text-base sm:text-lg font-bold text-white tracking-tight truncate"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {displayName}
              </span>
              <VerifiedBadge className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
            </a>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir sacola de compras (${cartCount} itens)`}
              className="relative min-w-[40px] min-h-[40px] -mr-1.5 rounded-lg inline-flex items-center justify-center text-white hover:bg-white/10 transition-colors shrink-0"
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
      )}

      {/* Top deep bluish-purple / dark indigo-navy facade banner */}
      <div
        className="text-white"
        style={{
          background:
            'linear-gradient(135deg, #161340 0%, #231B59 52%, #2E2270 100%)',
        }}
      >
        {/* Initial Top Bar: hamburger menu on left, logo + name + verified badge, bag alone on right */}
        <div
          className={`relative z-10 border-b border-white/10 ${isScrolled ? 'invisible pointer-events-none' : ''}`}
          aria-hidden={isScrolled}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 pt-3 pb-2.5">
            <button
              type="button"
              onClick={onOpenMenu}
              tabIndex={isScrolled ? -1 : 0}
              aria-label="Abrir menu de categorias"
              className="min-w-[40px] min-h-[40px] -ml-1.5 rounded-lg flex items-center justify-center text-white/95 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center justify-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-white shadow-xs flex items-center justify-center overflow-hidden shrink-0">
                {store.logoImageUrl ? (
                  <img
                    src={store.logoImageUrl}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <StoreLogoEmblem className="w-5 h-5" />
                )}
              </span>
              <span
                className="text-sm sm:text-base font-bold text-white tracking-tight truncate"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {displayName}
              </span>
              <VerifiedBadge className="w-4 h-4 shrink-0" />
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              tabIndex={isScrolled ? -1 : 0}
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
              <StoreLogoEmblem className="w-12 h-12 sm:w-14 sm:h-14" />
            )}
          </div>

          <div className="mt-3 text-center max-w-lg">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 inline-flex items-center justify-center gap-1.5">
              <span>{displayName}</span>
              <VerifiedBadge className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {store.description}
            </p>

            <div className="mt-3 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900">
              <span
                className={`w-3 h-3 rounded-full shrink-0 ${
                  store.isOpen ? 'bg-[#22C55E]' : 'bg-rose-500'
                }`}
                aria-hidden="true"
              />
              <span>{store.isOpen ? 'Aberto agora' : 'Fechado no momento'}</span>
            </div>

            <div className="mt-3 flex justify-center">
              <a
                href="#catalog-start"
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToCatalog();
                }}
                className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-7 py-2.5 rounded-full bg-[#161340] hover:bg-[#231B59] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#161340]/20 transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#161340]"
              >
                <span>Ver catálogos e produtos</span>
                <ChevronDown
                  className="w-4 h-4 text-white/95 motion-safe:animate-[catalog-arrow-nudge_1.8s_ease-in-out_infinite] group-hover:translate-y-0.5 transition-transform"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-center gap-1.5 text-xs sm:text-sm text-slate-800 font-medium">
            <span>Pedido mínimo:</span>
            <span className="font-bold text-slate-900 tabular-nums">
              {formatBRL(store.minimumOrder)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
