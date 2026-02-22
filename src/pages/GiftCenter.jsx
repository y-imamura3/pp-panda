import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Heart, Gift, ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import GiftSelector from '../components/oshikatsu/GiftSelector';

export default function GiftCenter() {
  const [selectedCast, setSelectedCast] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(u => setCurrentUser(u)).catch(() => {});
  }, []);

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites', currentUser?.email],
    queryFn: () => base44.entities.Favorite.filter({ user_email: currentUser?.email }),
    enabled: !!currentUser?.email,
  });

  const { data: ppPoint } = useQuery({
    queryKey: ['pppoint', currentUser?.email],
    queryFn: () => base44.entities.PPPoint.filter({ user_email: currentUser?.email }).then(r => r[0]),
    enabled: !!currentUser?.email,
  });

  const favoriteCastIds = favorites.map(f => f.cast_id);
  
  const filteredCasts = casts.filter(cast => {
    const matchesSearch = cast.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (cast.nickname && cast.nickname.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSearch;
  });

  const favoriteCasts = filteredCasts.filter(c => favoriteCastIds.includes(c.id));
  const otherCasts = filteredCasts.filter(c => !favoriteCastIds.includes(c.id));

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">ログインが必要です</p>
          <Button 
            className="bg-gradient-to-r from-pink-400 to-pink-500"
            onClick={() => base44.auth.redirectToLogin(createPageUrl('GiftCenter'))}
          >
            ログイン
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-lg shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link to={createPageUrl('Home')} className="inline-block mb-4">
            <img 
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/2a2d136a6_2026-02-0121135.png"
              alt="ぽっちゃりパンダ"
              className="h-12 w-auto"
            />
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        {/* Hero */}
        <motion.div 
          className="text-center max-w-2xl mx-auto mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            応援ギフトセンター
          </h1>
          <p className="text-gray-600 text-lg">
            推しパンダを選んで、ギフトで応援しよう
          </p>
          
          {/* PP Balance Card */}
          <div className="mt-8 bg-gradient-to-br from-pink-100 to-pink-50 rounded-2xl p-6 border border-pink-200">
            <p className="text-sm text-gray-600 mb-2">現在のポイント残高</p>
            <p className="text-4xl font-bold text-pink-600">
              {ppPoint?.balance?.toLocaleString() || '0'} PP
            </p>
            <p className="text-xs text-gray-500 mt-3">ギフト送信で推しパンダを応援</p>
          </div>
        </motion.div>

        {/* Search */}
        <motion.div 
          className="max-w-2xl mx-auto mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="キャスト名で検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 py-3 rounded-xl"
            />
          </div>
        </motion.div>

        {/* Favorites Section */}
        {favoriteCasts.length > 0 && (
          <motion.div 
            className="mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-6">
              <Heart className="w-6 h-6 text-red-500 fill-red-500" />
              <h2 className="text-2xl font-bold text-gray-900">推しパンダ</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favoriteCasts.map((cast) => (
                <motion.div
                  key={cast.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => setSelectedCast(cast)}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all cursor-pointer hover:-translate-y-1 border-2 border-red-200"
                >
                  <div className="relative h-48 bg-gradient-to-br from-pink-200 to-pink-300">
                    {cast.photo_url ? (
                      <img src={cast.photo_url} alt={cast.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl">💖</div>
                    )}
                    <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                      <Heart className="w-3 h-3 fill-current" />
                      推し
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-900">{cast.name}</h3>
                    {cast.nickname && <p className="text-sm text-gray-600 italic">（{cast.nickname}）</p>}
                    <p className="text-xs text-gray-500 mt-2">{cast.personality || 'パンダ'}</p>
                    <Button className="w-full mt-4 bg-gradient-to-r from-pink-400 to-pink-500 text-white flex items-center justify-center gap-2 hover:shadow-lg">
                      <Gift className="w-4 h-4" />
                      ギフトを送る
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* All Casts Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-2 mb-6">
            <span className="text-2xl">🐼</span>
            <h2 className="text-2xl font-bold text-gray-900">
              {searchQuery ? 'デフォルト結果' : '全パンダ'}
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(searchQuery ? filteredCasts : otherCasts).map((cast) => (
              <motion.div
                key={cast.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedCast(cast)}
                className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1 border border-gray-200"
              >
                <div className="relative h-40 bg-gradient-to-br from-gray-200 to-gray-300">
                  {cast.photo_url ? (
                    <img src={cast.photo_url} alt={cast.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">🐼</div>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-gray-900 text-sm">{cast.name}</h3>
                  {cast.nickname && <p className="text-xs text-gray-600 italic">（{cast.nickname}）</p>}
                  <Button size="sm" className="w-full mt-3 bg-pink-100 text-pink-600 hover:bg-pink-200 flex items-center justify-center gap-1">
                    <Gift className="w-3 h-3" />
                    送る
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Gift Selector Modal */}
      {selectedCast && (
        <GiftSelector
          castId={selectedCast.id}
          ppBalance={ppPoint?.balance || 0}
          onSendGift={() => setSelectedCast(null)}
          onClose={() => setSelectedCast(null)}
          castName={selectedCast.name}
        />
      )}
    </div>
  );
}