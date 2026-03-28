import React from 'react';
import { Play, Pause, ShoppingCart, Plus } from 'lucide-react';
import { Beat } from '../types';
import { useAudio } from '../contexts/AudioContext';
import { useCart } from '../contexts/CartContext';
import { cn, formatCurrency } from '../lib/utils';
import { motion } from 'framer-motion';

interface BeatCardProps {
  beat: Beat;
}

export const BeatCard: React.FC<BeatCardProps> = ({ beat }) => {
  const { currentBeat, isPlaying, playBeat } = useAudio();
  const { addToCart } = useCart();
  
  const isCurrent = currentBeat?.id === beat.id;
  const isActive = isCurrent && isPlaying;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="group relative bg-[#111] border border-white/5 rounded-xl overflow-hidden transition-all hover:border-white/20"
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden">
        <img
          src={beat.coverUrl}
          alt={beat.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={() => playBeat(beat)}
            className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition-transform shadow-xl"
          >
            {isActive ? <Pause size={24} /> : <Play size={24} fill="currentColor" className="ml-1" />}
          </button>
        </div>
        
        {/* Tags Overlay */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1">
          {beat.tags.slice(0, 2).map(tag => (
            <span key={tag} className="px-2 py-0.5 bg-black/60 backdrop-blur-md text-[10px] text-white/80 rounded uppercase tracking-wider font-bold">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-white font-bold truncate text-lg leading-tight">{beat.title}</h3>
          <span className="text-white/40 text-xs font-medium flex-shrink-0 mt-1">{beat.bpm} BPM</span>
        </div>
        <p className="text-white/40 text-xs mb-4 uppercase tracking-widest font-bold">{beat.key}</p>
        
        <div className="flex items-center justify-between">
          <div className="text-white font-black text-xl">
            {formatCurrency(beat.priceBasic)}
          </div>
          <button
            onClick={() => addToCart(beat, 'basic')}
            className="p-2.5 rounded-lg bg-white/5 text-white hover:bg-white hover:text-black transition-all"
            title="Add to Cart"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
