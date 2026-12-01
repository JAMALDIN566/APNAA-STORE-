import type { CategoryItem } from '../types/store';

export const CATEGORIES: CategoryItem[] = [
  {
    slug: 'electronics',
    name: 'Electronics',
    description: 'Spatial audio headphones, precision acoustic speakers, and everyday wireless hardware.',
    itemCountLabel: '14 Objects',
    gridSpanClass: 'md:col-span-7 lg:col-span-7 md:row-span-2',
    media: {
      type: 'photo',
      src: '/src/assets/images/product_headphones_obsidian_1796031630990.jpg',
      alt: 'Matte obsidian wireless over-ear headphones on travertine stone',
    },
  },
  {
    slug: 'gadgets',
    name: 'Gadgets',
    description: 'Smart wearables, portable power bricks, and tactile desk tools engineered to travel.',
    itemCountLabel: '11 Objects',
    gridSpanClass: 'md:col-span-5 lg:col-span-5',
    media: {
      type: 'photo',
      src: '/src/assets/images/product_smartwatch_titanium_1796031632311.jpg',
      alt: 'Brushed titanium smartwatch with amber display',
    },
  },
  {
    slug: 'home-living',
    name: 'Home & Living',
    description: 'Sculptural cordless lighting, charging trays, and calm objects for modern interiors.',
    itemCountLabel: '9 Objects',
    gridSpanClass: 'md:col-span-5 lg:col-span-5',
    media: {
      type: 'photo',
      src: '/src/assets/images/product_lamp_atelier_1796031633277.jpg',
      alt: 'Brushed aluminum and amber glass cordless desk lamp',
    },
  },
  {
    slug: 'fashion',
    name: 'Fashion',
    description: 'Weatherproof technical carry, structured outerwear, and clean daily silhouettes.',
    itemCountLabel: '8 Objects',
    gridSpanClass: 'md:col-span-4 lg:col-span-4',
    media: {
      type: 'photo',
      src: '/src/assets/images/product_backpack_transit_1796031632297.jpg',
      alt: 'Structured slate commuter backpack with burnt-orange detail',
    },
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    description: 'Architectural eyewear, anodized desk docks, and minimal everyday carry essentials.',
    itemCountLabel: '12 Objects',
    gridSpanClass: 'md:col-span-4 lg:col-span-4',
    media: {
      type: 'studio-art',
      artId: 'sunglasses-atelier',
      alt: 'Minimalist acetate polarized sunglasses on warm stone studio block',
    },
  },
  {
    slug: 'beauty-lifestyle',
    name: 'Beauty & Lifestyle',
    description: 'Ultrasonic aroma diffusers, matte ceramic vessels, and tactile daily rituals.',
    itemCountLabel: '7 Objects',
    gridSpanClass: 'md:col-span-4 lg:col-span-4',
    media: {
      type: 'studio-art',
      artId: 'ceramic-diffuser',
      alt: 'Architectural matte ceramic aroma diffuser with warm amber mist ring',
    },
  },
];
