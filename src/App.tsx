import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { DEFAULT_PRODUCTS, DEFAULT_STORE_CONFIG } from './data/defaultCatalog';
import type { CartItem, ProductItem, StoreConfig } from './types/catalog';
import {
  addOrIncrementCartItem,
  computeCartSummary,
  filterProducts,
  getCategories,
  groupProductsByCategory,
  updateCartItemQuantity,
} from './utils/catalogEngine';
import { StorefrontHeader } from './components/StorefrontHeader';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CatalogManagerModal } from './components/CatalogManagerModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { PromoBannerSlider } from './components/PromoBannerSlider';
import { CategoryMenuDrawer } from './components/CategoryMenuDrawer';
import { StoreFooter } from './components/StoreFooter';
import { FloatingBagButton } from './components/FloatingBagButton';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';

const STORAGE_STORE_KEY = 'catalogo_digital_store_v5';
const LEGACY_STORE_KEYS = [
  'catalogo_digital_store_v4',
  'catalogo_digital_store_v3',
  'catalogo_digital_store_v2',
  'catalogo_digital_store_v1',
];
const STORAGE_PRODUCTS_KEY = 'catalogo_digital_products_v3';
const LEGACY_PRODUCTS_KEYS = [
  'catalogo_digital_products_v2',
  'catalogo_digital_products_v1',
];
const STORAGE_CART_KEY = 'catalogo_digital_cart_v2';

