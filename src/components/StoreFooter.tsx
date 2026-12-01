import React from 'react';
import { Calendar, Clock, Headphones, Info, MapPin } from 'lucide-react';
import type { StoreConfig } from '../types/catalog';

interface StoreFooterProps {
  store: StoreConfig;
  onOpenManager: () => void;
}

export const StoreFooter: React.FC<StoreFooterProps> = ({ store, onOpenManager }) => {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-800">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        {/* Store Identity & Live Open Status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-200/80">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#231B59]">
              {store.facadeSubtitle || 'Moda Infantil'}
            </span>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              {store.facadeLogoText || store.storeName}
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-semibold">
            <Clock
              className={`w-4 h-4 shrink-0 ${
                store.isOpen ? 'text-emerald-600' : 'text-rose-600'
              }`}
              aria-hidden="true"
            />
            <span className={store.isOpen ? 'text-emerald-700' : 'text-rose-700'}>
              {store.isOpen ? 'Aberto agora para pedidos' : 'Fechado no momento'}
            </span>
          </div>
        </div>

        {/* Store Details Grid: Sobre a Loja, Endereço, Suporte, Dias e Horário */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <section className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#231B59]">
              <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3>Sobre a Loja</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {store.aboutStore || store.description}
            </p>
          </section>

          <section className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#231B59]">
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3>Endereço</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {store.address || 'Endereço não informado.'}
            </p>
          </section>

          <section className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#231B59]">
              <Headphones className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3>Suporte &amp; Atendimento</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed break-words">
              {store.supportContact || 'Canal de atendimento não informado.'}
            </p>
          </section>

          <section className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#231B59]">
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3>Dias e Horário</h3>
            </div>
            <div className="text-sm text-slate-600 space-y-1">
              <div>
                <span className="font-semibold text-slate-900">Dias: </span>
                <span>{store.openingDays || 'Consulte disponibilidade'}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Horário: </span>
                <span className="font-mono tabular-nums">
                  {store.openingHours || 'Consulte horário'}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Copyright & Admin Link */}
        <div className="pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>{store.storeName} · Catálogo Digital</span>
          <button
            type="button"
            onClick={onOpenManager}
            className="font-semibold text-[#231B59] hover:underline"
          >
            Gerenciar produtos e fachada da loja
          </button>
        </div>
      </div>
    </footer>
  );
};
