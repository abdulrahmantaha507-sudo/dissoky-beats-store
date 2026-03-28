export type UserRole = 'admin' | 'user';

export interface UserProfile {
  id: string;
  email: string;
  displayName?: string;
  role: UserRole;
  createdAt: string;
}

export interface Beat {
  id: string;
  title: string;
  bpm: number;
  key: string;
  tags: string[];
  priceBasic: number;
  pricePremium: number;
  priceUnlimited: number;
  audioUrl: string;
  coverUrl: string;
  isFree?: boolean;
  createdAt: string;
}

export interface Order {
  id: string;
  userId: string;
  beatIds: string[];
  totalPrice: number;
  paymentStatus: 'pending' | 'completed' | 'failed';
  paypalOrderId?: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  email: string;
  createdAt: string;
}

export interface CartItem {
  beat: Beat;
  licenseType: 'basic' | 'premium' | 'unlimited';
  price: number;
}
