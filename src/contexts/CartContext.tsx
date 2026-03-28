import React, { createContext, useContext, useState, useEffect } from 'react';
import { Beat, CartItem } from '../types';

interface CartContextType {
  items: CartItem[];
  addToCart: (beat: Beat, licenseType: CartItem['licenseType']) => void;
  removeFromCart: (beatId: string) => void;
  clearCart: () => void;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('dissoky_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('dissoky_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (beat: Beat, licenseType: CartItem['licenseType']) => {
    const price = licenseType === 'basic' ? beat.priceBasic : 
                  licenseType === 'premium' ? beat.pricePremium : 
                  beat.priceUnlimited;
    
    setItems(prev => {
      const existing = prev.find(item => item.beat.id === beat.id);
      if (existing) {
        return prev.map(item => item.beat.id === beat.id ? { ...item, licenseType, price } : item);
      }
      return [...prev, { beat, licenseType, price }];
    });
  };

  const removeFromCart = (beatId: string) => {
    setItems(prev => prev.filter(item => item.beat.id !== beatId));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
