import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '../../utils';
import RatingDisplay from '../cast/RatingDisplay';
import RatingBadge from '../reviews/RatingBadge';

export default function CastCard({ cast, index, averageRating, reviewCount }) {
  const [isFavorited, setIsFavorited] = useState(false);

  useEffect(() => {
    const checkFavorite = async () => {
      try {
        const user = await base44.auth.me();
        if (!user) return;
        const favorites = await base44.entities.Favorite.filter({
          cast_id: cast.id,
          user_email: user.email
        });
        setIsFavorited(favorites.length > 0);
      } catch (error) {
        // User not logged in
      }
    };
    checkFavorite();
  }, [cast.id]);
  return (
    <motion.div
      className="group"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
    >
      <Link to={`${createPageUrl('CastProfile')}?id=${cast.id}`}>
        <div className="bg-white rounded-xl md:rounded-3xl overflow-hidden shadow-md md:shadow-lg shadow-pink-100/40 active:shadow-xl md:hover:shadow-2xl hover:shadow-pink-200/60 transition-all duration-500 active:scale-98 md:hover:-translate-y-2 cursor-pointer">
          {/* Image */}
          <div className="relative h-44 sm:h-52 md:h-80 overflow-hidden bg-gray-100">
            {(cast.gallery_photos && cast.gallery_photos.length > 0 && cast.gallery_photos[0].url) || cast.photo_url ? (
              <img 
                src={(cast.gallery_photos && cast.gallery_photos.length > 0 && cast.gallery_photos[0].url) || cast.photo_url}
                alt={cast.name}
                className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-pink-100 to-pink-200 flex items-center justify-center">
                <Heart className="w-20 h-20 text-pink-300" />
              </div>
            )}
            
            {/* Badges */}
            <div className="absolute top-2 left-2 flex gap-1.5">
              {cast.is_new && (
                <span className="bg-gradient-to-r from-pink-400 to-pink-500 text-white px-2 py-0.5 rounded-full text-[10px] font-medium">
                  NEW
                </span>
              )}
              {cast.is_recommended && (
                <span className="bg-gradient-to-r from-amber-400 to-orange-400 text-white px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 fill-current" /> おすすめ
                </span>
              )}
            </div>

            {/* Favorite Indicator */}
            {isFavorited && (
              <div className="absolute top-2 right-2 bg-white rounded-full p-1.5 shadow-lg">
                <Heart className="w-4 h-4 md:w-5 md:h-5 text-pink-500 fill-pink-500" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-3 md:p-6">
            <div className="mb-2 md:mb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-base md:text-xl font-bold text-gray-900">{cast.name}</h3>
                {cast.age && (
                  <span className="text-gray-500 text-[10px] md:text-sm">{cast.age}歳</span>
                )}
              </div>
              {cast.nickname && (
                <p className="text-pink-600 text-[10px] md:text-sm">（{cast.nickname}）</p>
              )}
            </div>

            {/* Stats & Rating combined */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex gap-2 text-[10px] md:text-sm text-gray-500">
                {cast.height && <span>T{cast.height}</span>}
                {cast.bust && <span>B{cast.bust}</span>}
              </div>
              {(averageRating > 0 || reviewCount > 0) && (
                <RatingBadge 
                  rating={averageRating} 
                  reviewCount={reviewCount}
                  size="sm"
                  showCount={true}
                />
              )}
            </div>

            {/* Personality */}
            {cast.personality && (
              <p className="text-pink-600 text-[10px] md:text-sm mb-2">✦ {cast.personality}</p>
            )}

            {/* Message */}
            {cast.message && (
              <p className="text-gray-600 text-[10px] md:text-sm leading-tight line-clamp-2 mb-2 md:mb-3">
                {cast.message}
              </p>
            )}

            {/* Button */}
            <Link
              to={`${createPageUrl('CastProfile')}?id=${cast.id}`}
              className="w-full bg-gradient-to-r from-pink-500 to-pink-600 text-white py-3 px-4 rounded-xl text-sm font-bold active:scale-95 md:hover:shadow-lg md:hover:shadow-pink-300 transition-all duration-300 block text-center"
              onClick={(e) => e.stopPropagation()}
            >
              詳細を見る
            </Link>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}