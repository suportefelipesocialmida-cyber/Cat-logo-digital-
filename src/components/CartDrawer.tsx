import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem } from '../types/catalog';
import {
  buildWhatsAppOrderUrl,
  computeCartSummary,
  formatBRL,
  formatDeliveryAddress,
} from '../utils/catalogEngine';

type CheckoutStep = 'bag' | 'delivery' | 'payment' | 'done';
type DeliveryMethod = 'delivery' | 'pickup';
type PaymentMethod = 'pix' | 'card' | 'cash';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  minimumOrder: number;
  storeName: string;
  storeAddress: string;
  storeWhatsappPhone: string;
  onClose: () => void;
  onUpdateQuantity: (productId: string, size: string, delta: number) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  cart,
  minimumOrder,
  storeName,
  storeAddress,
  storeWhatsappPhone,
  onClose,
  onUpdateQuantity,
  onClearCart,
}) => {
  const [step, setStep] = useState<CheckoutStep>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('delivery');

  // Separated address fields
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [quadra, setQuadra] = useState('');
  const [lote, setLote] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [cep, setCep] = useState('');
  const [complement, setComplement] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedTotal, setConfirmedTotal] = useState<number>(0);
  const [confirmedItems, setConfirmedItems] = useState<CartItem[]>([]);
  const [confirmedAddress, setConfirmedAddress] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setFormError(null);
      if (step === 'done') {
        setStep('bag');
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (cart.length === 0 && step !== 'done' && step !== 'bag') {
      setStep('bag');
    }
  }, [cart.length, step]);

  if (!isOpen) return null;

  const summary = computeCartSummary(cart, minimumOrder);
  const formattedAddress = formatDeliveryAddress({
    street,
    number,
    quadra,
    lote,
    neighborhood,
    cep,
    complement,
  });

  const resetAddressFields = () => {
    setStreet('');
    setNumber('');
    setQuadra('');
    setLote('');
    setNeighborhood('');
    setCep('');
    setComplement('');
  };

  const handleCloseDrawer = () => {
    if (step === 'done') {
      setStep('bag');
      setCustomerName('');
      setCustomerPhone('');
      resetAddressFields();
      setConfirmedItems([]);
      setConfirmedAddress('');
    }
    setFormError(null);
    onClose();
  };

  const handleGoToDelivery = () => {
    if (!summary.meetsMinimum) {
      setFormError(
        `O pedido mínimo é ${formatBRL(minimumOrder)}. Adicione mais ${formatBRL(
          summary.remainingForMinimum
        )}.`
      );
      return;
    }
    setFormError(null);
    setStep('delivery');
  };

  const handleGoToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Informe seu nome completo para continuar.');
      return;
    }
    if (!customerPhone.trim()) {
      setFormError('Informe seu WhatsApp ou telefone de contato.');
      return;
    }
    if (deliveryMethod === 'delivery') {
      if (!street.trim()) {
        setFormError('Informe a rua ou avenida para entrega.');
        return;
      }
      if (!neighborhood.trim()) {
        setFormError('Informe o bairro para entrega.');
        return;
      }
      if (!cep.trim()) {
        setFormError('Informe o CEP para entrega.');
        return;
      }
    }
    setFormError(null);
    setStep('payment');
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.meetsMinimum) {
      setFormError(
        `O pedido mínimo é ${formatBRL(minimumOrder)}. Adicione mais ${formatBRL(
          summary.remainingForMinimum
        )}.`
      );
      return;
    }
    setConfirmedTotal(summary.subtotal);
    setConfirmedItems(cart.map((item) => ({ ...item })));
    setConfirmedAddress(formattedAddress);
    setFormError(null);
    setStep('done');
    onClearCart();
  };

  const whatsappOrderUrl = buildWhatsAppOrderUrl({
    storePhone: storeWhatsappPhone || '62993059765',
    storeName,
    customerName,
    customerPhone,
    deliveryMethod,
    deliveryAddress: confirmedAddress || formattedAddress,
    storeAddress,
    paymentMethod,
    items: confirmedItems,
    total: confirmedTotal,
  });

  const stepLabels: Array<{ key: CheckoutStep; num: number; label: string }> = [
    { key: 'bag', num: 1, label: 'Sacola' },
    { key: 'delivery', num: 2, label: 'Entrega' },
    { key: 'payment', num: 3, label: 'Pagamento' },
  ];

  const activeStepNum =
    step === 'bag' ? 1 : step === 'delivery' ? 2 : step === 'payment' ? 3 : 3;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div className="fixed inset-0" onClick={handleCloseDrawer} aria-hidden="true" />

      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-[#1B1648] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-indigo-200" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="text-base font-bold">
              {step === 'bag'
                ? `Sua Sacola (${summary.itemCount})`
                : step === 'delivery'
                  ? 'Dados & Entrega'
                  : step === 'payment'
                    ? 'Pagamento & Resumo'
                    : 'Pedido Confirmado'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Fechar sacola"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-indigo-100 hover:bg-white/15"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Step Indicator */}
        {cart.length > 0 && step !== 'done' && (
          <div className="px-5 py-2.5 bg-[#F7F8FC] border-b border-slate-200 flex items-center justify-between text-xs">
            {stepLabels.map((item, idx) => {
              const isCurrent = item.key === step;
              const isPassed = item.num < activeStepNum;
              return (
                <React.Fragment key={item.key}>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                        isCurrent || isPassed
                          ? 'bg-[#231B59] text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.num}
                    </span>
                    <span
                      className={
                        isCurrent
                          ? 'font-bold text-[#231B59]'
                          : isPassed
                            ? 'font-semibold text-slate-700'
                            : 'text-slate-400'
                      }
                    >
                      {item.label}
                    </span>
                  </div>
                  {idx < stepLabels.length - 1 && (
                    <span className="h-px flex-1 mx-2 bg-slate-200" aria-hidden="true" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {step === 'done' ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" aria-hidden="true" />
              <h3 className="text-lg font-bold text-emerald-950">
                Pedido registrado!
              </h3>
              <p className="text-sm text-emerald-800 leading-relaxed">
                Obrigado, <strong>{customerName}</strong>! Seu pedido no valor de{' '}
                <strong className="font-mono">{formatBRL(confirmedTotal)}</strong> para{' '}
                <strong>{storeName}</strong> foi registrado (
                {deliveryMethod === 'delivery' ? 'Entrega' : 'Retirada na loja'} ·{' '}
                {paymentMethod === 'pix'
                  ? 'Pix'
                  : paymentMethod === 'card'
                    ? 'Cartão'
                    : 'Dinheiro'}
                ).
              </p>

              <div className="pt-2 flex flex-col gap-2.5 items-center">
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full max-w-xs h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Enviar Pedido no WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="w-full max-w-xs h-10 px-5 rounded-xl bg-[#231B59] hover:bg-[#312678] text-white text-xs font-semibold transition-colors"
                >
                  Voltar ao Catálogo
                </button>
              </div>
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
          ) : step === 'bag' ? (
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
          ) : step === 'delivery' ? (
            <form id="delivery-step-form" onSubmit={handleGoToPayment} className="space-y-3.5">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Nome completo *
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

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  WhatsApp / Telefone *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="(62) 99999-0000"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  Como deseja receber?
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDeliveryMethod('delivery');
                      if (formError) setFormError(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      deliveryMethod === 'delivery'
                        ? 'border-[#231B59] bg-[#F5F4FB] text-[#231B59]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <MapPin className="w-4 h-4 mb-1" aria-hidden="true" />
                    <div className="text-xs font-bold">Entrega</div>
                    <div className="text-[11px] opacity-80">No seu endereço</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDeliveryMethod('pickup');
                      if (formError) setFormError(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      deliveryMethod === 'pickup'
                        ? 'border-[#231B59] bg-[#F5F4FB] text-[#231B59]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Store className="w-4 h-4 mb-1" aria-hidden="true" />
                    <div className="text-xs font-bold">Retirar na loja</div>
                    <div className="text-[11px] opacity-80">Sem frete</div>
                  </button>
                </div>
              </div>

              {deliveryMethod === 'delivery' ? (
                <div className="pt-1 space-y-3">
                  <div>
                    <label
                      htmlFor="checkout-street"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Rua / Avenida *
                    </label>
                    <input
                      id="checkout-street"
                      type="text"
                      value={street}
                      onChange={(e) => {
                        setStreet(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="Ex: Rua das Flores"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="checkout-neighborhood"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Bairro *
                      </label>
                      <input
                        id="checkout-neighborhood"
                        type="text"
                        value={neighborhood}
                        onChange={(e) => {
                          setNeighborhood(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="Ex: Centro"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-cep"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        CEP *
                      </label>
                      <input
                        id="checkout-cep"
                        type="text"
                        inputMode="numeric"
                        value={cep}
                        onChange={(e) => {
                          setCep(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="00000-000"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono focus:outline-none focus:border-[#231B59]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label
                        htmlFor="checkout-quadra"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Quadra
                      </label>
                      <input
                        id="checkout-quadra"
                        type="text"
                        value={quadra}
                        onChange={(e) => setQuadra(e.target.value)}
                        placeholder="Qd."
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-lote"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Lote
                      </label>
                      <input
                        id="checkout-lote"
                        type="text"
                        value={lote}
                        onChange={(e) => setLote(e.target.value)}
                        placeholder="Lt."
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-number"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Número
                      </label>
                      <input
                        id="checkout-number"
                        type="text"
                        value={number}
                        onChange={(e) => setNumber(e.target.value)}
                        placeholder="Nº / Casa"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-complement"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Complemento / Ponto de referência
                    </label>
                    <input
                      id="checkout-complement"
                      type="text"
                      value={complement}
                      onChange={(e) => setComplement(e.target.value)}
                      placeholder="Ex: Casa B, próximo à praça"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-[#F7F8FC] p-3.5 text-xs text-slate-700">
                  <div className="font-bold text-[#231B59]">Endereço para retirada:</div>
                  <div className="mt-1">{storeAddress || 'Consulte o endereço no rodapé da loja.'}</div>
                </div>
              )}
            </form>
          ) : (
            <form id="payment-step-form" onSubmit={handleConfirmOrder} className="space-y-4">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  Forma de pagamento
                </span>
                <div className="space-y-2">
                  {[
                    { id: 'pix' as const, label: 'Pix', desc: 'Aprovação imediata' },
                    { id: 'card' as const, label: 'Cartão', desc: 'Crédito ou débito na entrega' },
                    { id: 'cash' as const, label: 'Dinheiro', desc: 'Pagamento na entrega ou retirada' },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPaymentMethod(option.id)}
                      className={`w-full p-3 rounded-xl border flex items-center justify-between text-left transition-colors ${
                        paymentMethod === option.id
                          ? 'border-[#231B59] bg-[#F5F4FB] text-[#231B59]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          <span className="block text-xs font-bold">{option.label}</span>
                          <span className="block text-[11px] opacity-80">{option.desc}</span>
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F7F8FC] p-4 space-y-1.5 text-xs text-slate-700">
                <div className="font-bold text-slate-900">Resumo do pedido</div>
                <div>Cliente: {customerName} ({customerPhone})</div>
                <div>
                  Recebimento:{' '}
                  {deliveryMethod === 'delivery'
                    ? `Entrega em ${formattedAddress}`
                    : `Retirada na loja (${storeAddress})`}
                </div>
                <div>
                  Itens: {summary.itemCount} {summary.itemCount === 1 ? 'peça' : 'peças'}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer actions */}
        {cart.length > 0 && step !== 'done' && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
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

            {formError && (
              <p className="text-xs text-rose-600 font-medium" role="alert">
                {formError}
              </p>
            )}

            {step === 'bag' ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleGoToDelivery}
                  className="w-full h-11 rounded-xl bg-[#231B59] hover:bg-[#312678] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Continuar</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="w-full h-9 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Continuar comprando no catálogo
                </button>
              </div>
            ) : step === 'delivery' ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setStep('bag');
                  }}
                  className="h-11 px-4 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Voltar</span>
                </button>
                <button
                  type="submit"
                  form="delivery-step-form"
                  className="flex-1 h-11 rounded-xl bg-[#231B59] hover:bg-[#312678] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Continuar</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setStep('delivery');
                  }}
                  className="h-11 px-4 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Voltar</span>
                </button>
                <button
                  type="submit"
                  form="payment-step-form"
                  className="flex-1 h-11 rounded-xl bg-[#231B59] hover:bg-[#312678] text-white text-sm font-semibold transition-colors"
                >
                  Confirmar Pedido
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
