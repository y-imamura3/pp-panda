import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Heart, Gift, Zap, Plus, ChevronRight, Coins } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import PPPointCharger from './PPPointCharger';
import PPPointHistory from '../profile/PPPointHistory';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function PandaDiary() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showCharger, setShowCharger] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(u => setCurrentUser(u)).catch(() => {});
  }, []);

  const userEmail = currentUser?.email;

  const { data: ppPoint } = useQuery({
    queryKey: ['pppoint', userEmail],
    queryFn: () => base44.entities.PPPoint.filter({ user_email: userEmail }).then(r => r[0]),
    enabled: !!userEmail,
  });

  const { data: gifts = [] } = useQuery({
    queryKey: ['gifts', userEmail],
    queryFn: () => base44.entities.Gift.filter({ from_email: userEmail }, '-created_date', 100),
    enabled: !!userEmail,
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites', userEmail],
    queryFn: () => base44.entities.Favorite.filter({ user_email: userEmail }),
    enabled: !!userEmail,
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: giftTypes = [] } = useQuery({
    queryKey: ['giftTypes'],
    queryFn: () => base44.entities.GiftType.list('order'),
  });

  const favoriteCasts = casts.filter(c => favorites.some(f => f.cast_id === c.id));
  const totalGifted = gifts.reduce((sum, g) => sum + g.points, 0);
  const uniqueCasts = new Set(gifts.map(g => g.cast_id)).size;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <span>📔</span>
          パンダ手帳
        </h2>
        <Button
          onClick={() => setShowCharger(true)}
          className="bg-gradient-to-r from-pink-400 to-pink-500 text-white flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          PPチャージ
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6 bg-gradient-to-br from-pink-50 to-pink-100 border-pink-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">PP残高</p>
                <p className="text-4xl font-bold text-pink-600">{ppPoint?.balance || 0}</p>
                <p className="text-xs text-gray-500 mt-1">PP</p>
              </div>
              <Zap className="w-12 h-12 text-pink-300" />
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">累計応援額</p>
                <p className="text-4xl font-bold text-purple-600">¥{totalGifted.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">ギフト総額</p>
              </div>
              <Gift className="w-12 h-12 text-purple-300" />
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">推しパンダ数</p>
                <p className="text-4xl font-bold text-red-600">{favoriteCasts.length}</p>
                <p className="text-xs text-gray-500 mt-1">応援中</p>
              </div>
              <Heart className="w-12 h-12 text-red-300" />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 md:gap-4 border-b border-gray-200 overflow-x-auto">
        {[
          { id: 'overview', label: '概要', icon: '📊' },
          { id: 'favorites', label: '推しパンダ', icon: '❤️' },
          { id: 'history', label: 'ギフト履歴', icon: '🎁' },
          { id: 'points', label: 'ポイント履歴', icon: '💰' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-3 px-3 md:px-4 font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-pink-500 text-pink-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <Card className="p-6 bg-white border-gray-200">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span>💡</span>
                やさしい推し活について
              </h3>
              <div className="space-y-3 text-sm text-gray-700">
                <p>✨ PPは「応援チャージ」で追加できます</p>
                <p>🎁 ギフトを送ってパンダに応援を届けましょう</p>
                <p>💬 パンダからのお礼メッセージを待つ楽しさ</p>
                <p>❤️ 推しパンダを登録して新着情報をいち早くゲット</p>
              </div>
            </Card>
          </motion.div>
        )}

        {activeTab === 'favorites' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {favoriteCasts.length === 0 ? (
              <Card className="p-8 text-center bg-pink-50 border-pink-200">
                <Heart className="w-12 h-12 text-pink-200 mx-auto mb-4" />
                <p className="text-gray-600">推しパンダはまだいません</p>
                <Link to={createPageUrl('Home')}>
                  <Button className="mt-4 bg-gradient-to-r from-pink-400 to-pink-500 text-white">
                    パンダを探す
                  </Button>
                </Link>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {favoriteCasts.map((cast) => (
                  <motion.div key={cast.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Card className="p-4 hover:shadow-lg transition-shadow">
                      <div className="flex items-start gap-4">
                        {cast.photo_url && (
                          <img
                            src={cast.photo_url}
                            alt={cast.name}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-gray-800">{cast.name}</h4>
                          <p className="text-sm text-gray-600">{cast.nickname || '｜'}</p>
                          <Link
                            to={`${createPageUrl('CastProfile')}?id=${cast.id}`}
                            className="text-xs text-pink-600 hover:text-pink-700 mt-2 inline-flex items-center gap-1"
                          >
                            詳細を見る
                            <ChevronRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'history' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {gifts.length === 0 ? (
              <Card className="p-8 text-center bg-pink-50 border-pink-200">
                <Gift className="w-12 h-12 text-pink-200 mx-auto mb-4" />
                <p className="text-gray-600">ギフトをまだ送っていません</p>
                <p className="text-sm text-gray-500 mt-2">パンダに会った後、ギフトを送ってお礼を伝えましょう</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {gifts.map((gift) => {
                  const giftInfo = giftTypes.find(g => g.gift_id === gift.gift_type);
                  const cast = casts.find(c => c.id === gift.cast_id);
                  return (
                    <motion.div key={gift.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                      <Card className="p-4 hover:bg-pink-50 transition-colors">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <span className="text-2xl">{giftInfo?.icon}</span>
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-800">{giftInfo?.name}</p>
                              <p className="text-sm text-gray-600">{cast?.name || 'パンダ'} へ</p>
                              {gift.message && (
                                <p className="text-xs text-gray-500 italic mt-1">「{gift.message}」</p>
                              )}
                              {gift.cast_response && (
                                <p className="text-xs text-pink-600 mt-2">💬 パンダからお返事が届きました！</p>
                              )}
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-bold text-pink-600">{gift.points} PP</p>
                            <p className="text-xs text-gray-500">{new Date(gift.created_date).toLocaleDateString('ja-JP')}</p>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'points' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <PPPointHistory userEmail={userEmail} />
          </motion.div>
        )}
      </div>

      {/* Charger Modal */}
      {showCharger && (
        <PPPointCharger
          onClose={() => setShowCharger(false)}
          onChargeSuccess={() => {
            setShowCharger(false);
            // Refresh balance
          }}
        />
      )}
    </div>
  );
}