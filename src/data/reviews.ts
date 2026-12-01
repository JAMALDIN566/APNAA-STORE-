import type { ReviewItem } from '../types/store';

export const CUSTOMER_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    customerName: 'Hamza Tariq',
    city: 'Lahore',
    productPurchased: 'Sonus Studio ANC Headphones',
    rating: 5,
    comment:
      'Build quality rivals flagship international audio brands. The noise cancellation cuts out traffic instantly and cash-on-delivery arrived in 48 hours.',
    dateLabel: 'Verified Buyer · Oct 2026',
  },
  {
    id: 'rev-2',
    customerName: 'Ayesha Siddiqui',
    city: 'Karachi',
    productPurchased: 'Atelier Amber Desk Lamp',
    rating: 5,
    comment:
      'The smoked amber glass gives my studio desk such a warm, calm glow at night. Zero cords on the table and the brushed metal base feels super solid.',
    dateLabel: 'Verified Buyer · Nov 2026',
  },
  {
    id: 'rev-3',
    customerName: 'Zainab Raza',
    city: 'Islamabad',
    productPurchased: 'Transit 22L Technical Pack',
    rating: 5,
    comment:
      'Used it through a rainy commute in Islamabad and everything inside stayed bone dry. Looks sharp enough for client meetings without feeling bulky.',
    dateLabel: 'Verified Buyer · Nov 2026',
  },
];
