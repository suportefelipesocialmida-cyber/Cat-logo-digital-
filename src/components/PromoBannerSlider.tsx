import React, { useEffect, useMemo, useState } from 'react';
import type { StoreConfig } from '../types/catalog';

interface PromoBannerSliderProps {
  store: StoreConfig;
  imagesReady?: boolean;
}

export const PromoBannerSlider: React.FC<PromoBannerSliderProps> = ({
  store,
  imagesReady = true,
}) => {
  const slides = useMemo(() => {
    const list = (store.promoImages || [])
      .map((url) => url.trim())
      .filter(Boolean);
    if (list.length > 0) return list;
    return store.promoImageUrl ? [store.promoImageUrl] : [];
  }, [store.promoImages, store.promoImageUrl]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3500);

    return () => window.clearInterval(timer);
  }, [slides.length, isPaused]);

  return (
    <section
      aria-label="Oferta em destaque"
      data-testid="promo-banner-section"
      data-active-slide={activeIndex}
      className="pb-6 border-b border-slate-200/90"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {slides.length > 0 && (
        <div className="relative -mx-4 sm:mx-0 overflow-hidden sm:rounded-xl bg-slate-200/70">
          <div
            className={`flex transition-all duration-300 ease-out ${
              imagesReady ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {slides.map((src, idx) => (
              <div
                key={`${idx}-${src.slice(0, 48)}`}
                className="w-full shrink-0 aspect-[16/9] sm:aspect-[21/9] max-h-[340px]"
              >
                <img
                  src={src}
                  alt={`${store.promoHighlight || 'Promoção'} — Imagem ${idx + 1}`}
                  loading="eager"
                  decoding="sync"
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {slides.length > 1 && (
            <div
              className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-slate-950/45 backdrop-blur-xs"
              role="tablist"
              aria-label="Selecionar imagem do banner"
            >
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={activeIndex === idx}
                  aria-label={`Slide ${idx + 1} de ${slides.length}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    activeIndex === idx
                      ? 'w-5 bg-white'
                      : 'w-2 bg-white/55 hover:bg-white/85'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="pt-5 text-center">
        {store.promoTitle && (
          <div className="text-xs font-bold tracking-[0.24em] uppercase text-[#231B59]">
            {store.promoTitle}
          </div>
        )}
        {store.promoHighlight && (
          <div
            className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1B1648]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {store.promoHighlight}
          </div>
        )}
        {store.promoSubtitle && (
          <p className="mt-1.5 text-xs font-semibold tracking-wider uppercase text-slate-600">
            {store.promoSubtitle}
          </p>
        )}
      </div>
    </section>
  );
};
