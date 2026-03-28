import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Beat, Lead } from '../types';
import { Plus, Trash2, Music, Users, DollarSign, Upload, X, ShieldAlert, BarChart3, Mail, ShoppingBag } from 'lucide-react';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export const Admin: React.FC = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const [beats, setBeats] = useState<Beat[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'beats' | 'leads' | 'stats'>('beats');

  // Form State
  const [newBeat, setNewBeat] = useState({
    title: '',
    bpm: 140,
    key: 'C Minor',
    tags: '',
    priceBasic: 29.99,
    pricePremium: 49.99,
    priceUnlimited: 199.99,
    audioUrl: '',
    coverUrl: '',
  });

  useEffect(() => {
    if (!isAdmin) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const beatsSnapshot = await getDocs(query(collection(db, 'beats'), orderBy('createdAt', 'desc')));
        setBeats(beatsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Beat)));

        const leadsSnapshot = await getDocs(query(collection(db, 'leads'), orderBy('createdAt', 'desc')));
        setLeads(leadsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lead)));
      } catch (error) {
        console.error('Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const beatData = {
        ...newBeat,
        tags: newBeat.tags.split(',').map(t => t.trim()),
        createdAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, 'beats'), beatData);
      setBeats([{ id: docRef.id, ...beatData } as Beat, ...beats]);
      setShowUploadModal(false);
      setNewBeat({
        title: '',
        bpm: 140,
        key: 'C Minor',
        tags: '',
        priceBasic: 29.99,
        pricePremium: 49.99,
        priceUnlimited: 199.99,
        audioUrl: '',
        coverUrl: '',
      });
    } catch (error) {
      console.error('Upload error:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this beat?')) return;
    try {
      await deleteDoc(doc(db, 'beats', id));
      setBeats(beats.filter(b => b.id !== id));
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white pt-32 flex items-center justify-center">
        <div className="animate-pulse text-2xl font-black tracking-tighter">LOADING ADMIN PANEL...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-black text-white pt-32 flex flex-col items-center justify-center px-4">
        <ShieldAlert className="mb-8 text-red-500" size={100} />
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">RESTRICTED AREA</h1>
        <p className="text-white/40 text-lg mb-10 text-center font-medium">You do not have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-32">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-4">ADMIN PANEL</h1>
            <p className="text-white/40 text-lg font-medium">Manage your beats, leads, and sales.</p>
          </div>
          
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveTab('beats')}
              className={cn(
                "px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                activeTab === 'beats' ? "bg-white text-black" : "text-white/40 hover:text-white"
              )}
            >
              <Music size={18} /> BEATS
            </button>
            <button
              onClick={() => setActiveTab('leads')}
              className={cn(
                "px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                activeTab === 'leads' ? "bg-white text-black" : "text-white/40 hover:text-white"
              )}
            >
              <Users size={18} /> LEADS
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={cn(
                "px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                activeTab === 'stats' ? "bg-white text-black" : "text-white/40 hover:text-white"
              )}
            >
              <BarChart3 size={18} /> STATS
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'beats' && (
            <motion.div
              key="beats"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-black">MANAGE BEATS</h2>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="px-8 py-4 bg-white text-black font-black rounded-full flex items-center gap-2 hover:scale-105 transition-transform"
                >
                  <Plus size={20} /> UPLOAD NEW BEAT
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {beats.map((beat) => (
                  <div key={beat.id} className="flex items-center gap-6 p-6 bg-[#080808] border border-white/5 rounded-2xl group">
                    <img
                      src={beat.coverUrl}
                      alt={beat.title}
                      className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-grow min-w-0">
                      <h3 className="text-xl font-bold truncate mb-1">{beat.title}</h3>
                      <p className="text-white/40 text-xs uppercase tracking-widest font-bold">
                        {beat.bpm} BPM • {beat.key} • {beat.tags.join(', ')}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0 flex items-center gap-8">
                      <div>
                        <div className="text-lg font-black">{formatCurrency(beat.priceBasic)}</div>
                        <div className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Basic Price</div>
                      </div>
                      <button
                        onClick={() => handleDelete(beat.id)}
                        className="p-3 text-white/20 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'leads' && (
            <motion.div
              key="leads"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-black">MAILING LIST</h2>
                <div className="text-white/40 font-bold uppercase tracking-widest text-sm">
                  {leads.length} TOTAL LEADS
                </div>
              </div>

              <div className="bg-[#080808] border border-white/5 rounded-3xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-white/40 text-xs font-bold uppercase tracking-widest">
                      <th className="py-6 px-8">Email Address</th>
                      <th className="py-6 px-8">Date Joined</th>
                      <th className="py-6 px-8 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => (
                      <tr key={lead.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-6 px-8 font-bold flex items-center gap-3">
                          <Mail size={16} className="text-white/20" /> {lead.email}
                        </td>
                        <td className="py-6 px-8 text-white/60">{formatDate(lead.createdAt)}</td>
                        <td className="py-6 px-8 text-right">
                          <button className="text-white/20 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">
                            COPY
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              {[
                { label: 'Total Revenue', value: '$12,450.00', icon: DollarSign, color: 'text-green-500' },
                { label: 'Total Sales', value: '428', icon: ShoppingBag, color: 'text-blue-500' },
                { label: 'Active Beats', value: beats.length.toString(), icon: Music, color: 'text-purple-500' },
              ].map((stat, i) => (
                <div key={i} className="p-10 bg-[#080808] border border-white/5 rounded-3xl">
                  <stat.icon className={cn("mb-6", stat.color)} size={40} />
                  <div className="text-4xl font-black mb-2">{stat.value}</div>
                  <div className="text-xs text-white/40 uppercase tracking-widest font-bold">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload Modal */}
        <AnimatePresence>
          {showUploadModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowUploadModal(false)}
                className="absolute inset-0 bg-black/90 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-4xl bg-[#111] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
              >
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                  <h2 className="text-3xl font-black tracking-tighter">UPLOAD NEW BEAT</h2>
                  <button onClick={() => setShowUploadModal(false)} className="text-white/40 hover:text-white">
                    <X size={24} />
                  </button>
                </div>
                
                <form onSubmit={handleUpload} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 max-h-[70vh] overflow-y-auto">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Beat Title</label>
                      <input
                        type="text"
                        required
                        value={newBeat.title}
                        onChange={(e) => setNewBeat({ ...newBeat, title: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/40"
                        placeholder="e.g. DARK KNIGHT"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">BPM</label>
                        <input
                          type="number"
                          required
                          value={newBeat.bpm}
                          onChange={(e) => setNewBeat({ ...newBeat, bpm: parseInt(e.target.value) })}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/40"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Key</label>
                        <input
                          type="text"
                          required
                          value={newBeat.key}
                          onChange={(e) => setNewBeat({ ...newBeat, key: e.target.value })}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/40"
                          placeholder="e.g. C Minor"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Tags (Comma separated)</label>
                      <input
                        type="text"
                        required
                        value={newBeat.tags}
                        onChange={(e) => setNewBeat({ ...newBeat, tags: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/40"
                        placeholder="e.g. Trap, Drill, Dark"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Audio URL (MP3/WAV)</label>
                      <input
                        type="url"
                        required
                        value={newBeat.audioUrl}
                        onChange={(e) => setNewBeat({ ...newBeat, audioUrl: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/40"
                        placeholder="https://example.com/beat.mp3"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Cover Image URL</label>
                      <input
                        type="url"
                        required
                        value={newBeat.coverUrl}
                        onChange={(e) => setNewBeat({ ...newBeat, coverUrl: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/40"
                        placeholder="https://example.com/cover.jpg"
                      />
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Basic License Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={newBeat.priceBasic}
                        onChange={(e) => setNewBeat({ ...newBeat, priceBasic: parseFloat(e.target.value) })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/40"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Premium License Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={newBeat.pricePremium}
                        onChange={(e) => setNewBeat({ ...newBeat, pricePremium: parseFloat(e.target.value) })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/40"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Unlimited License Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={newBeat.priceUnlimited}
                        onChange={(e) => setNewBeat({ ...newBeat, priceUnlimited: parseFloat(e.target.value) })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/40"
                      />
                    </div>
                    
                    <div className="pt-8">
                      <button
                        type="submit"
                        className="w-full py-5 bg-white text-black font-black rounded-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                      >
                        <Upload size={20} /> PUBLISH BEAT
                      </button>
                    </div>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
