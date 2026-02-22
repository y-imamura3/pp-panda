import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Heart } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';

export default function FavoriteButton({ castId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: isFavorited } = useQuery({
    queryKey: ['favorite', castId, user?.email],
    queryFn: async () => {
      if (!user) return false;
      const favorites = await base44.entities.Favorite.filter({
        cast_id: castId,
        user_email: user.email
      });
      return favorites.length > 0;
    },
    enabled: !!user,
  });

  const addFavoriteMutation = useMutation({
    mutationFn: () => base44.entities.Favorite.create({
      cast_id: castId,
      user_email: user.email
    })
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: async () => {
      const favorites = await base44.entities.Favorite.filter({
        cast_id: castId,
        user_email: user.email
      });
      if (favorites.length > 0) {
        await base44.entities.Favorite.delete(favorites[0].id);
      }
    }
  });

  const handleToggleFavorite = () => {
    if (isFavorited) {
      removeFavoriteMutation.mutate();
    } else {
      addFavoriteMutation.mutate();
    }
  };

  if (!user) {
    return (
      <button
        onClick={() => base44.auth.redirectToLogin()}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 text-gray-600 rounded-2xl hover:bg-gray-200 transition-colors"
      >
        <span className="text-xl">💖</span>
        ログインしてお気に入りに追加
      </button>
    );
  }

  return (
    <button
      onClick={handleToggleFavorite}
      disabled={addFavoriteMutation.isPending || removeFavoriteMutation.isPending}
      className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-medium transition-all ${
        isFavorited
          ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white shadow-lg shadow-pink-200 hover:shadow-xl hover:shadow-pink-300 hover:scale-105'
          : 'bg-white border-2 border-pink-300 text-pink-600 hover:bg-pink-50 hover:border-pink-400'
      }`}
    >
      <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
      {isFavorited ? 'お気に入り済み ✨' : 'お気に入りに追加 💖'}
    </button>
  );
}