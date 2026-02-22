import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function OshiKatsuBar({ castId, castName, ppBalance }) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleFavoriteClick = async () => {
    setIsLoading(true);
    try {
      const user = await base44.auth.me();
      if (!user) {
        base44.auth.redirectToLogin();
        return;
      }

      if (isFavorite) {
        const favorites = await base44.entities.Favorite.filter({
          cast_id: castId,
          user_email: user.email
        });
        if (favorites.length > 0) {
          await base44.entities.Favorite.delete(favorites[0].id);
          setIsFavorite(false);
          toast.success('推しから外しました');
        }
      } else {
        await base44.entities.Favorite.create({
          cast_id: castId,
          user_email: user.email
        });
        setIsFavorite(true);
        toast.success('推しパンダに登録しました💖');
      }
    } catch (error) {
      toast.error('エラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-4 md:p-6 border-2 border-pink-200 shadow-lg shadow-pink-100 mb-8"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center justify-between gap-4">
        {/* Left: Favorite Button */}
        <motion.button
          onClick={handleFavoriteClick}
          disabled={isLoading}
          className="flex-shrink-0"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <div className="flex flex-col items-center gap-1">
            <Heart
              className={`w-8 h-8 md:w-10 md:h-10 transition-all ${
                isFavorite
                  ? 'fill-pink-500 text-pink-500'
                  : 'text-gray-400 hover:text-pink-400'
              }`}
            />
            <span className="text-xs text-gray-600">推し</span>
          </div>
        </motion.button>

        {/* Middle: PP Balance */}
        <div className="flex-1 text-center px-3 md:px-4">
          <p className="text-xs text-gray-600 mb-1">PPポイント残高</p>
          <p className="text-2xl md:text-3xl font-bold text-pink-600">
            {ppBalance.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 mt-1">pt</p>
        </div>

        {/* Right: Gift Button */}
        <div className="flex-shrink-0 text-center">
          <div className="text-xl md:text-2xl mb-1">🎁</div>
          <span className="text-xs text-gray-600">ギフト</span>
        </div>
      </div>

      {/* Tagline */}
      <p className="text-xs text-center text-gray-600 mt-4 italic">
        好きの気持ちを、ギフトで届ける。
      </p>
    </motion.div>
  );
}