const LEGACY_DEMO_PRODUCT_IDS = new Set([
  'prod-infantil-masc-sarja',
  'prod-infantil-masc-polo',
  'prod-infantil-fem-vestido',
  'prod-infantil-fem-conjunto',
  'prod-biquini-coral',
  'prod-biquini-cortininha',
  'prod-saia-pastel',
  'prod-saia-cobalto',
]);

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readInitialStoreConfig(): StoreConfig {
  try {
    const currentRaw = window.localStorage.getItem(STORAGE_STORE_KEY);
    if (currentRaw) {
      return {
        ...DEFAULT_STORE_CONFIG,
        ...(JSON.parse(currentRaw) as Partial<StoreConfig>),
      };
    }
    for (const legacyKey of LEGACY_STORE_KEYS) {
      const legacyRaw = window.localStorage.getItem(legacyKey);
      if (!legacyRaw) continue;
      const parsed = JSON.parse(legacyRaw) as Partial<StoreConfig>;
      const isUntouchedLegacyPromo =
        !parsed.promoImageUrl ||
        parsed.promoImageUrl.includes('promo_fashion_editorial_');
      const hasCustomBranding =
        Boolean(parsed.logoImageUrl) ||
        Boolean(parsed.facadeImageUrl) ||
        (parsed.facadeLogoText !== 'Estilo Feminino' &&
          parsed.facadeLogoText !== 'Moda Infantil');
      const resolvedPromoImages =
        Array.isArray(parsed.promoImages) && parsed.promoImages.length > 0
          ? parsed.promoImages
          : isUntouchedLegacyPromo
            ? DEFAULT_STORE_CONFIG.promoImages
            : [
                parsed.promoImageUrl || DEFAULT_STORE_CONFIG.promoImages[0],
                DEFAULT_STORE_CONFIG.promoImages[1],
                DEFAULT_STORE_CONFIG.promoImages[2],
              ];
      if (legacyKey === 'catalogo_digital_store_v4' || hasCustomBranding) {
        return {
          ...DEFAULT_STORE_CONFIG,
          ...parsed,
          storeName:
            parsed.storeName === 'Moda Infantil.'
              ? DEFAULT_STORE_CONFIG.storeName
              : parsed.storeName || DEFAULT_STORE_CONFIG.storeName,
          facadeImageUrl:
            parsed.facadeImageUrl ?? DEFAULT_STORE_CONFIG.facadeImageUrl,
          promoImageUrl: resolvedPromoImages[0] || DEFAULT_STORE_CONFIG.promoImageUrl,
          promoImages: resolvedPromoImages,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_STORE_CONFIG;
}

function readInitialProducts(): ProductItem[] {
  try {
    const currentRaw = window.localStorage.getItem(STORAGE_PRODUCTS_KEY);
    if (currentRaw) {
      return JSON.parse(currentRaw) as ProductItem[];
    }
    for (const legacyKey of LEGACY_PRODUCTS_KEYS) {
      const legacyRaw = window.localStorage.getItem(legacyKey);
      if (!legacyRaw) continue;
      const parsed = JSON.parse(legacyRaw) as ProductItem[];
      const customOnly = parsed.filter(
        (item) => !LEGACY_DEMO_PRODUCT_IDS.has(item.id)
      );
      if (customOnly.length > 0) {
        return [...customOnly, ...DEFAULT_PRODUCTS];
      }
      return DEFAULT_PRODUCTS;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PRODUCTS;
}

export default function App() {
  const [store, setStore] = useState<StoreConfig>(() => readInitialStoreConfig());
  const [products, setProducts] = useState<ProductItem[]>(() =>
    readInitialProducts()
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStoredJson<CartItem[]>(STORAGE_CART_KEY, [])
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  const [detailProduct, setDetailProduct] = useState<ProductItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [justAddedToBag, setJustAddedToBag] = useState(false);
  const imagesReady = true;

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const catalogSectionRef = useRef<HTMLElement | null>(null);
  const productsSectionRef = useRef<HTMLDivElement | null>(null);
  const justAddedTimerRef = useRef<number | null>(null);
  const initialPreloadedRef = useRef(false);

  useEffect(() => {
    if (initialPreloadedRef.current) return;
    initialPreloadedRef.current = true;

    const urls = Array.from(
      new Set(
        [
          store.facadeImageUrl,
          store.logoImageUrl,
          ...(store.promoImages || []),
          store.promoImageUrl,
          ...products.map((p) => p.imageUrl),
        ]
          .map((u) => (u || '').trim())
          .filter(Boolean)
      )
    );

    urls.forEach((url) => {
      const img = new window.Image();
      img.src = url;
    });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STORE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage quota errors
    }
  }, [store]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products));
    } catch {
      // ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const categories = useMemo(() => getCategories(products), [products]);

  const filteredProducts = useMemo(
    () => filterProducts(products, searchQuery, selectedCategory),
    [products, searchQuery, selectedCategory]
  );

  const groupedSections = useMemo(
    () => groupProductsByCategory(filteredProducts),
    [filteredProducts]
  );

  const cartSummary = useMemo(
    () => computeCartSummary(cart, store.minimumOrder),
    [cart, store.minimumOrder]
  );

  const triggerAddedFeedback = () => {
    setJustAddedToBag(true);
    if (justAddedTimerRef.current) {
      window.clearTimeout(justAddedTimerRef.current);
    }
    justAddedTimerRef.current = window.setTimeout(() => {
      setJustAddedToBag(false);
    }, 2600);
  };

  useEffect(() => {
    return () => {
      if (justAddedTimerRef.current) {
        window.clearTimeout(justAddedTimerRef.current);
      }
    };
  }, []);

  const handleAddToCart = (product: ProductItem, size: string, quantity: number) => {
    setCart((prev) => addOrIncrementCartItem(prev, product, size, quantity));
    triggerAddedFeedback();
  };

  const handleContinueFromProduct = (
    product: ProductItem,
    size: string,
    quantity: number
  ) => {
    setCart((prev) => addOrIncrementCartItem(prev, product, size, quantity));
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (
    productId: string,
    size: string,
    delta: number
  ) => {
    setCart((prev) => updateCartItemQuantity(prev, productId, size, delta));
  };

  const handleAddProduct = (nextProduct: ProductItem) => {
    setProducts((prev) => [nextProduct, ...prev]);
  };

  const handleUpdateProduct = (updated: ProductItem) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleResetDefaults = () => {
    setStore(DEFAULT_STORE_CONFIG);
    setProducts(DEFAULT_PRODUCTS);
    setSelectedCategory('Todos');
    setSearchQuery('');
  };

  const handleRequestOpenManager = () => {
    if (adminToken) {
      setIsManagerOpen(true);
      return;
    }
    setIsLoginOpen(true);
  };

  const handleLoginSuccess = (token: string) => {
    setAdminToken(token);
    setIsLoginOpen(false);
    setIsManagerOpen(true);
  };

  const scrollToCatalogStart = () => {
    window.requestAnimationFrame(() => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      catalogSectionRef.current?.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  const scrollToProductsSection = () => {
    window.requestAnimationFrame(() => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      productsSectionRef.current?.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSelectedCategory('Todos');
    }
    searchInputRef.current?.blur();
    scrollToProductsSection();
  };

  const handleSelectCategoryFromMenu = (category: string) => {
    setSelectedCategory(category);
    setSearchQuery('');
    scrollToProductsSection();
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F7FB] text-slate-900">
      <StorefrontHeader
        store={store}
        cartCount={cartSummary.itemCount}
        imagesReady={imagesReady}
        onOpenMenu={() => setIsMenuOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onScrollToCatalog={scrollToCatalogStart}
      />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Search bar matching attached image ("Digite sua busca...") */}
          <section aria-label="Buscar produtos no catálogo">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <label htmlFor="store-search-input" className="sr-only">
                Digite sua busca
              </label>
              <Search
                className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="store-search-input"
                type="search"
                enterKeyHint="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Digite sua busca..."
                className="w-full h-12 pl-11 pr-10 rounded-xl bg-white border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-[#231B59] focus:ring-2 focus:ring-[#231B59]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpar busca"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </form>
          </section>

          {/* Integrated 3-image auto-sliding promo banner + divider line */}
          {store.promoEnabled && (
            <PromoBannerSlider store={store} imagesReady={imagesReady} />
          )}

          {/* Category Tabs */}
          <section
            id="catalog-start"
            ref={catalogSectionRef}
            aria-label="Filtrar por categoria"
            className="scroll-mt-18"
          >
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('Todos')}
                className={`h-9 px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === 'Todos'
                    ? 'bg-[#231B59] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Todos
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`h-9 px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-[#231B59] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </section>

          {/* Category Sections & Product Grid */}
          <div
            ref={productsSectionRef}
            id="catalog-products-section"
            className="scroll-mt-18 space-y-6"
          >
            {searchQuery.trim() && (
              <div className="flex items-center justify-between gap-3 text-xs text-slate-600 border-b border-slate-200/80 pb-2">
                <span>
                  Resultados para{' '}
                  <strong className="text-slate-900">"{searchQuery.trim()}"</strong>{' '}
                  ({filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'produto' : 'produtos'})
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="font-semibold text-[#231B59] hover:underline whitespace-nowrap"
                >
                  Limpar busca
                </button>
              </div>
            )}

            {groupedSections.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <h2 className="text-base font-bold text-slate-900">
                Nenhum produto encontrado
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Limpe a busca ou cadastre novos produtos em Meus Produtos.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('Todos');
                  }}
                  className="h-10 px-4 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Limpar Filtros
                </button>
                <button
                  type="button"
                  onClick={handleRequestOpenManager}
                  className="h-10 px-4 rounded-lg bg-[#231B59] text-white text-xs font-semibold"
                >
                  Adicionar Produto
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8 pb-10">
              {groupedSections.map((section) => (
                <section key={section.category} className="space-y-4">
                  <div className="flex items-baseline justify-between border-b border-slate-200/80 pb-2">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                      {section.category}
                    </h2>
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {section.items.length}{' '}
                      {section.items.length === 1 ? 'item' : 'itens'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                    {section.items.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        imagesReady={imagesReady}
                        onOpenDetails={(item) => setDetailProduct(item)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
            )}
          </div>
        </div>
      </main>

      <StoreFooter store={store} onOpenManager={handleRequestOpenManager} />

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToCart={handleAddToCart}
        onContinue={handleContinueFromProduct}
      />

      <CartDrawer
        isOpen={isCartOpen}
        cart={cart}
        minimumOrder={store.minimumOrder}
        storeName={store.storeName}
        storeAddress={store.address}
        storeWhatsappPhone={store.whatsappPhone}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onClearCart={() => setCart([])}
      />

      <FloatingBagButton
        itemCount={cartSummary.itemCount}
        subtotal={cartSummary.subtotal}
        visible={!detailProduct && !isCartOpen && !isManagerOpen && !isLoginOpen && !isMenuOpen}
        justAdded={justAddedToBag}
        onClick={() => setIsCartOpen(true)}
      />

      <FloatingWhatsAppButton
        phone={store.whatsappPhone}
        storeName={store.storeName}
        visible={!detailProduct && !isCartOpen && !isManagerOpen && !isLoginOpen && !isMenuOpen}
      />

      <CategoryMenuDrawer
        isOpen={isMenuOpen}
        store={store}
        products={products}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategoryFromMenu}
        onOpenManager={handleRequestOpenManager}
        onClose={() => setIsMenuOpen(false)}
      />

      <AdminLoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSuccess={handleLoginSuccess}
      />

      <CatalogManagerModal
        isOpen={isManagerOpen}
        store={store}
        products={products}
        onClose={() => setIsManagerOpen(false)}
        onSaveStore={setStore}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetDefaults={handleResetDefaults}
      />
    </div>
  );
}
