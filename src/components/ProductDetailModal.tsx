import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import type { ProductItem } from '../types/catalog';
import { formatBRL } from '../utils/catalogEngine';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (product: ProductItem, size: string, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'Único');
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const sizes = product.sizes.length > 0 ? product.sizes : ['Único'];

  const handleConfirm = () => {
    onAddToCart(product, selectedSize || sizes[0], quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do produto"
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-700 shadow-sm flex items-center justify-center border border-slate-200"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="aspect-[3/4] md:aspect-auto md:h-full bg-slate-100">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[260px] flex items-center justify-center text-sm text-slate-500">
              Sem imagem
            </div>
          )}
        </div>

        <div className="p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#231B59]">
              {product.category}
            </div>
            <h2
              id="product-modal-title"
              className="mt-1.5 text-xl font-bold text-slate-900 leading-snug"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                {formatBRL(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-slate-400 line-through font-mono tabular-nums">
                  {formatBRL(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              {product.description || 'Produto disponível no catálogo digital.'}
            </p>

            {/* Size selector */}
            <div className="mt-5">
              <div className="text-xs font-semibold text-slate-700 mb-2">
                Tamanho / Opção
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[44px] h-9 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                      selectedSize === size
                        ? 'bg-[#231B59] text-white border-[#231B59]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Quantidade</span>
              <div className="inline-flex items-center border border-slate-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                  className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="w-8 text-center text-sm font-bold font-mono tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                  className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="w-full h-11 rounded-xl bg-[#231B59] hover:bg-[#312678] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>
                Adicionar à sacola · {formatBRL(product.price * quantity)}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
