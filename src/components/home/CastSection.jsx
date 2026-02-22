import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Star, Calendar, Heart } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import CastFilters from './CastFilters';
import CastCard from './CastCard';
import BookingCTA from './BookingCTA';

export default function CastSection() {
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [user, setUser] = React.useState(null);
  
  React.useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const { data: casts = [], isLoading } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews'],
    queryFn: () => base44.entities.Review.list(),
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.Favorite.filter({ user_email: user.email });
    },
    enabled: !!user,
  });

  const castRatings = useMemo(() => {
    const ratings = {};
    reviews.forEach((review) => {
      if (!ratings[review.cast_id]) {
        ratings[review.cast_id] = { total: 0, count: 0 };
      }
      ratings[review.cast_id].total += review.rating;
      ratings[review.cast_id].count += 1;
    });
    return ratings;
  }, [reviews]);

  const filteredAndSortedCasts = useMemo(() => {
    let filtered = casts.filter(cast => cast.is_public !== false);
    
    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(cast => 
        cast.name?.toLowerCase().includes(query) ||
        cast.nickname?.toLowerCase().includes(query) ||
        cast.personality?.toLowerCase().includes(query) ||
        cast.message?.toLowerCase().includes(query) ||
        cast.panda_characteristics?.toLowerCase().includes(query)
      );
    }
    
    // Tag filter
    if (selectedTags.length > 0) {
      filtered = filtered.filter(cast => 
        cast.tags?.some(tag => selectedTags.includes(tag))
      );
    }
    
    // Favorites filter
    if (showFavoritesOnly && user) {
      const favoriteCastIds = favorites.map(f => f.cast_id);
      filtered = filtered.filter(cast => favoriteCastIds.includes(cast.id));
    }
    
    // Sort
    if (sortBy === 'newest') {
      return filtered.sort((a, b) => (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0));
    }
    
    if (sortBy === 'rating') {
      return filtered.sort((a, b) => {
        const aRating = castRatings[a.id]?.total / castRatings[a.id]?.count || 0;
        const bRating = castRatings[b.id]?.total / castRatings[b.id]?.count || 0;
        return bRating - aRating;
      });
    }
    
    if (sortBy === 'popularity') {
      return filtered.sort((a, b) => {
        const aCount = castRatings[a.id]?.count || 0;
        const bCount = castRatings[b.id]?.count || 0;
        return bCount - aCount;
      });
    }
    
    return filtered;
  }, [casts, sortBy, castRatings, searchQuery, selectedTags, showFavoritesOnly, user, favorites]);

  return (
    <section id="cast" className="py-16 md:py-24 bg-gradient-to-b from-white to-pink-50">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-12 md:mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="text-pink-500 font-semibold tracking-wider text-xs md:text-sm uppercase">パンダたち</span>
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mt-2 md:mt-3 mb-4 md:mb-6">
            会いたいパンダを探す
          </h2>
          <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            ふんわりした体、やわらかい雰囲気、<br className="hidden sm:inline" />
            一緒にいると自然に笑ってしまう空気感。
          </p>
        </motion.div>

        <>
          <CastFilters 
            sortBy={sortBy} 
            onSortChange={setSortBy}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedTags={selectedTags}
            onTagFilter={setSelectedTags}
            showFavoritesOnly={showFavoritesOnly}
            onFavoritesOnly={setShowFavoritesOnly}
          />
          
          {isLoading ? (
            <motion.div 
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-2xl md:rounded-3xl overflow-hidden">
                  <Skeleton className="h-60 md:h-80 w-full" />
                  <div className="p-4 md:p-6">
                    <Skeleton className="h-5 md:h-6 w-24 mb-2" />
                    <Skeleton className="h-3 md:h-4 w-full mb-3" />
                    <Skeleton className="h-4 w-32 mb-4" />
                    <Skeleton className="h-8 md:h-10 w-full" />
                  </div>
                </div>
              ))}
              <div className="col-span-full text-center py-4">
                <p className="text-pink-500 text-sm animate-pulse">読み込み中…パンダ集めてます🐼</p>
              </div>
            </motion.div>
          ) : filteredAndSortedCasts.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
              {filteredAndSortedCasts.map((cast, index) => (
                <CastCard
                  key={cast.id}
                  cast={cast}
                  index={index}
                  averageRating={
                    castRatings[cast.id]
                      ? castRatings[cast.id].total / castRatings[cast.id].count
                      : 0
                  }
                  reviewCount={castRatings[cast.id]?.count || 0}
                />
              ))}
            </div>
          ) : (
            <motion.div 
              className="text-center py-16 px-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="w-24 h-24 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="w-12 h-12 text-pink-300" />
              </div>
              <p className="text-gray-600 text-lg mb-3 font-medium">
                {searchQuery || selectedTags.length > 0 || showFavoritesOnly
                  ? '条件に合うパンダが見つかりませんでした'
                  : 'パンダたちの情報は近日公開予定です'}
              </p>
              {(searchQuery || selectedTags.length > 0 || showFavoritesOnly) ? (
                <>
                  <p className="text-gray-500 text-sm mb-4">条件をゆるめてみてね</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedTags([]);
                      setShowFavoritesOnly(false);
                    }}
                    className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2.5 rounded-full text-sm font-medium active:scale-95 transition-all"
                  >
                    フィルターをクリア
                  </button>
                </>
              ) : (
                <p className="text-pink-500 text-sm">もうすぐ会えます🐼</p>
              )}
            </motion.div>
          )}
        </>
      </div>

      {/* Booking CTA - After Cast Section */}
      <div className="mt-12">
        <BookingCTA />
      </div>
    </section>
  );
}