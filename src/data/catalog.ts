export type VisualType =
  | 'image'
  | 'lamp'
  | 'speaker'
  | 'camera'
  | 'laptop'
  | 'sneakers'
  | 'perfume'
  | 'fashion-tee'
  | 'beauty-skincare'
  | 'football'
  | 'gamepad'
  | 'air-fryer'
  | 'more-grid';

export interface ProductVariant {
  id: string;
  name: string;
  colorHex: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  categorySlug: string;
  categoryName: string;
  subcategory: string;
  brand: string;
  pricePaise: number;
  mrpPaise: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isTrending?: boolean;
  imageSrc?: string;
  images?: string[];
  visualType: VisualType;
  features: string[];
  description: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  reviews: ProductReview[];
}

export interface SubcategorySummary {
  id: string;
  slug: string;
  name: string;
  descriptor?: string;
  description?: string | null;
  productCount: number;
  imageSrc?: string;
  visualType: VisualType;
  parentId?: string | null;
  sortOrder?: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  descriptor: string;
  description?: string | null;
  productCount: number;
  imageSrc?: string;
  images?: string[];
  visualType: VisualType;
  showInHomeRow?: boolean;
  parentId?: string | null;
  subcategories?: SubcategorySummary[];
  parent?: {
    id: string;
    slug: string;
    name: string;
    imageSrc?: string;
  } | null;
}

