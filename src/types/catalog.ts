export interface StoreConfig {
  facadeLogoText: string;
  facadeSubtitle: string;
  facadeImageUrl: string;
  storeName: string;
  description: string;
  aboutStore: string;
  address: string;
  supportContact: string;
  whatsappPhone: string;
  openingDays: string;
  openingHours: string;
  isOpen: boolean;
  minimumOrder: number;
  logoImageUrl: string;
  promoEnabled: boolean;
  promoTitle: string;
  promoHighlight: string;
  promoSubtitle: string;
  promoImageUrl: string;
  promoImages: string[];
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  description: string;
  sizes: string[];
  featured?: boolean;
}

export interface CartItem {
  product: ProductItem;
  size: string;
  quantity: number;
}
