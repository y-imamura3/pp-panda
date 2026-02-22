import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Gift, TrendingUp, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

const GIFT_ICONS = {
  bamboo: '🍃',
  tea: '☕',
  dango: '🍡',
  flower: '🌸',
  charm: '✨',
  wholehearted: '🐼',
  national: '🎎'
};

const GIFT_NAMES = {
  bamboo: '笹の差し入れ',
  tea: 'ほっと一息',
  dango: 'おだんごタイム',
  flower: 'お花の気持ち',
  charm: '縁起',
  wholehearted: 'まるごと応援',
  national: '大切'
};

export default function TopSupporters({ castId, castName }) {
  const { data: gifts = [] } = useQuery({
    queryKey: ['topSupporters', castId],
    queryFn: async () => {
      const allGifts = await base44.entities.Gift.filter({ cast_id: castId });
      return allGifts.sort((a, b) => 
        new Date(b.created_date) - new Date(a.created_date)
      );
    },
    enabled: !!castId,
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
  });

  const supporterStats = React.useMemo(() => {
    const stats = {};
    gifts.forEach(gift => {
      if (!stats[gift.from_email]) {
        const userData = users.find(u => u.email === gift.from_email);
        stats[gift.from_email] = { 
          email: gift.from_email,
          username: userData?.username || gift.from_email.split('@')[0],
          count: 0, 
          totalPoints: 0, 
          lastGiftDate: null 
        };
      }
      stats[gift.from_email].count += 1;
      stats[gift.from_email].totalPoints += gift.points || 0;
      stats[gift.from_email].lastGiftDate = gift.created_date;
    });
    
    return Object.values(stats).sort((a, b) => b.totalPoints - a.totalPoints);
  }, [gifts, users]);

  const recentGifts = gifts.slice(0, 10);
  const topThree = supporterStats.slice(0, 3);

  if (gifts.length === 0) {
    return (
      <motion.div
        className="mb-12"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <div className="bg-gradient-to-br from-pink-50 to-white rounded-2xl p-8 border border-pink-100 text-center">
          <Gift className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-medium mb-2">まだ応援が届いてません。</p>
          <p className="text-sm text-gray-500 mb-6">最初の"肉球"くれたら喜びます🐾</p>
          <Link
            to={`${createPageUrl('GiftShop')}?cast=${castId}`}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-3 rounded-full font-bold text-sm transition-all"
          >
            <Gift className="w-4 h-4" />
            肉球スタンプ（300PP）を贈る
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="mb-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="bg-gradient-to-br from-white to-pink-50 rounded-2xl md:rounded-3xl p-6 md:p-8 border-2 border-pink-200 shadow-xl shadow-pink-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <span>🏆</span> 応援ランキング
          </h2>
          <div className="text-right">
            <p className="text-xs text-gray-500">Total</p>
            <p className="text-xl font-bold text-pink-600">{gifts.length}</p>
          </div>
        </div>

        {/* Top 3 Supporters - Enhanced */}
        {topThree.length > 0 && (
          <div className="mb-8 pb-8 border-b-2 border-pink-200">
            <h3 className="text-sm font-semibold text-pink-600 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> トップ3応援者
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {topThree.map((supporter, idx) => {
                const medals = ['🥇', '🥈', '🥉'];
                const gradients = [
                  'from-yellow-100 via-amber-50 to-yellow-50 border-yellow-400',
                  'from-gray-100 via-slate-50 to-gray-50 border-gray-400',
                  'from-orange-100 via-amber-50 to-orange-50 border-orange-400'
                ];
                
                return (
                  <motion.div
                    key={supporter.email}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className={`relative p-6 rounded-2xl border-2 bg-gradient-to-br ${gradients[idx]} shadow-lg hover:shadow-xl transition-all`}
                  >
                    <div className="absolute -top-3 -right-3 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-pink-200">
                      <span className="text-2xl">{medals[idx]}</span>
                    </div>
                    
                    <div className="text-center">
                      <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 flex items-center justify-center text-white text-xl font-bold shadow-md">
                        {supporter.username[0].toUpperCase()}
                      </div>
                      <p className="font-semibold text-gray-800 mb-2 truncate text-sm">
                        {supporter.username}
                      </p>
                      <div className="bg-white/70 rounded-lg py-2 px-3 mb-2">
                        <p className="text-2xl md:text-3xl font-bold text-pink-600">{supporter.totalPoints.toLocaleString()}</p>
                        <p className="text-xs text-gray-600">応援度</p>
                      </div>
                      <p className="text-xs text-gray-600">{supporter.count} 回応援</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent Gifts - Enhanced */}
        <div>
          <h3 className="text-sm font-semibold text-pink-600 mb-4 flex items-center gap-2">
            <Gift className="w-4 h-4" /> 最近の応援
          </h3>
          <div className="space-y-3">
            {recentGifts.map((gift, idx) => (
              <motion.div
                key={gift.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-xl p-4 flex items-start gap-3 hover:shadow-md transition-shadow border border-pink-100"
              >
                <div className="text-3xl flex-shrink-0">
                  {GIFT_ICONS[gift.gift_type] || '🎁'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 mb-1 text-sm">
                    {users.find(u => u.email === gift.from_email)?.username || gift.from_email.split('@')[0]}
                  </p>
                  <p className="text-xs text-gray-600 mb-1">
                    {GIFT_NAMES[gift.gift_type] || gift.gift_type}
                  </p>
                  {gift.message && (
                    <div className="bg-pink-50 rounded-lg p-2 mt-2 border border-pink-100">
                      <p className="text-xs text-gray-700 italic">"{gift.message}"</p>
                    </div>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-pink-600 text-lg">{gift.points.toLocaleString()}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(gift.created_date).toLocaleDateString('ja-JP', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}