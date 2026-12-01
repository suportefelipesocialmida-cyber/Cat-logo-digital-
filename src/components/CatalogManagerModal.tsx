import React, { useState } from 'react';
import { Edit3, Plus, RotateCcw, Store, Trash2, Upload, X } from 'lucide-react';
import type { ProductItem, StoreConfig } from '../types/catalog';
import { formatBRL, validateProductDraft } from '../utils/catalogEngine';

interface CatalogManagerModalProps {
  isOpen: boolean;
  store: StoreConfig;
  products: ProductItem[];
  onClose: () => void;
  onSaveStore: (nextStore: StoreConfig) => void;
  onAddProduct: (product: ProductItem) => void;
  onUpdateProduct: (product: ProductItem) => void;
  onDeleteProduct: (productId: string) => void;
  onResetDefaults: () => void;
}

async function compressImageFile(file: File, maxSide = 820): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const CatalogManagerModal: React.FC<CatalogManagerModalProps> = ({
  isOpen,
  store,
  products,
  onClose,
  onSaveStore,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<'products' | 'store'>('products');

  // Product form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Infantil Masculino');
  const [priceStr, setPriceStr] = useState('');
  const [originalPriceStr, setOriginalPriceStr] = useState('');
  const [sizesStr, setSizesStr] = useState('2, 4, 6, 8, 10');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Store config draft
  const normalizePromoImages = (cfg: StoreConfig): string[] => {
    const base =
      Array.isArray(cfg.promoImages) && cfg.promoImages.length > 0
        ? cfg.promoImages
        : cfg.promoImageUrl
          ? [cfg.promoImageUrl]
          : [];
    return [base[0] || '', base[1] || '', base[2] || ''];
  };

  const [storeDraft, setStoreDraft] = useState<StoreConfig>(() => ({
    ...store,
    promoImages: normalizePromoImages(store),
  }));

  React.useEffect(() => {
    if (isOpen) {
      setStoreDraft({
        ...store,
        promoImages: normalizePromoImages(store),
      });
    }
  }, [isOpen, store]);

  if (!isOpen) return null;

  const resetProductForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Infantil Masculino');
    setPriceStr('');
    setOriginalPriceStr('');
    setSizesStr('2, 4, 6, 8, 10');
    setDescription('');
    setImageUrl('');
    setFormError(null);
  };

  const handleStartEdit = (prod: ProductItem) => {
    setEditingId(prod.id);
    setName(prod.name);
    setCategory(prod.category);
    setPriceStr(String(prod.price));
    setOriginalPriceStr(prod.originalPrice ? String(prod.originalPrice) : '');
    setSizesStr(prod.sizes.join(', '));
    setDescription(prod.description);
    setImageUrl(prod.imageUrl);
    setFormError(null);
    setActiveTab('products');
  };

  const handleProductFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setImageUrl(dataUrl);
      setFormError(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro ao carregar imagem.');
    }
  };

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 420);
      setStoreDraft((prev) => ({ ...prev, logoImageUrl: dataUrl }));
    } catch {
      // ignore invalid file
    }
  };

  const handleFacadeFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 1280);
      setStoreDraft((prev) => ({ ...prev, facadeImageUrl: dataUrl }));
    } catch {
      // ignore invalid file
    }
  };

  const handlePromoSlideFileChange = async (
    slideIndex: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 960);
      setStoreDraft((prev) => {
        const nextSlides = normalizePromoImages(prev);
        nextSlides[slideIndex] = dataUrl;
        return {
          ...prev,
          promoImages: nextSlides,
          promoImageUrl: nextSlides.find(Boolean) || '',
        };
      });
    } catch {
      // ignore invalid file
    }
  };

  const handlePromoSlideUrlChange = (slideIndex: number, value: string) => {
    setStoreDraft((prev) => {
      const nextSlides = normalizePromoImages(prev);
      nextSlides[slideIndex] = value;
      return {
        ...prev,
        promoImages: nextSlides,
        promoImageUrl: nextSlides.find(Boolean) || '',
      };
    });
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(priceStr.replace(',', '.'));
    const parsedOriginal = originalPriceStr.trim()
      ? Number(originalPriceStr.replace(',', '.'))
      : undefined;

    const check = validateProductDraft({
      name,
      category,
      price: parsedPrice,
      originalPrice: parsedOriginal,
      imageUrl,
      description,
    });

    if (!check.valid) {
      setFormError(check.error || 'Preencha os campos obrigatórios.');
      return;
    }

    const sizes = sizesStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: ProductItem = {
      id: editingId || `prod-${Date.now()}`,
      name: name.trim(),
      category: category.trim(),
      price: parsedPrice,
      originalPrice: parsedOriginal && parsedOriginal > 0 ? parsedOriginal : undefined,
      imageUrl: imageUrl.trim(),
      description: description.trim() || 'Produto disponível para pedido.',
      sizes: sizes.length > 0 ? sizes : ['Único'],
    };

    if (editingId) {
      onUpdateProduct(payload);
    } else {
      onAddProduct(payload);
    }
    resetProductForm();
  };

  const handleSubmitStore = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSlides = normalizePromoImages(storeDraft);
    onSaveStore({
      ...storeDraft,
      promoImages: cleanedSlides,
      promoImageUrl: cleanedSlides.find((u) => u.trim()) || '',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="catalog-manager-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <aside className="relative z-10 w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="px-6 py-4 bg-[#1B1648] text-white flex items-center justify-between gap-4">
          <div>
            <h2 id="catalog-manager-title" className="text-lg font-bold">
              Painel da Loja &amp; Meus Produtos
            </h2>
            <p className="text-xs text-indigo-200 mt-0.5">
              Adicione suas fotos, nomes, preços e personalize a fachada da sua loja.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel da loja"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-indigo-100 hover:bg-white/15"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode tabs */}
        <div className="px-6 pt-3 pb-2 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`h-9 px-4 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'products'
                ? 'bg-[#231B59] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Produtos ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('store')}
            className={`h-9 px-4 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
              activeTab === 'store'
                ? 'bg-[#231B59] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Store className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Logo, Fachada &amp; Loja</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'products' ? (
            <>
              <form
                onSubmit={handleSubmitProduct}
                className="rounded-xl border border-slate-200 bg-[#F7F8FC] p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    {editingId ? 'Editar Produto' : 'Adicionar Novo Produto'}
                  </h3>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="text-xs font-semibold text-[#231B59] underline"
                    >
                      Cancelar edição
                    </button>
                  )}
                </div>

                {/* Image upload + URL */}
                <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-4 items-center">
                  <div className="aspect-[3/4] w-28 rounded-lg border border-slate-300 bg-white overflow-hidden flex items-center justify-center">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt="Pré-visualização"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[11px] text-slate-400 text-center px-2">
                        Foto do produto
                      </span>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <label className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#231B59]" aria-hidden="true" />
                      <span>Enviar Foto do Dispositivo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProductFileChange}
                        className="sr-only"
                      />
                    </label>
                    <div>
                      <label
                        htmlFor="prod-image-url"
                        className="block text-[11px] font-medium text-slate-600 mb-1"
                      >
                        Ou cole o link da imagem (opcional)
                      </label>
                      <input
                        id="prod-image-url"
                        type="text"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://... ou /src/assets/..."
                        className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#231B59]"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="prod-name"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Nome do Produto *
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Conjunto Infantil Menino Algodão"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prod-category"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Categoria *
                    </label>
                    <input
                      id="prod-category"
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Ex: Conjuntos Infantis, Calças, Shorts, Saias, Camisetas, Vestidos"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prod-sizes"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Tamanhos (separados por vírgula)
                    </label>
                    <input
                      id="prod-sizes"
                      type="text"
                      value={sizesStr}
                      onChange={(e) => setSizesStr(e.target.value)}
                      placeholder="2, 4, 6, 8, 10"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prod-original-price"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Preço Original "De:" (R$)
                    </label>
                    <input
                      id="prod-original-price"
                      type="text"
                      value={originalPriceStr}
                      onChange={(e) => setOriginalPriceStr(e.target.value)}
                      placeholder="Ex: 29,99"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono focus:outline-none focus:border-[#231B59]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prod-price"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Preço de Venda (R$) *
                    </label>
                    <input
                      id="prod-price"
                      type="text"
                      value={priceStr}
                      onChange={(e) => setPriceStr(e.target.value)}
                      placeholder="Ex: 19,99"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono focus:outline-none focus:border-[#231B59]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="prod-desc"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Descrição do Produto
                    </label>
                    <textarea
                      id="prod-desc"
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Detalhes sobre tecido, caimento e medidas..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#231B59]"
                    />
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-medium text-rose-600" role="alert">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-10 rounded-lg bg-[#231B59] hover:bg-[#312678] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{editingId ? 'Salvar Alterações' : 'Adicionar Produto'}</span>
                </button>
              </form>

              {/* Product List */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Produtos Cadastrados no Catálogo
                </h3>
                <ul className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
                  {products.map((item) => (
                    <li
                      key={item.id}
                      className="p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-14 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {item.category} ·{' '}
                            <span className="font-mono font-semibold text-[#231B59] tabular-nums">
                              {formatBRL(item.price)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          aria-label={`Editar ${item.name}`}
                          className="h-8 px-2.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Editar</span>
                        </button>

                        {confirmDeleteId === item.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteProduct(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="h-8 px-2.5 rounded-md bg-rose-600 text-white text-xs font-semibold"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Excluir ${item.name}`}
                            className="h-8 w-8 rounded-md border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 inline-flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <form onSubmit={handleSubmitStore} className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-[#F7F8FC] p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Fachada Azul-Roxo &amp; Logo Circular
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="store-facade-text"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Logo Escrita na Fachada (em cima do fundo)
                    </label>
                    <input
                      id="store-facade-text"
                      type="text"
                      value={storeDraft.facadeLogoText}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({
                          ...prev,
                          facadeLogoText: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="store-facade-sub"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Subtítulo da Fachada
                    </label>
                    <input
                      id="store-facade-sub"
                      type="text"
                      value={storeDraft.facadeSubtitle}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({
                          ...prev,
                          facadeSubtitle: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2 border-t border-slate-200/80 space-y-2.5">
                    <div>
                      <div className="text-xs font-semibold text-slate-800">
                        Imagem de Fundo da Fachada
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Envie a foto que aparece atrás do texto da fachada no topo da loja.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-lg bg-white border border-slate-200">
                      <div className="w-28 aspect-video rounded-md border border-slate-200 bg-[#1B1648] overflow-hidden flex items-center justify-center shrink-0">
                        {storeDraft.facadeImageUrl ? (
                          <img
                            src={storeDraft.facadeImageUrl}
                            alt="Imagem da fachada"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[10px] text-indigo-200 text-center px-1">
                            Fundo padrão
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer">
                            <Upload className="w-3.5 h-3.5 text-[#231B59]" aria-hidden="true" />
                            <span>Enviar Imagem da Fachada</span>
                            <input
                              type="file"
                              accept="image/*"
                              aria-label="Enviar imagem de fundo da fachada"
                              onChange={handleFacadeFileChange}
                              className="sr-only"
                            />
                          </label>
                          {storeDraft.facadeImageUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setStoreDraft((prev) => ({ ...prev, facadeImageUrl: '' }))
                              }
                              className="h-8 px-2.5 rounded-md text-xs text-slate-600 hover:text-rose-600"
                            >
                              Remover imagem
                            </button>
                          )}
                        </div>

                        <input
                          type="text"
                          aria-label="Link da imagem de fundo da fachada"
                          value={storeDraft.facadeImageUrl ?? ''}
                          onChange={(e) =>
                            setStoreDraft((prev) => ({
                              ...prev,
                              facadeImageUrl: e.target.value,
                            }))
                          }
                          placeholder="Ou cole o link da imagem de fundo da fachada"
                          className="w-full h-8 px-2.5 rounded-md border border-slate-200 bg-slate-50/60 text-xs text-slate-800 focus:outline-none focus:border-[#231B59]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-2 flex items-center gap-4 pt-1">
                    <div className="w-16 h-16 rounded-full border-2 border-slate-300 bg-white overflow-hidden flex items-center justify-center shrink-0">
                      {storeDraft.logoImageUrl ? (
                        <img
                          src={storeDraft.logoImageUrl}
                          alt="Logo circular"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400 text-center px-1">
                          Logo padrão
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-[#231B59]" aria-hidden="true" />
                        <span>Enviar Logo Circular</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoFileChange}
                          className="sr-only"
                        />
                      </label>
                      {storeDraft.logoImageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setStoreDraft((prev) => ({ ...prev, logoImageUrl: '' }))
                          }
                          className="h-9 px-3 rounded-lg text-xs text-slate-600 hover:text-rose-600"
                        >
                          Remover foto
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F7F8FC] p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Informações da Loja &amp; Banner Promocional
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="store-name"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Nome da Loja
                    </label>
                    <input
                      id="store-name"
                      type="text"
                      value={storeDraft.storeName}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({ ...prev, storeName: e.target.value }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="store-min"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Pedido Mínimo (R$)
                    </label>
                    <input
                      id="store-min"
                      type="number"
                      step="0.01"
                      value={storeDraft.minimumOrder}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({
                          ...prev,
                          minimumOrder: Number(e.target.value) || 0,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="store-bio"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Descrição da Loja
                    </label>
                    <textarea
                      id="store-bio"
                      rows={2}
                      value={storeDraft.description}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({ ...prev, description: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="promo-highlight"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Destaque do Banner (ex: 50% OFF)
                    </label>
                    <input
                      id="promo-highlight"
                      type="text"
                      value={storeDraft.promoHighlight}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({
                          ...prev,
                          promoHighlight: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="promo-subtitle"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Texto Abaixo do Destaque
                    </label>
                    <input
                      id="promo-subtitle"
                      type="text"
                      value={storeDraft.promoSubtitle}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({
                          ...prev,
                          promoSubtitle: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2 border-t border-slate-200/80 space-y-3">
                    <div>
                      <div className="text-xs font-semibold text-slate-800">
                        Imagens do Banner Deslizante (3 Imagens)
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Escolha até 3 imagens para passar automaticamente na apresentação do banner.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {[0, 1, 2].map((slideIndex) => {
                        const slideUrl = storeDraft.promoImages?.[slideIndex] || '';
                        return (
                          <div
                            key={slideIndex}
                            className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-lg bg-white border border-slate-200"
                          >
                            <div className="w-24 aspect-video rounded-md bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                              {slideUrl ? (
                                <img
                                  src={slideUrl}
                                  alt={`Prévia do banner ${slideIndex + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-[10px] text-slate-400">
                                  Imagem {slideIndex + 1}
                                </span>
                              )}
                            </div>

                            <div className="flex-1 min-w-0 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-slate-700">
                                  Imagem {slideIndex + 1} do Banner
                                </span>
                                <div className="flex items-center gap-2">
                                  <label className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md bg-slate-50 border border-slate-300 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer">
                                    <Upload className="w-3 h-3 text-[#231B59]" aria-hidden="true" />
                                    <span>Enviar Foto</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      aria-label={`Enviar imagem ${slideIndex + 1} do banner`}
                                      onChange={(e) => handlePromoSlideFileChange(slideIndex, e)}
                                      className="sr-only"
                                    />
                                  </label>
                                  {slideUrl && (
                                    <button
                                      type="button"
                                      onClick={() => handlePromoSlideUrlChange(slideIndex, '')}
                                      className="h-8 px-2 text-[11px] font-medium text-slate-500 hover:text-rose-600"
                                    >
                                      Limpar
                                    </button>
                                  )}
                                </div>
                              </div>

                              <input
                                type="text"
                                aria-label={`Link da imagem ${slideIndex + 1} do banner`}
                                value={slideUrl}
                                onChange={(e) =>
                                  handlePromoSlideUrlChange(slideIndex, e.target.value)
                                }
                                placeholder={`Cole o link ou envie a foto ${slideIndex + 1}`}
                                className="w-full h-8 px-2.5 rounded-md border border-slate-200 bg-slate-50/60 text-xs text-slate-800 focus:outline-none focus:border-[#231B59]"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F7F8FC] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Rodapé &amp; Informações da Loja (Endereço, Suporte &amp; Horários)
                  </h3>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={storeDraft.isOpen}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({ ...prev, isOpen: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#231B59] rounded"
                    />
                    <span>Loja Aberta agora</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="store-about"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Sobre a Loja
                    </label>
                    <textarea
                      id="store-about"
                      rows={3}
                      value={storeDraft.aboutStore ?? ''}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({
                          ...prev,
                          aboutStore: e.target.value,
                        }))
                      }
                      placeholder="Conte um pouco sobre a loja, peças e atendimento..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="store-address"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Endereço
                    </label>
                    <input
                      id="store-address"
                      type="text"
                      value={storeDraft.address ?? ''}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({ ...prev, address: e.target.value }))
                      }
                      placeholder="Ex: Rua das Flores, 240 — Centro"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="store-support"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Suporte / Contato
                    </label>
                    <input
                      id="store-support"
                      type="text"
                      value={storeDraft.supportContact ?? ''}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({
                          ...prev,
                          supportContact: e.target.value,
                        }))
                      }
                      placeholder="Ex: WhatsApp: (11) 99999-0000 · atendimento@..."
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="store-whatsapp"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      WhatsApp para Receber Pedidos (com DDD)
                    </label>
                    <input
                      id="store-whatsapp"
                      type="tel"
                      value={storeDraft.whatsappPhone ?? ''}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({
                          ...prev,
                          whatsappPhone: e.target.value,
                        }))
                      }
                      placeholder="Ex: 62993059765"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="store-days"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Dias de Funcionamento
                    </label>
                    <input
                      id="store-days"
                      type="text"
                      value={storeDraft.openingDays ?? ''}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({
                          ...prev,
                          openingDays: e.target.value,
                        }))
                      }
                      placeholder="Ex: Segunda a Sábado"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="store-hours"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Horário de Atendimento
                    </label>
                    <input
                      id="store-hours"
                      type="text"
                      value={storeDraft.openingHours ?? ''}
                      onChange={(e) =>
                        setStoreDraft((prev) => ({
                          ...prev,
                          openingHours: e.target.value,
                        }))
                      }
                      placeholder="Ex: 09:00 às 18:00"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                {confirmReset ? (
                  <button
                    type="button"
                    onClick={() => {
                      onResetDefaults();
                      setConfirmReset(false);
                      onClose();
                    }}
                    className="h-10 px-3.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                  >
                    Confirmar Restauração
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="h-10 px-3.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Restaurar Padrão</span>
                  </button>
                )}

                <button
                  type="submit"
                  className="h-10 px-6 rounded-lg bg-[#231B59] hover:bg-[#312678] text-white text-xs font-semibold"
                >
                  Salvar Dados da Loja
                </button>
              </div>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
};
