import React from 'react';
import { normalizeBrazilWhatsApp } from '../utils/catalogEngine';

interface FloatingWhatsAppButtonProps {
  phone: string;
  storeName: string;
  visible?: boolean;
}

export const FloatingWhatsAppButton: React.FC<FloatingWhatsAppButtonProps> = ({
  phone,
  storeName,
  visible = true,
}) => {
  if (!visible) return null;

  const normalized = normalizeBrazilWhatsApp(phone) || '5562993059765';
  const supportText = encodeURIComponent(
    `Olá! Preciso de ajuda/suporte na loja ${storeName.replace(/\.+$/, '')}.`
  );
  const href = `https://wa.me/${normalized}?text=${supportText}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com suporte no WhatsApp"
      title="Suporte no WhatsApp"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-13 h-13 sm:w-14 sm:h-14 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 drop-shadow-lg"
    >
      {/* Transparent-background WhatsApp speech-bubble icon matching user reference */}
      <svg
        viewBox="0 0 64 64"
        className="w-full h-full"
        role="img"
        aria-hidden="true"
      >
        <path
          d="M32 6C17.64 6 6 17.64 6 32c0 5.04 1.44 9.75 3.93 13.74L6.2 58l12.66-3.64A25.86 25.86 0 0 0 32 58c14.36 0 26-11.64 26-26S46.36 6 32 6Z"
          fill="#FFFFFF"
        />
        <path
          d="M32 10.2c-12.04 0-21.8 9.76-21.8 21.8 0 4.46 1.35 8.6 3.66 12.05l-2.37 7.82 8.07-2.31A21.68 21.68 0 0 0 32 53.8c12.04 0 21.8-9.76 21.8-21.8S44.04 10.2 32 10.2Z"
          fill="#25D366"
        />
        <path
          d="M42.87 37.36c-.6-.3-3.52-1.74-4.07-1.94-.54-.2-.94-.3-1.33.3-.4.6-1.53 1.94-1.88 2.34-.35.4-.7.45-1.29.15-.6-.3-2.51-.92-4.78-2.95-1.77-1.58-2.96-3.53-3.31-4.13-.35-.6-.04-.92.26-1.22.27-.27.6-.7.89-1.05.3-.35.4-.6.6-.99.2-.4.1-.75-.05-1.05-.15-.3-1.33-3.22-1.83-4.41-.48-1.16-.97-1-1.33-1.02l-1.14-.02c-.4 0-1.04.15-1.58.75-.55.6-2.08 2.04-2.08 4.96s2.13 5.75 2.43 6.15c.3.4 4.19 6.4 10.16 8.98 1.42.61 2.53.98 3.39 1.25 1.43.45 2.72.39 3.75.24 1.14-.17 3.52-1.44 4.02-2.83.5-1.39.5-2.58.35-2.83-.15-.25-.55-.4-1.14-.7Z"
          fill="#FFFFFF"
        />
      </svg>
    </a>
  );
};
