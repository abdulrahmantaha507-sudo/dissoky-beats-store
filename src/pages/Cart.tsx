import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, CreditCard } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency, cn } from '../lib/utils';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';

export const Cart: React.FC = () => {
  const { items, removeFromCart, total, clearCart } = useCart();
  const { profile, login } = useAuth();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePaymentSuccess = async (details: any) => {
    if (!profile) return;
    setIsProcessing(true);
    try {
      const orderData = {
        userId: profile.id,
        beatIds: items.map(item => item.beat.id),
        totalPrice: total,
        paymentStatus: 'completed',
        paypalOrderId: details.id,
        createdAt: new Date().toISOString()
      };
      await addDoc(collection(db, 'orders'), orderData);
      clearCart();
      navigate('/dashboard', { state: { orderSuccess: true } });
    } catch (error) {
      console.error('Order creation error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-black text-white pt-32 pb-32 flex flex-col items-center justify-center px-4">
        <ShoppingBag className="mb-8 text-white/10" size={100} />
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">YOUR CART IS EMPTY</h1>
        <p className="text-white/40 text-lg mb-10 max-w-md text-center font-medium">
          Looks like you haven't added any beats yet. Go browse the marketplace and find your next hit.
        </p>
        <Link
          to="/store"
          className="px-10 py-5 bg-white text-black text-lg font-black rounded-full hover:scale-105 transition-transform flex items-center gap-2"
        >
          BROWSE BEATS <ArrowRight size={20} />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-32">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-12">CHECKOUT</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.beat.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-6 p-6 bg-[#080808] border border-white/5 rounded-2xl group"
                >
                  <img
                    src={item.beat.coverUrl}
                    alt={item.beat.title}
                    className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-grow min-w-0">
                    <h3 className="text-xl font-bold truncate mb-1">{item.beat.title}</h3>
                    <p className="text-white/40 text-xs uppercase tracking-widest font-bold mb-2">
                      {item.licenseType} LICENSE
                    </p>
                    <div className="text-white/60 text-sm font-medium">
                      {item.beat.bpm} BPM • {item.beat.key}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xl font-black mb-2">{formatCurrency(item.price)}</div>
                    <button
                      onClick={() => removeFromCart(item.beat.id)}
                      className="p-2 text-white/20 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-32 p-8 bg-[#080808] border border-white/5 rounded-3xl">
              <h2 className="text-2xl font-black mb-8">ORDER SUMMARY</h2>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-white/60 font-medium">
                  <span>Subtotal</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between text-white/60 font-medium">
                  <span>Discount</span>
                  <span>$0.00</span>
                </div>
                <div className="pt-4 border-t border-white/5 flex justify-between text-2xl font-black">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              {!profile ? (
                <button
                  onClick={login}
                  className="w-full py-5 bg-white text-black font-black rounded-full hover:scale-[1.02] transition-transform mb-6"
                >
                  LOGIN TO CHECKOUT
                </button>
              ) : (
                <div className="space-y-4">
                  <PayPalScriptProvider options={{ "clientId": "test" }}>
                    <PayPalButtons
                      style={{ layout: "vertical", shape: "pill", color: "white", label: "checkout" }}
                      createOrder={(data, actions) => {
                        return actions.order.create({
                          purchase_units: [{
                            amount: {
                              value: total.toString(),
                              currency_code: "USD"
                            }
                          }]
                        });
                      }}
                      onApprove={async (data, actions) => {
                        const details = await actions.order?.capture();
                        handlePaymentSuccess(details);
                      }}
                    />
                  </PayPalScriptProvider>
                </div>
              )}

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-3 text-white/40 text-xs font-bold uppercase tracking-widest">
                  <ShieldCheck size={16} /> Secure Checkout
                </div>
                <div className="flex items-center gap-3 text-white/40 text-xs font-bold uppercase tracking-widest">
                  <CreditCard size={16} /> Instant Download
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
