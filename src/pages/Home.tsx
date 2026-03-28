import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, ArrowRight, Mail, Star, Users, Music, ShieldCheck } from 'lucide-react';
import { collection, query, limit, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Beat } from '../types';
import { BeatCard } from '../components/BeatCard';
import { motion } from 'framer-motion';

export const Home: React.FC = () => {
  const [featuredBeats, setFeaturedBeats] = useState<Beat[]>([]);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const fetchBeats = async () => {
      const q = query(collection(db, 'beats'), limit(6));
      const snapshot = await getDocs(q);
      const beats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Beat));
      setFeaturedBeats(beats);
    };
    fetchBeats();
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    try {
      await addDoc(collection(db, 'leads'), {
        email,
        createdAt: new Date().toISOString()
      });
      setSubscribed(true);
      setEmail('');
    } catch (error) {
      console.error('Subscription error:', error);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Animation */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black z-10" />
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute inset-0 bg-[url('https://picsum.photos/seed/music/1920/1080')] bg-cover bg-center grayscale opacity-30"
          />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-6xl md:text-9xl font-black tracking-tighter mb-6 leading-none">
              BUY PREMIUM <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white/80 to-white/40">
                BEATS
              </span>
            </h1>
            <p className="text-lg md:text-2xl text-white/60 mb-10 max-w-2xl mx-auto font-medium">
              Trap • Drill • Dark • Experimental. <br />
              High-quality production for the next generation of artists.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/store"
                className="w-full sm:w-auto px-10 py-5 bg-white text-black text-lg font-black rounded-full hover:scale-105 transition-transform flex items-center justify-center gap-2"
              >
                BROWSE BEATS <ArrowRight size={20} />
              </Link>
              <a
                href="#newsletter"
                className="w-full sm:w-auto px-10 py-5 bg-white/5 backdrop-blur-md border border-white/10 text-white text-lg font-black rounded-full hover:bg-white/10 transition-colors"
              >
                JOIN EMAIL LIST
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-white/5 bg-[#050505]">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Artists Served', value: '500+', icon: Users },
            { label: 'Beats Produced', value: '200+', icon: Music },
            { label: 'Satisfaction', value: '100%', icon: Star },
            { label: 'Secure Payments', value: 'PayPal', icon: ShieldCheck },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <stat.icon className="mx-auto mb-4 text-white/40" size={32} />
              <div className="text-3xl font-black mb-1">{stat.value}</div>
              <div className="text-xs text-white/40 uppercase tracking-widest font-bold">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Beats */}
      <section className="py-32 max-w-7xl mx-auto px-4 w-full">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">FEATURED BEATS</h2>
            <p className="text-white/40 font-medium">The latest and hottest production from DISSOKY.</p>
          </div>
          <Link to="/store" className="hidden md:flex items-center gap-2 text-white/60 hover:text-white font-bold transition-colors">
            VIEW ALL <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredBeats.map((beat) => (
            <BeatCard key={beat.id} beat={beat} />
          ))}
        </div>
      </section>

      {/* Newsletter Section */}
      <section id="newsletter" className="py-32 bg-[#080808] border-t border-white/5">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <Mail className="mx-auto mb-8 text-white/20" size={64} />
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-6">GET FREE BEATS</h2>
          <p className="text-white/60 text-lg mb-10">
            Join the DISSOKY inner circle. Get exclusive free beats, discount codes, and early access to new releases.
          </p>

          {subscribed ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 bg-white/5 border border-white/10 rounded-2xl text-white font-bold"
            >
              WELCOME TO THE CIRCLE. CHECK YOUR EMAIL SOON.
            </motion.div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4">
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-grow px-6 py-5 bg-white/5 border border-white/10 rounded-full text-white focus:outline-none focus:border-white/40 transition-colors"
              />
              <button
                type="submit"
                className="px-10 py-5 bg-white text-black font-black rounded-full hover:scale-105 transition-transform"
              >
                SUBSCRIBE
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5 bg-black">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="text-center md:text-left">
            <h3 className="text-3xl font-black tracking-tighter mb-4">DISSOKY</h3>
            <p className="text-white/40 text-sm max-w-xs">
              Premium production for professional artists. Elevate your sound with DISSOKY.
            </p>
          </div>
          <div className="flex gap-8 text-sm font-bold text-white/40">
            <Link to="/store" className="hover:text-white transition-colors">BEATS</Link>
            <Link to="/cart" className="hover:text-white transition-colors">CART</Link>
            <Link to="/dashboard" className="hover:text-white transition-colors">DASHBOARD</Link>
            <a href="#" className="hover:text-white transition-colors">INSTAGRAM</a>
            <a href="#" className="hover:text-white transition-colors">YOUTUBE</a>
          </div>
          <div className="text-white/20 text-xs font-medium">
            © 2026 DISSOKY. ALL RIGHTS RESERVED.
          </div>
        </div>
      </footer>
    </div>
  );
};
