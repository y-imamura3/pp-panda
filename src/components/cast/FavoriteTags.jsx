import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function FavoriteTags({ cast }) {
  const [showAll, setShowAll] = useState(false);

  const favorites = [
    { icon: '🌙', label: '好きな時間', value: cast.favorite_time },
    { icon: '🍴', label: '食べ物', value: cast.favorite_food },
    { icon: '🌸', label: '季節', value: cast.favorite_season },
    { icon: '💐', label: '好きなこと', value: cast.favorite_activity },
    { icon: '🤍', label: '落ち着く瞬間', value: cast.calming_moment },
    { icon: '🎨', label: '趣味', value: cast.hobby },
  ].filter(item => item.value);

  if (favorites.length === 0) return null;

  const displayedFavorites = showAll ? favorites : favorites.slice(0, 3);

  return (
    <motion.div
      className="mb-6 md:mb-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="bg-gradient-to-br from-pink-50 to-white rounded-2xl p-6 md:p-8 border border-pink-100">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-2xl">💖</span>
          <h3 className="text-lg font-bold text-gray-800">好きなもの</h3>
        </div>
        <div className="flex flex-wrap gap-2 md:gap-3">
          <AnimatePresence>
            {displayedFavorites.map((item, idx) => (
              <motion.div
                key={idx}
                className="inline-flex items-center gap-2 bg-white px-3 md:px-4 py-2 rounded-full border border-pink-200 hover:border-pink-300 hover:shadow-sm transition-all"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: idx * 0.05 }}
              >
                <span className="text-lg md:text-xl">{item.icon}</span>
                <span className="text-xs md:text-sm text-gray-600">{item.label}:</span>
                <span className="text-xs md:text-sm font-medium text-gray-800">{item.value}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {favorites.length > 3 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="mt-4 w-full text-center text-pink-600 hover:text-pink-700 text-sm font-medium flex items-center justify-center gap-2 py-2"
          >
            {showAll ? (
              <>
                <ChevronUp className="w-4 h-4" />
                閉じる
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                もっと見る ({favorites.length - 3}個)
              </>
            )}
          </button>
        )}
      </div>
    </motion.div>
  );
}