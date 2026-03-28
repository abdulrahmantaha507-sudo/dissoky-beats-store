import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Beat } from '../types';
import { BeatCard } from '../components/BeatCard';
import { Search, SlidersHorizontal, ChevronDown, Filter, Music, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export const Store: React.FC = () => {
  const [beats, setBeats] = useState<Beat[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const genres = ['Trap', 'Drill', 'Dark', 'Experimental', 'Melodic', 'Hard'];

  useEffect(() => {
    const fetchBeats = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'beats'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const beatsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Beat));
        setBeats(beatsData);
      } catch (error) {
        console.error('Error fetching beats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBeats();
  }, []);

  const filteredBeats = beats.filter(beat => {
    const matchesSearch = beat.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         beat.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesGenre = !selectedGenre || beat.tags.some(tag => tag.toLowerCase() === selectedGenre.toLowerCase());
    return matchesSearch && matchesGenre;
  });

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-32">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-4">BEAT MARKETPLACE</h1>
            <p className="text-white/40 text-lg font-medium">Find the perfect sound for your next hit.</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative flex-grow md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={20} />
              <input
                type="text"
                placeholder="Search beats, tags, genres..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/40 transition-colors"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "p-4 rounded-xl border transition-all flex items-center gap-2 font-bold",
                showFilters ? "bg-white text-black border-white" : "bg-white/5 border-white/10 text-white hover:bg-white/10"
              )}
            >
              <Filter size={20} />
              <span className="hidden sm:inline">FILTERS</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-12 p-6 bg-[#080808] border border-white/5 rounded-2xl"
            >
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => setSelectedGenre(null)}
                  className={cn(
                    "px-6 py-2 rounded-full text-sm font-bold border transition-all",
                    !selectedGenre ? "bg-white text-black border-white" : "bg-white/5 border-white/10 text-white/60 hover:text-white"
                  )}
                >
                  ALL GENRES
                </button>
                {genres.map(genre => (
                  <button
                    key={genre}
                    onClick={() => setSelectedGenre(genre)}
                    className={cn(
                      "px-6 py-2 rounded-full text-sm font-bold border transition-all",
                      selectedGenre === genre ? "bg-white text-black border-white" : "bg-white/5 border-white/10 text-white/60 hover:text-white"
                    )}
                  >
                    {genre.toUpperCase()}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="animate-pulse bg-white/5 aspect-square rounded-xl" />
            ))}
          </div>
        ) : filteredBeats.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredBeats.map((beat) => (
              <BeatCard key={beat.id} beat={beat} />
            ))}
          </div>
        ) : (
          <div className="py-32 text-center">
            <Music className="mx-auto mb-6 text-white/10" size={80} />
            <h3 className="text-3xl font-black mb-2">NO BEATS FOUND</h3>
            <p className="text-white/40">Try adjusting your search or filters.</p>
            <button
              onClick={() => { setSearchTerm(''); setSelectedGenre(null); }}
              className="mt-8 px-8 py-3 bg-white text-black font-black rounded-full"
            >
              CLEAR ALL
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
