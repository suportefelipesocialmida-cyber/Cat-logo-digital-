import type { CartItem, ProductItem } from '../types/catalog';

export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function getCategories(products: ProductItem[]): string[] {
  const seen = new Set<string>();
  const categories: string[] = [];
  for (const item of products) {
    const clean = item.category.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      categories.push(clean);
    }
  }
  return categories;
}

export function getCategoryCounts(
  products: ProductItem[]
): Array<{ category: string; count: number }> {
  const counts = new Map<string, number>();
  for (const item of products) {
    const clean = item.category.trim();
    if (!clean) continue;
    counts.set(clean, (counts.get(clean) || 0) + 1);
  }
  return Array.from(counts.entries()).map(([category, count]) => ({
    category,
    count,
  }));
}

export function filterProducts(
  products: ProductItem[],
  query: string,
  category: string = 'Todos'
): ProductItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return products.filter((item) => {
    if (category !== 'Todos' && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = `${item.name} ${item.category} ${item.description}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function groupProductsByCategory(
  products: ProductItem[]
): Array<{ category: string; items: ProductItem[] }> {
  const map = new Map<string, ProductItem[]>();
  for (const item of products) {
    const cat = item.category.trim() || 'Produtos';
    const existing = map.get(cat);
    if (existing) {
      existing.push(item);
    } else {
      map.set(cat, [item]);
    }
  }
  return Array.from(map.entries()).map(([category, items]) => ({
    category,
    items,
  }));
}

export interface ProductDraftInput {
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  description: string;
  sizes?: string[];
}

export function validateProductDraft(
  draft: ProductDraftInput
): { valid: boolean; error?: string } {
  if (!draft.name.trim()) {
    return { valid: false, error: 'Informe o nome do produto.' };
  }
  if (!draft.category.trim()) {
    return { valid: false, error: 'Informe a categoria do produto.' };
  }
  if (!Number.isFinite(draft.price) || draft.price <= 0) {
    return { valid: false, error: 'Informe um preço válido maior que zero.' };
  }
  if (
    draft.originalPrice !== undefined &&
    draft.originalPrice > 0 &&
    draft.originalPrice < draft.price
  ) {
    return {
      valid: false,
      error: 'O preço original ("De:") deve ser maior ou igual ao preço promocional.',
    };
  }
  return { valid: true };
}

export function addOrIncrementCartItem(
  cart: CartItem[],
  product: ProductItem,
  size: string,
  quantity: number = 1
): CartItem[] {
  const safeQty = Math.max(1, Math.floor(quantity));
  const index = cart.findIndex(
    (item) => item.product.id === product.id && item.size === size
  );
  if (index >= 0) {
    return cart.map((item, idx) =>
      idx === index ? { ...item, quantity: item.quantity + safeQty } : item
    );
  }
  return [...cart, { product, size, quantity: safeQty }];
}

export function updateCartItemQuantity(
  cart: CartItem[],
  productId: string,
  size: string,
  delta: number
): CartItem[] {
  return cart
    .map((item) => {
      if (item.product.id === productId && item.size === size) {
        return { ...item, quantity: item.quantity + delta };
      }
      return item;
    })
    .filter((item) => item.quantity > 0);
}

export function computeCartSummary(
  cart: CartItem[],
  minimumOrder: number
): {
  itemCount: number;
  subtotal: number;
  meetsMinimum: boolean;
  remainingForMinimum: number;
} {
  let itemCount = 0;
  let subtotal = 0;
  for (const item of cart) {
    itemCount += item.quantity;
    subtotal += item.product.price * item.quantity;
  }
  const meetsMinimum = subtotal >= minimumOrder;
  const remainingForMinimum = Math.max(0, minimumOrder - subtotal);
  return {
    itemCount,
    subtotal,
    meetsMinimum,
    remainingForMinimum,
  };
}

export interface DeliveryAddressParts {
  street: string;
  number?: string;
  quadra?: string;
  lote?: string;
  neighborhood: string;
  cep: string;
  complement?: string;
}

export function formatDeliveryAddress(parts: DeliveryAddressParts): string {
  const segments: string[] = [];
  const street = parts.street.trim();
  const number = parts.number?.trim();
  const quadra = parts.quadra?.trim();
  const lote = parts.lote?.trim();
  const neighborhood = parts.neighborhood.trim();
  const cep = parts.cep.trim();
  const complement = parts.complement?.trim();

  if (street) {
    segments.push(number ? `${street}, nº ${number}` : street);
  }
  if (quadra || lote) {
    const ql = [quadra ? `Qd. ${quadra}` : '', lote ? `Lt. ${lote}` : '']
      .filter(Boolean)
      .join(', ');
    if (ql) segments.push(ql);
  }
  if (neighborhood) {
    segments.push(`Bairro: ${neighborhood}`);
  }
  if (cep) {
    segments.push(`CEP: ${cep}`);
  }
  if (complement) {
    segments.push(`Compl.: ${complement}`);
  }
  return segments.join(' · ');
}

export function normalizeBrazilWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && digits.length >= 12) {
    return digits;
  }
  if (digits.length >= 10 && digits.length <= 11) {
    return `55${digits}`;
  }
  return digits;
}

export interface WhatsAppOrderPayload {
  storePhone: string;
  storeName: string;
  customerName: string;
  customerPhone: string;
  deliveryMethod: 'delivery' | 'pickup';
  deliveryAddress: string;
  storeAddress: string;
  paymentMethod: 'pix' | 'card' | 'cash';
  items: CartItem[];
  total: number;
}

export function buildWhatsAppOrderUrl(payload: WhatsAppOrderPayload): string {
  const phone = normalizeBrazilWhatsApp(payload.storePhone) || '5562993059765';
  const paymentLabel =
    payload.paymentMethod === 'pix'
      ? 'Pix'
      : payload.paymentMethod === 'card'
        ? 'Cartão'
        : 'Dinheiro';

  const itemLines = payload.items.map(
    (item) =>
      `• ${item.quantity}x ${item.product.name} (Tam: ${item.size}) — ${formatBRL(
        item.product.price * item.quantity
      )}`
  );

  const deliveryLine =
    payload.deliveryMethod === 'delivery'
      ? `Entrega: ${payload.deliveryAddress}`
      : `Retirada na loja: ${payload.storeAddress}`;

  const message = [
    `*Novo Pedido — ${payload.storeName.replace(/\.+$/, '')}*`,
    '',
    '*Itens do Pedido:*',
    ...itemLines,
    '',
    `*Total:* ${formatBRL(payload.total)}`,
    `*Pagamento:* ${paymentLabel}`,
    `*Cliente:* ${payload.customerName.trim()}`,
    `*WhatsApp:* ${payload.customerPhone.trim()}`,
    `*${deliveryLine}*`,
  ].join('\n');

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
