import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Heart, X, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Button } from '@/components/ui/button';

export default function FavoritesList({ userEmail }) {
  const queryClient = useQueryClient();

  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ['favorites', userEmail],
    queryFn: () => base44.entities.Favorite.filter({ user_email: userEmail }),
    enabled: !!userEmail,
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: (favoriteId) => base44.entities.Favorite.delete(favoriteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const favoriteCasts = favorites
    .map(fav => casts.find(c => c.id === fav.cast_id))
    .filter(c => c && c.is_public !== false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-12 h-12 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (favoriteCasts.length === 0) {
    return (
      <motion.div
        className="bg-white rounded-3xl p-12 text-center shadow-lg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Heart className="w-16 h-16 text-pink-200 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">お気に入りはまだありません</h3>
        <p className="text-gray-600 mb-6">気になるパンダを見つけたら、お気に入りに追加しましょう</p>
        <Link to={createPageUrl('Home') + '#cast'}>
          <Button className="bg-gradient-to-r from-pink-400 to-pink-500">
            パンダを探す
          </Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
      {favoriteCasts.map((cast, index) => (
        <motion.div
          key={cast.id}
          className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          {cast.photo_url && (
            <div className="relative h-48 overflow-hidden">
              <img 
                src={cast.photo_url}
                alt={cast.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => {
                  const fav = favorites.find(f => f.cast_id === cast.id);
                  if (fav) removeFavoriteMutation.mutate(fav.id);
                }}
                className="absolute top-3 right-3 p-2 bg-white/90 rounded-full hover:bg-white transition-colors"
              >
                <Heart className="w-5 h-5 text-pink-500 fill-current" />
              </button>
            </div>
          )}
          <div className="p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-1">{cast.name}</h3>
            {cast.personality && (
              <p className="text-sm text-pink-500 mb-3">✦ {cast.personality}</p>
            )}
            <div className="flex gap-2">
              {cast.is_public !== false ? (
                <>
                  <Link to={`${createPageUrl('CastProfile')}?id=${cast.id}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      詳細を見る
                    </Button>
                  </Link>
                  <Link to={`${createPageUrl('Booking')}?cast=${cast.id}`} className="flex-1">
                    <Button className="w-full bg-gradient-to-r from-pink-400 to-pink-500">
                      予約する
                    </Button>
                  </Link>
                </>
              ) : (
                <div className="flex-1 text-center py-2 text-sm text-gray-500">
                  現在お休み中です
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}