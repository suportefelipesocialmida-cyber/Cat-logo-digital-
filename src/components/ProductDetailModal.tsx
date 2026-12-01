import React, { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import type { ProductItem } from '../types/catalog';
import { formatBRL } from '../utils/catalogEngine';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (product: ProductItem, size: string, quantity: number) => void;
  onContinue: (product: ProductItem, size: string, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onContinue,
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
  const activeSize = selectedSize || sizes[0];

  const handleAddOnly = () => {
    onAddToCart(product, activeSize, quantity);
    onClose();
  };

  const handleContinueNextStep = () => {
    onContinue(product, activeSize, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-2xl max-h-[92dvh] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-y-auto md:overflow-hidden flex flex-col md:grid md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do produto"
          className="sticky md:absolute top-3 right-3 self-end z-20 -mb-9 md:mb-0 mr-3 md:mr-0 mt-3 md:mt-0 w-9 h-9 shrink-0 rounded-full bg-white/95 hover:bg-white text-slate-700 shadow-sm flex items-center justify-center border border-slate-200"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="shrink-0 h-52 sm:h-64 md:h-full w-full bg-[#F4F5F8] flex items-center justify-center overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain md:object-cover md:object-top"
            />
          ) : (
            <div className="w-full h-full min-h-[200px] flex items-center justify-center text-sm text-slate-500">
              Sem imagem
            </div>
          )}
        </div>

        <div className="p-4 sm:p-6 flex flex-col justify-between gap-4 md:overflow-y-auto">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#231B59]">
              {product.category}
            </div>
            <h2
              id="product-modal-title"
              className="mt-1 text-lg sm:text-xl font-bold text-slate-900 leading-snug"
            >
              {product.name}
            </h2>

            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                {formatBRL(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-slate-400 line-through font-mono tabular-nums">
                  {formatBRL(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {product.description || 'Produto disponível no catálogo digital.'}
            </p>

            {/* Size selector */}
            <div className="mt-3.5">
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

          <div className="pt-3.5 border-t border-slate-100 space-y-2.5">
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

            <div className="space-y-2 pt-0.5">
              <button
                type="button"
                onClick={handleAddOnly}
                className="w-full h-11 rounded-xl border-2 border-[#231B59] bg-white hover:bg-[#F5F4FB] text-[#231B59] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>Adicionar à sacola</span>
              </button>

              <button
                type="button"
                onClick={handleContinueNextStep}
                className="w-full h-11 rounded-xl bg-[#231B59] hover:bg-[#312678] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>
                  Continuar · {formatBRL(product.price * quantity)}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
