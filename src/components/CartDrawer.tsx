import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types/catalog';
import { computeCartSummary, formatBRL } from '../utils/catalogEngine';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  minimumOrder: number;
  storeName: string;
  onClose: () => void;
  onUpdateQuantity: (productId: string, size: string, delta: number) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  cart,
  minimumOrder,
  storeName,
  onClose,
  onUpdateQuantity,
  onClearCart,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [orderDone, setOrderDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const summary = computeCartSummary(cart, minimumOrder);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Informe seu nome para finalizar o pedido.');
      return;
    }
    if (!summary.meetsMinimum) {
      setFormError(
        `O pedido mínimo é ${formatBRL(minimumOrder)}. Adicione mais ${formatBRL(
          summary.remainingForMinimum
        )}.`
      );
      return;
    }
    setFormError(null);
    setOrderDone(true);
    onClearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="px-5 py-4 bg-[#1B1648] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-indigo-200" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="text-base font-bold">
              Sua Sacola ({summary.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setOrderDone(false);
              onClose();
            }}
            aria-label="Fechar sacola"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-indigo-100 hover:bg-white/15"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {orderDone ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" aria-hidden="true" />
              <h3 className="text-lg font-bold text-emerald-950">
                Pedido registrado!
              </h3>
              <p className="text-sm text-emerald-800">
                Obrigado, {customerName}. Seu resumo de pedido para{' '}
                <strong>{storeName}</strong> foi confirmado.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderDone(false);
                  setCustomerName('');
                  onClose();
                }}
                className="mt-2 h-10 px-5 rounded-lg bg-[#231B59] text-white text-xs font-semibold"
              >
                Voltar ao Catálogo
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-700">
                Sua sacola está vazia
              </p>
              <p className="text-xs text-slate-500">
                Clique em Detalhes em qualquer produto para adicionar itens.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200/80">
              {cart.map((item) => (
                <li
                  key={`${item.product.id}-${item.size}`}
                  className="py-3.5 flex gap-3.5 items-center"
                >
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-20 rounded-lg object-cover bg-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {item.product.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Tam: {item.size} ·{' '}
                      <span className="font-mono tabular-nums font-medium text-slate-700">
                        {formatBRL(item.product.price)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-slate-200 rounded-md">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.size, -1)
                          }
                          aria-label={`Remover uma unidade de ${item.product.name}`}
                          className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold font-mono tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.size, 1)
                          }
                          aria-label={`Adicionar uma unidade de ${item.product.name}`}
                          className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(
                            item.product.id,
                            item.size,
                            -item.quantity
                          )
                        }
                        aria-label={`Excluir ${item.product.name} da sacola`}
                        className="p-1.5 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && !orderDone && (
          <form
            onSubmit={handleCheckout}
            className="p-5 border-t border-slate-200 bg-slate-50 space-y-3"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Subtotal</span>
              <span className="text-lg font-extrabold text-slate-900 font-mono tabular-nums">
                {formatBRL(summary.subtotal)}
              </span>
            </div>

            {!summary.meetsMinimum && (
              <p className="text-xs text-amber-700 font-medium">
                Faltam {formatBRL(summary.remainingForMinimum)} para atingir o pedido
                mínimo ({formatBRL(minimumOrder)}).
              </p>
            )}

            <div>
              <label
                htmlFor="checkout-name"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Seu nome completo
              </label>
              <input
                id="checkout-name"
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Ex: Maria Clara"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
              />
            </div>

            {formError && (
              <p className="text-xs text-rose-600" role="alert">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#231B59] hover:bg-[#312678] text-white text-sm font-semibold transition-colors"
            >
              Finalizar Pedido
            </button>
          </form>
        )}
      </aside>
    </div>
  );
};
