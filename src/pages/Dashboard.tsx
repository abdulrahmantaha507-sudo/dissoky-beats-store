import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Order, Beat } from '../types';
import { Download, Music, ShoppingBag, User, Settings, ShieldCheck, Play } from 'lucide-react';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { useAudio } from '../contexts/AudioContext';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export const Dashboard: React.FC = () => {
  const { profile, loading: authLoading } = useAuth();
  const { playBeat } = useAudio();
  const [orders, setOrders] = useState<Order[]>([]);
  const [purchasedBeats, setPurchasedBeats] = useState<Beat[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'purchases' | 'profile'>('purchases');

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return;
      setLoading(true);
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', profile.id),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
        setOrders(ordersData);

        const beatIds = Array.from(new Set(ordersData.flatMap(o => o.beatIds)));
        if (beatIds.length > 0) {
          const beatsSnapshot = await getDocs(collection(db, 'beats'));
          const allBeats = beatsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Beat));
          setPurchasedBeats(allBeats.filter(b => beatIds.includes(b.id)));
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [profile]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white pt-32 flex items-center justify-center">
        <div className="animate-pulse text-2xl font-black tracking-tighter">LOADING DASHBOARD...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-black text-white pt-32 flex flex-col items-center justify-center px-4">
        <ShieldCheck className="mb-8 text-white/10" size={100} />
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">ACCESS DENIED</h1>
        <p className="text-white/40 text-lg mb-10 text-center font-medium">Please login to view your dashboard.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-32">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-4">DASHBOARD</h1>
            <p className="text-white/40 text-lg font-medium">Welcome back, {profile.displayName || profile.email}.</p>
          </div>
          
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveTab('purchases')}
              className={cn(
                "px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                activeTab === 'purchases' ? "bg-white text-black" : "text-white/40 hover:text-white"
              )}
            >
              <ShoppingBag size={18} /> PURCHASES
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={cn(
                "px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                activeTab === 'profile' ? "bg-white text-black" : "text-white/40 hover:text-white"
              )}
            >
              <User size={18} /> PROFILE
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'purchases' ? (
            <motion.div
              key="purchases"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {purchasedBeats.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {purchasedBeats.map((beat) => (
                    <div key={beat.id} className="bg-[#080808] border border-white/5 rounded-2xl p-6 group">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded-xl">
                          <img
                            src={beat.coverUrl}
                            alt={beat.title}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <button
                            onClick={() => playBeat(beat)}
                            className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                          >
                            <Play size={24} fill="currentColor" />
                          </button>
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-xl font-bold truncate mb-1">{beat.title}</h3>
                          <p className="text-white/40 text-xs uppercase tracking-widest font-bold">
                            {beat.bpm} BPM • {beat.key}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <a
                          href={beat.audioUrl}
                          download
                          className="flex-grow py-3 bg-white text-black text-sm font-black rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
                        >
                          <Download size={18} /> DOWNLOAD
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-32 text-center bg-[#080808] border border-white/5 rounded-3xl">
                  <Music className="mx-auto mb-6 text-white/10" size={80} />
                  <h3 className="text-3xl font-black mb-2">NO PURCHASES YET</h3>
                  <p className="text-white/40 mb-8">Start your collection today.</p>
                  <Link to="/store" className="px-10 py-4 bg-white text-black font-black rounded-full">
                    GO TO STORE
                  </Link>
                </div>
              )}

              {orders.length > 0 && (
                <div>
                  <h2 className="text-2xl font-black mb-8">ORDER HISTORY</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 text-white/40 text-xs font-bold uppercase tracking-widest">
                          <th className="py-4 px-4">Order ID</th>
                          <th className="py-4 px-4">Date</th>
                          <th className="py-4 px-4">Items</th>
                          <th className="py-4 px-4">Total</th>
                          <th className="py-4 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-6 px-4 font-mono text-xs text-white/60">#{order.id.slice(0, 8)}</td>
                            <td className="py-6 px-4 font-medium">{formatDate(order.createdAt)}</td>
                            <td className="py-6 px-4 text-white/60">{order.beatIds.length} Beats</td>
                            <td className="py-6 px-4 font-bold">{formatCurrency(order.totalPrice)}</td>
                            <td className="py-6 px-4">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                order.paymentStatus === 'completed' ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"
                              )}>
                                {order.paymentStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto p-10 bg-[#080808] border border-white/5 rounded-3xl"
            >
              <div className="flex items-center gap-6 mb-12">
                <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center text-4xl font-black">
                  {profile.displayName?.[0] || profile.email[0].toUpperCase()}
                </div>
                <div>
                  <h2 className="text-3xl font-black mb-1">{profile.displayName || 'User'}</h2>
                  <p className="text-white/40 font-medium">{profile.email}</p>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Account Type</label>
                  <div className="text-lg font-bold uppercase">{profile.role}</div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Member Since</label>
                  <div className="text-lg font-bold">{formatDate(profile.createdAt)}</div>
                </div>
                <div className="pt-8 border-t border-white/5">
                  <button className="flex items-center gap-2 text-white/40 hover:text-white transition-colors font-bold">
                    <Settings size={18} /> EDIT PROFILE SETTINGS
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
