import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '../contexts/AudioContext';
import { cn, formatCurrency } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export const AudioPlayer: React.FC = () => {
  const { currentBeat, isPlaying, togglePlay, progress, duration, volume, setVolume, audioRef } = useAudio();

  if (!currentBeat) return null;

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = (parseFloat(e.target.value) / 100) * duration;
      audioRef.current.currentTime = newTime;
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        className="fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-md border-t border-white/10 p-4 z-50"
      >
        <div className="max-w-7xl mx-auto flex items-center gap-4 md:gap-8">
          {/* Info */}
          <div className="flex items-center gap-3 w-1/3 min-w-0">
            <img
              src={currentBeat.coverUrl}
              alt={currentBeat.title}
              className="w-12 h-12 rounded object-cover flex-shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <h4 className="text-white font-medium truncate">{currentBeat.title}</h4>
              <p className="text-white/50 text-xs truncate">DISSOKY • {currentBeat.bpm} BPM</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col items-center gap-2 flex-grow">
            <div className="flex items-center gap-6">
              <button className="text-white/50 hover:text-white transition-colors">
                <SkipBack size={20} />
              </button>
              <button
                onClick={togglePlay}
                className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} fill="currentColor" />}
              </button>
              <button className="text-white/50 hover:text-white transition-colors">
                <SkipForward size={20} />
              </button>
            </div>
            
            <div className="flex items-center gap-2 w-full max-w-md">
              <span className="text-[10px] text-white/50 w-8 text-right">
                {formatTime((progress / 100) * duration)}
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleProgressChange}
                className="flex-grow h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
              />
              <span className="text-[10px] text-white/50 w-8">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Volume & Extra */}
          <div className="flex items-center justify-end gap-4 w-1/3">
            <div className="hidden md:flex items-center gap-2 w-32">
              {volume === 0 ? <VolumeX size={18} className="text-white/50" /> : <Volume2 size={18} className="text-white/50" />}
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="flex-grow h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
              />
            </div>
            <div className="text-white font-bold text-sm">
              {formatCurrency(currentBeat.priceBasic)}
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
