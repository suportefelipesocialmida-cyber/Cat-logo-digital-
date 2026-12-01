import type { ProductItem, StoreConfig } from '../types/catalog';

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  facadeLogoText: 'Moda Infantil',
  facadeSubtitle: 'Infantil Masculino & Feminino',
  facadeImageUrl: '/src/assets/images/kids_facade_duo_banner_1796157641550.jpg',
  storeName: 'Moda Infantil',
  description:
    'Moda infantil masculino e feminino. Conforto, estilo e qualidade para meninos e meninas!',
  aboutStore:
    'Loja especializada em moda infantil masculino e feminino, com peças confortáveis, tecidos leves e ótimo acabamento para o dia a dia e ocasiões especiais.',
  address: 'Rua das Flores, 240 — Centro',
  supportContact: 'WhatsApp: (11) 99999-0000 · atendimento@modainfantil.com',
  whatsappPhone: '5562993059765',
  openingDays: 'Segunda a Sábado',
  openingHours: '09:00 às 18:00',
  isOpen: true,
  minimumOrder: 30,
  logoImageUrl: '',
  promoEnabled: true,
  promoTitle: 'SALE',
  promoHighlight: '50% OFF',
  promoSubtitle: 'PROMOÇÃO INFANTIL DA SEMANA',
  promoImageUrl: '/src/assets/images/promo_kids_fashion_1796152475805.jpg',
  promoImages: [
    '/src/assets/images/promo_kids_fashion_1796152475805.jpg',
    '/src/assets/images/promo_kids_boys_lookbook_1796153077320.jpg',
    '/src/assets/images/promo_kids_girls_lookbook_1796153078182.jpg',
  ],
};

export const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-infantil-masc-polo-v3',
    name: 'Conjunto Polo Listrada & Bermuda Jeans Infantil',
    category: 'Infantil Masculino',
    price: 54.9,
    originalPrice: 79.9,
    imageUrl: '/src/assets/images/kids_boy_polo_denim_1796152476538.jpg',
    description:
      'Camisa polo infantil listrada em malha piquet respirável combinada com bermuda jeans clássica para meninos.',
    sizes: ['2', '4', '6', '8', '10'],
    featured: true,
  },
  {
    id: 'prod-infantil-fem-conjunto-v3',
    name: 'Conjunto Infantil Menina Blusa & Short-Saia Jeans',
    category: 'Infantil Feminino',
    price: 49.9,
    originalPrice: 69.9,
    imageUrl: '/src/assets/images/kids_girl_blouse_set_1796152477445.jpg',
    description:
      'Look infantil feminino com blusa em algodão suave com botões frontais e short-saia jeans super confortável.',
    sizes: ['2', '4', '6', '8', '10'],
    featured: true,
  },
  {
    id: 'prod-conjuntos-infantis-sarja',
    name: 'Conjunto Infantil Menino Camiseta & Bermuda Sarja',
    category: 'Conjuntos Infantis',
    price: 49.9,
    originalPrice: 69.9,
    imageUrl: '/src/assets/images/kids_boy_tshirt_shorts_1796152476709.jpg',
    description:
      'Conjunto infantil com camiseta 100% algodão macio e bermuda em sarja leve com ajuste confortável para brincar.',
    sizes: ['2', '4', '6', '8', '10'],
  },
  {
    id: 'prod-camiseta-infantil-listrada',
    name: 'Camiseta Infantil Listrada Algodão Macio',
    category: 'Camisetas',
    price: 29.9,
    originalPrice: 39.9,
    imageUrl: '/src/assets/images/kids_tshirt_collection_1796154531278.jpg',
    description:
      'Camiseta infantil unissex confeccionada em meia malha 100% algodão respirável com listras clássicas.',
    sizes: ['2', '4', '6', '8', '10'],
  },
  {
    id: 'prod-calca-jeans-cargo-infantil',
    name: 'Calça Jeans Cargo Infantil Conforto',
    category: 'Calças',
    price: 59.9,
    originalPrice: 79.9,
    imageUrl: '/src/assets/images/kids_pants_denim_1796154531281.jpg',
    description:
      'Calça jeans infantil com elastano leve, cintura com elástico regulável e bolsos utilitários para o dia a dia.',
    sizes: ['2', '4', '6', '8', '10'],
  },
  {
    id: 'prod-short-infantil-verao',
    name: 'Short Infantil Algodão Leve Verão',
    category: 'Shorts',
    price: 32.9,
    originalPrice: 44.9,
    imageUrl: '/src/assets/images/kids_shorts_summer_1796154531870.jpg',
    description:
      'Short infantil fresco em algodão leve com cós elástico confortável e cordão frontal.',
    sizes: ['2', '4', '6', '8', '10'],
  },
  {
    id: 'prod-saia-pregueada-infantil',
    name: 'Saia Pregueada Infantil Algodão Creme',
    category: 'Saias',
    price: 39.9,
    originalPrice: 54.9,
    imageUrl: '/src/assets/images/kids_skirt_girl_1796154532049.jpg',
    description:
      'Saia infantil feminina pregueada com toque macio, cintura confortável e caimento soltinho.',
    sizes: ['2', '4', '6', '8', '10'],
  },
  {
    id: 'prod-vestido-infantil-floral',
    name: 'Vestido Infantil Menina Floral Manga Babado',
    category: 'Vestidos',
    price: 44.9,
    originalPrice: 64.9,
    imageUrl: '/src/assets/images/kids_girl_floral_dress_1796152476756.jpg',
    description:
      'Vestido infantil feminino em algodão leve com estampa floral delicada, manguinhas com babado e ótimo caimento.',
    sizes: ['2', '4', '6', '8', '10'],
  },
];
