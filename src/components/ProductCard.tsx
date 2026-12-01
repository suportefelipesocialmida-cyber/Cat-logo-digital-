import React, { useState } from 'react';
import { Image as ImageIcon, ShoppingBag } from 'lucide-react';
import type { ProductItem } from '../types/catalog';
import { formatBRL } from '../utils/catalogEngine';

interface ProductCardProps {
  product: ProductItem;
  imagesReady?: boolean;
  onOpenDetails: (product: ProductItem) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  imagesReady = true,
  onOpenDetails,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article
      data-testid="product-card"
      className="bg-white border border-slate-200/90 rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
    >
      {/* 3:4 Product Image with bottom scrim & title overlay matching attached mockup */}
      <div className="relative aspect-[3/4] w-full bg-slate-200/70 overflow-hidden">
        {product.imageUrl && !imgFailed ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="eager"
            decoding="sync"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-cover transition-opacity duration-200 ${
              imagesReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#231B59]/15 to-[#2E2270]/25 flex flex-col items-center justify-center p-4 text-center">
            <ImageIcon className="w-8 h-8 text-[#231B59]/60 mb-2" aria-hidden="true" />
            <span className="text-xs font-medium text-slate-600">{product.category}</span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
        />

        <h3 className="absolute inset-x-0 bottom-0 p-3 text-xs sm:text-sm font-semibold text-white leading-snug text-center line-clamp-2 drop-shadow-xs">
          {product.name}
        </h3>
      </div>

      {/* Pricing & Deep Bluish-Purple Detalhes CTA */}
      <div className="p-3 sm:p-4 flex flex-col justify-between flex-1">
        <div>
          {product.originalPrice && product.originalPrice > product.price ? (
            <div className="text-[11px] sm:text-xs text-slate-400 line-through font-mono tabular-nums">
              De: {formatBRL(product.originalPrice)}
            </div>
          ) : (
            <div className="text-[11px] sm:text-xs text-slate-400">
              {product.category}
            </div>
          )}

          <div className="mt-0.5 text-[11px] sm:text-xs text-slate-500">
            A partir de apenas
          </div>

          <div className="mt-0.5 text-base sm:text-lg font-extrabold text-slate-900 font-mono tabular-nums">
            {formatBRL(product.price)}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetails(product)}
          aria-label={`Ver detalhes de ${product.name}`}
          className="mt-3 w-full h-10 rounded-lg bg-[#231B59] hover:bg-[#312678] text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Detalhes</span>
        </button>
      </div>
    </article>
  );
};