export const CATEGORIES: Category[] = [
  {
    id: 'cat-electronics',
    slug: 'electronics-gadgets',
    name: 'Electronics & Gadgets',
    descriptor: 'Mobile, Audio, Cameras & Smart Tech',
    productCount: 0,
    imageSrc: '/images/categories/electronics-gadgets.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-computers-office',
    slug: 'computers-office-equipment',
    name: 'Computers & Office Equipment',
    descriptor: 'Laptops, Printers, Inks & Office Supplies',
    productCount: 0,
    imageSrc: '/images/categories/computers-office-equipment.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-home-kitchen',
    slug: 'home-kitchen',
    name: 'Home & Kitchen',
    descriptor: 'Appliances, Cookware, Coffee & Home Comfort',
    productCount: 0,
    imageSrc: '/images/categories/home-kitchen.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-home',
    slug: 'home-decor-lighting',
    name: 'Home Decor & Lighting',
    descriptor: 'Room Decor, LED Lamps, Clocks & Lighting',
    productCount: 0,
    imageSrc: '/images/categories/home-decor-lighting.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-cleaning-household',
    slug: 'cleaning-household-supplies',
    name: 'Cleaning & Household Supplies',
    descriptor: 'Mops, Steam Cleaners, Bath & Care Tools',
    productCount: 0,
    imageSrc: '/images/categories/cleaning-household-supplies.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-beauty',
    slug: 'beauty-personal-care',
    name: 'Beauty & Personal Care',
    descriptor: 'Hair Care, Grooming, Massagers & Health',
    productCount: 0,
    imageSrc: '/images/categories/beauty-personal-care.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-sports',
    slug: 'sports-fitness',
    name: 'Sports & Fitness',
    descriptor: 'Gym, Strength Training, Mats & Scales',
    productCount: 0,
    imageSrc: '/images/categories/sports-fitness.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-automobile-motorbike',
    slug: 'automobile-motorbike',
    name: 'Automobile & Motorbike',
    descriptor: 'Car Care, Vacuums & Motorbike Accessories',
    productCount: 0,
    imageSrc: '/images/categories/automobile-motorbike.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-fashion',
    slug: 'fashion-bags-travel',
    name: 'Fashion, Bags & Travel',
    descriptor: 'Bags, Luggage, Rainwear & Shoe Care',
    productCount: 0,
    imageSrc: '/images/categories/fashion-bags-travel.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-jewellery-accessories',
    slug: 'jewellery-accessories',
    name: 'Jewellery & Accessories',
    descriptor: 'Jewellery, Beading & Jewellery Boxes',
    productCount: 0,
    imageSrc: '/images/categories/jewellery-accessories.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-baby-kids-toys',
    slug: 'baby-kids-toys',
    name: 'Baby, Kids & Toys',
    descriptor: 'Baby Care, Early Learning, Toys & Gifts',
    productCount: 0,
    imageSrc: '/images/categories/baby-kids-toys.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-books-stationery',
    slug: 'books-stationery-education',
    name: 'Books, Stationery & Education',
    descriptor: 'Books, School Supplies, Pens & Craft',
    productCount: 0,
    imageSrc: '/images/categories/books-stationery-education.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
  {
    id: 'cat-sewing-craft',
    slug: 'sewing-craft-equipment',
    name: 'Sewing & Craft Equipment',
    descriptor: 'Sewing Machines, Embroidery & Craft Tools',
    productCount: 0,
    imageSrc: '/images/categories/sewing-craft-equipment.jpg',
    visualType: 'image',
    showInHomeRow: true,
    parentId: null,
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    slug: 'wireless-headphones',
    title: 'Wireless Headphones',
    subtitle: 'Over-Ear, Noise Cancellation',
    categorySlug: 'electronics',
    categoryName: 'Electronics',
    subcategory: 'Headphones',
    brand: 'Sony',
    pricePaise: 249900,
    mrpPaise: 399900,
    rating: 4.8,
    reviewCount: 248,
    inStock: true,
    isFeatured: true,
    isBestSeller: true,
    isTrending: true,
    imageSrc: '/src/assets/images/product_wireless_headphones_1796635676401.jpg',
    visualType: 'image',
    features: [
      'Active Noise Cancellation',
      'Up to 30 Hours Battery Life',
      'Bluetooth 5.3',
      'Premium Comfortable Fit',
    ],
    description:
      'Experience immersive sound with our premium wireless headphones. Featuring active noise cancellation, long battery life, and a comfortable over-ear design, it is crafted for focused work, music, and travel.',
    variants: [
      { id: 'v-off-white', name: 'Off White', colorHex: '#EAEDE5' },
      { id: 'v-matte-black', name: 'Matte Black', colorHex: '#1F2421' },
      { id: 'v-sage', name: 'Sage Olive', colorHex: '#6E7F6B' },
    ],
    specs: [
      { label: 'Driver Size', value: '40mm Dynamic Acoustic Drivers' },
      { label: 'Connectivity', value: 'Bluetooth 5.3 + USB-C Audio' },
      { label: 'Battery Life', value: 'Up to 30 Hours (ANC On)' },
      { label: 'Weight', value: '245g Lightweight Frame' },
    ],
    reviews: [
      {
        id: 'rev-1',
        author: 'Aarav M.',
        rating: 5,
        date: '14 Oct 2026',
        comment: 'Remarkably clear sound profile and super comfortable ear cushions for long work sessions.',
      },
      {
        id: 'rev-2',
        author: 'Neha K.',
        rating: 5,
        date: '02 Nov 2026',
        comment: 'The off-white finish looks clean and premium. ANC blocks out commute noise effortlessly.',
      },
    ],
  },
  {
    id: 'prod-2',
    slug: 'smart-watch-pro',
    title: 'Smart Watch Pro',
    subtitle: 'AMOLED Display, Health & GPS',
    categorySlug: 'electronics',
    categoryName: 'Electronics',
    subcategory: 'Smart Watches',
    brand: 'Noise',
    pricePaise: 199900,
    mrpPaise: 299900,
    rating: 4.7,
    reviewCount: 180,
    inStock: true,
    isFeatured: true,
    isBestSeller: true,
    isTrending: true,
    imageSrc: '/src/assets/images/product_smart_watch_1796635677369.jpg',
    visualType: 'image',
    features: [
      '1.78" Always-On AMOLED Display',
      '7-Day Battery Endurance',
      'SpO2 & Heart Rate Tracking',
      'IP68 Water Resistant',
    ],
    description:
      'Stay connected and track daily movement with Smart Watch Pro. Built with a crisp AMOLED display, anodized aluminum bezel, and responsive wellness sensors.',
    variants: [
      { id: 'v-black', name: 'Black', colorHex: '#1F2421' },
      { id: 'v-olive', name: 'Olive Strap', colorHex: '#596351' },
    ],
    specs: [
      { label: 'Display', value: '1.78" AMOLED (368Ã—448)' },
      { label: 'Battery', value: 'Up to 7 Days Typical Use' },
      { label: 'Water Rating', value: 'IP68' },
      { label: 'Compatibility', value: 'iOS & Android' },
    ],
    reviews: [
      {
        id: 'rev-3',
        author: 'Rohan S.',
        rating: 5,
        date: '19 Oct 2026',
        comment: 'Minimal watch faces and accurate step tracking. Easily lasts a full week on a single charge.',
      },
    ],
  },
  {
    id: 'prod-3',
    slug: 'travel-backpack',
    title: 'Travel Backpack',
    subtitle: 'Water-Resistant 24L Tech Pack',
    categorySlug: 'fashion',
    categoryName: 'Fashion',
    subcategory: 'Bags',
    brand: 'UrbanCraft',
    pricePaise: 129900,
    mrpPaise: 199900,
    rating: 4.6,
    reviewCount: 96,
    inStock: true,
    isFeatured: true,
    isNewArrival: true,
    isTrending: true,
    imageSrc: '/src/assets/images/product_travel_backpack_1796635676798.jpg',
    visualType: 'image',
    features: [
      'Padded 16" Laptop Compartment',
      'Water-Repellent Ballistic Nylon',
      'Luggage Pass-Through Strap',
      'Hidden Quick-Access Passport Pocket',
    ],
    description:
      'Engineered for daily commutes and weekend flights, this structured 24L backpack keeps electronics protected and essentials organized without bulk.',
    variants: [
      { id: 'v-grey', name: 'Grey', colorHex: '#4E5752' },
      { id: 'v-charcoal', name: 'Charcoal', colorHex: '#252A27' },
    ],
    specs: [
      { label: 'Capacity', value: '24 Liters' },
      { label: 'Laptop Fit', value: 'Up to 16 inches' },
      { label: 'Material', value: '900D Water-Repellent Nylon' },
    ],
    reviews: [
      {
        id: 'rev-4',
        author: 'Vikram D.',
        rating: 5,
        date: '25 Oct 2026',
        comment: 'Stands upright on its own and holds my 14-inch laptop plus camera gear comfortably.',
      },
    ],
  },
  {
    id: 'prod-4',
    slug: 'led-desk-lamp',
    title: 'LED Desk Lamp',
    subtitle: 'Dimmable Architectural Task Light',
    categorySlug: 'home-living',
    categoryName: 'Home & Living',
    subcategory: 'Lighting',
    brand: 'Lumina',
    pricePaise: 79900,
    mrpPaise: 129900,
    rating: 4.5,
    reviewCount: 62,
    inStock: true,
    isFeatured: true,
    isNewArrival: true,
    isTrending: true,
    imageSrc: '/src/assets/images/product_led_desk_lamp_1796638059041.jpg',
    visualType: 'image',
    features: [
      '3 Color Temperature Modes',
      'Touch-Sensitive Stepless Dimming',
      'Glare-Free Eye Comfort LED',
      'Anodized Aluminum Arm',
    ],
    description:
      'A sleek architectural desk lamp with warm-to-cool color tuning and focused downward illumination designed for late-night reading and minimal workspaces.',
    variants: [
      { id: 'v-warm-brass', name: 'Warm Sand', colorHex: '#C5BBA8' },
      { id: 'v-matte-black', name: 'Matte Black', colorHex: '#1F2421' },
    ],
    specs: [
      { label: 'Brightness', value: '600 Lumens' },
      { label: 'Color Temp', value: '2700K â€“ 5000K' },
      { label: 'Power', value: 'USB-C 10W' },
    ],
    reviews: [],
  },
  {
    id: 'prod-5',
    slug: 'bluetooth-speaker',
    title: 'Bluetooth Speaker',
    subtitle: '360Â° Spatial Portable Audio',
    categorySlug: 'electronics',
    categoryName: 'Electronics',
    subcategory: 'Speakers',
    brand: 'Boat',
    pricePaise: 149900,
    mrpPaise: 199900,
    rating: 4.6,
    reviewCount: 96,
    inStock: true,
    isBestSeller: true,
    imageSrc: '/src/assets/images/product_bluetooth_speaker_1796638058591.jpg',
    visualType: 'image',
    features: [
      '360Â° Omnidirectional Sound',
      '15-Hour Playtime',
      'IPX7 Splashproof Enclosure',
      'USB-C Fast Charging',
    ],
    description:
      'Compact cylindrical speaker engineered to deliver rich bass and crisp highs across any room or outdoor patio.',
    variants: [
      { id: 'v-slate', name: 'Slate Teal', colorHex: '#355054' },
      { id: 'v-black', name: 'Obsidian', colorHex: '#1F2421' },
    ],
    specs: [
      { label: 'Output', value: '20W RMS' },
      { label: 'Battery', value: '15 Hours' },
      { label: 'Bluetooth', value: 'v5.3' },
    ],
    reviews: [],
  },
  {
    id: 'prod-6',
    slug: 'digital-camera',
    title: 'Digital Camera',
    subtitle: '24MP APS-C Mirrorless Kit',
    categorySlug: 'electronics',
    categoryName: 'Electronics',
    subcategory: 'Cameras',
    brand: 'Sony',
    pricePaise: 2499900,
    mrpPaise: 2999900,
    rating: 4.5,
    reviewCount: 62,
    inStock: true,
    isNewArrival: true,
    isTrending: true,
    imageSrc: '/src/assets/images/product_digital_camera_1796638060331.jpg',
    visualType: 'image',
    features: [
      '24.2MP APS-C Sensor',
      '4K 30fps Video Capture',
      'Fast Hybrid Eye Autofocus',
      'Flip-Out Vari-Angle Screen',
    ],
    description:
      'Capture crisp stills and cinematic 4K footage with a compact mirrorless camera built for travel creators and everyday photography.',
    variants: [{ id: 'v-body-black', name: 'Matte Black', colorHex: '#1F2421' }],
    specs: [
      { label: 'Sensor', value: '24.2MP APS-C CMOS' },
      { label: 'Video', value: '4K UHD @ 30fps' },
      { label: 'Mount', value: 'Interchangeable Lens Mount' },
    ],
    reviews: [],
  },
  {
    id: 'prod-7',
    slug: 'tws-earbuds',
    title: 'TWS Earbuds',
    subtitle: 'Compact ANC True Wireless',
    categorySlug: 'electronics',
    categoryName: 'Electronics',
    subcategory: 'Headphones',
    brand: 'Boat',
    pricePaise: 179900,
    mrpPaise: 249900,
    rating: 4.7,
    reviewCount: 320,
    inStock: true,
    isBestSeller: true,
    isTrending: true,
    imageSrc: '/src/assets/images/product_tws_earbuds_1796635680215.jpg',
    visualType: 'image',
    features: [
      'Hybrid Active Noise Cancellation',
      '32 Hours Total Case Playtime',
      'Quad-Mic Clear Voice Calls',
      'Wireless Charging Case',
    ],
    description:
      'Pocket-sized acoustic precision with balanced bass, snug ergonomic tips, and fast USB-C or wireless charging.',
    variants: [
      { id: 'v-offwhite', name: 'Off White', colorHex: '#EAEDE5' },
      { id: 'v-graphite', name: 'Graphite', colorHex: '#2C332E' },
    ],
    specs: [
      { label: 'Playtime', value: '8h Buds + 24h Case' },
      { label: 'Water Resistance', value: 'IPX5' },
      { label: 'Bluetooth', value: '5.3 Low Latency' },
    ],
    reviews: [],
  },
  {
    id: 'prod-8',
    slug: 'laptop-14',
    title: 'Laptop 14"',
    subtitle: 'Ultra-Thin M-Series Workstation',
    categorySlug: 'electronics',
    categoryName: 'Electronics',
    subcategory: 'Accessories',
    brand: 'Apple',
    pricePaise: 4999900,
    mrpPaise: 5999900,
    rating: 4.6,
    reviewCount: 89,
    inStock: true,
    isNewArrival: true,
    imageSrc: '/src/assets/images/product_laptop_slim_1796638059707.jpg',
    visualType: 'image',
    features: [
      '14.2" Liquid Retina Display',
      '16GB Unified Memory Â· 512GB SSD',
      'Up to 18 Hours Battery Life',
      'Precision Aluminum Unibody',
    ],
    description:
      'Silent fanless performance paired with an ultra-bright 14-inch display and all-day battery life for studio and mobile productivity.',
    variants: [
      { id: 'v-silver', name: 'Silver', colorHex: '#C9CEC8' },
      { id: 'v-space-grey', name: 'Space Grey', colorHex: '#434945' },
    ],
    specs: [
      { label: 'Display', value: '14.2" IPS 2560Ã—1600' },
      { label: 'Memory / Storage', value: '16GB RAM / 512GB NVMe SSD' },
      { label: 'Weight', value: '1.24 kg' },
    ],
    reviews: [],
  },
  {
    id: 'prod-9',
    slug: 'casual-sneakers',
    title: 'Casual Sneakers',
    subtitle: 'Minimalist Leather Everyday Trainers',
    categorySlug: 'fashion',
    categoryName: 'Fashion',
    subcategory: 'Footwear',
    brand: 'Stride',
    pricePaise: 209900,
    mrpPaise: 299900,
    rating: 4.6,
    reviewCount: 210,
    inStock: true,
    isTrending: true,
    isBestSeller: true,
    imageSrc: '/src/assets/images/product_casual_sneakers_1796638060192.jpg',
    visualType: 'image',
    features: [
      'Breathable Full-Grain Upper',
      'Cushioned Ortholite Insole',
      'Non-Slip Gum Rubber Outsole',
    ],
    description:
      'Clean low-top silhouette crafted for all-day walking comfort and effortless pairing with relaxed or tailored outfits.',
    variants: [
      { id: 'v-chalk', name: 'Chalk White', colorHex: '#EAEDE5' },
      { id: 'v-sage', name: 'Sage Grey', colorHex: '#8E998B' },
    ],
    specs: [
      { label: 'Upper', value: 'Tumbled Vegan Leather' },
      { label: 'Sole', value: 'High-Density EVA + Rubber' },
    ],
    reviews: [],
  },
  {
    id: 'prod-10',
    slug: 'perfume-100ml',
    title: 'Perfume (100ml)',
    subtitle: 'Bergamot, Cedarwood & Vetiver Eau de Parfum',
    categorySlug: 'beauty',
    categoryName: 'Beauty',
    subcategory: 'Fragrance',
    brand: 'Atelier',
    pricePaise: 149900,
    mrpPaise: 199900,
    rating: 4.7,
    reviewCount: 148,
    inStock: true,
    isTrending: true,
    isNewArrival: true,
    imageSrc: '/src/assets/images/product_perfume_botanical_1796638062832.jpg',
    visualType: 'image',
    features: [
      '20% Eau de Parfum Concentration',
      'Woody Citrus Botanical Notes',
      '8â€“10 Hour Skin Longevity',
    ],
    description:
      'A refined botanical fragrance opening with crisp bergamot and settling into warm cedarwood, moss, and clean vetiver.',
    variants: [{ id: 'v-100ml', name: '100ml Glass Flacon', colorHex: '#D9C7A3' }],
    specs: [
      { label: 'Volume', value: '100 ml / 3.4 fl oz' },
      { label: 'Notes', value: 'Bergamot, Cedarwood, Vetiver' },
    ],
    reviews: [],
  },
  {
    id: 'prod-11',
    slug: 'scandinavian-linen-sofa',
    title: 'Oatmeal Linen Sofa',
    subtitle: '2-Seater Sculptural Living Sofa',
    categorySlug: 'home-living',
    categoryName: 'Home & Living',
    subcategory: 'Furniture',
    brand: 'Nordik',
    pricePaise: 2899900,
    mrpPaise: 3499900,
    rating: 4.8,
    reviewCount: 74,
    inStock: true,
    imageSrc: '/src/assets/images/banner_home_living_1796635678804.jpg',
    visualType: 'image',
    features: [
      'Kiln-Dried Solid Oak Frame',
      'Removable Oatmeal Linen Upholstery',
      'High-Resilience Pocket Spring Cushioning',
    ],
    description:
      'Curved architectural silhouette tailored in breathable oatmeal linen to bring calm proportions to modern living spaces.',
    variants: [{ id: 'v-oatmeal', name: 'Oatmeal Linen', colorHex: '#D8CFC2' }],
    specs: [
      { label: 'Dimensions', value: '168 Ã— 86 Ã— 78 cm' },
      { label: 'Frame', value: 'Solid Oak & Engineered Hardwood' },
    ],
    reviews: [],
  },
  {
    id: 'prod-12',
    slug: 'pro-match-football',
    title: 'Pro Match Football',
    subtitle: 'Thermally Bonded Size 5 Match Ball',
    categorySlug: 'sports',
    categoryName: 'Sports',
    subcategory: 'Outdoor',
    brand: 'ApexSport',
    pricePaise: 89900,
    mrpPaise: 129900,
    rating: 4.7,
    reviewCount: 112,
    inStock: false,
    imageSrc: '/src/assets/images/product_football_hd_1796639135214.jpg',
    visualType: 'image',
    features: [
      'Thermally Bonded Seamless Panels',
      'FIFA Quality Pro Circumference',
      'All-Weather Textured PU Cover',
    ],
    description:
      'Consistent flight stability and soft touch control across wet or dry turf pitches.',
    variants: [{ id: 'v-size5', name: 'Classic White/Black (Size 5)', colorHex: '#EAEDE5' }],
    specs: [
      { label: 'Size', value: 'Size 5 Official' },
      { label: 'Construction', value: 'Thermally Bonded 32-Panel' },
    ],
    reviews: [],
  },
];

export const BRANDS = ['Apple', 'Samsung', 'Sony', 'Boat', 'Noise', 'UrbanCraft', 'Lumina', 'Stride', 'Atelier'];
