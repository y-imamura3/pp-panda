import React from 'react';
import { Heart, Gift } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FixedOshiKatsuButtons({ onFavoriteClick, onGiftClick, isFavorite }) {
  return (
    <motion.div
      className="fixed bottom-6 right-6 flex flex-col gap-3 z-40"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      {/* Favorite Button */}
      <motion.button
        onClick={onFavoriteClick}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 text-white shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center"
        title="推しパンダに登録"
      >
        <Heart
          className={`w-6 h-6 transition-all ${isFavorite ? 'fill-white' : ''}`}
        />
      </motion.button>

      {/* Gift Button */}
      <motion.button
        onClick={onGiftClick}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-purple-500 text-white shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center"
        title="ギフトを送る"
      >
        <Gift className="w-6 h-6" />
      </motion.button>
    </motion.div>
  );
}