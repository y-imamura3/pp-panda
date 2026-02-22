import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Gift, TrendingUp, Calendar, MessageSquare, Heart } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function GiftHistoryEnhanced() {
  const [currentUser, setCurrentUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(u => setCurrentUser(u)).catch(() => {});
  }, []);

  const { data: sentGifts = [] } = useQuery({
    queryKey: ['sentGifts', currentUser?.email],
    queryFn: async () => {
      if (!currentUser?.email) return [];
      const gifts = await base44.entities.Gift.filter({ from_email: currentUser.email });
      return gifts.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    enabled: !!currentUser?.email,
  });

  const { data: castList = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: giftTypes = [] } = useQuery({
    queryKey: ['giftTypes'],
    queryFn: () => base44.entities.GiftType.list('order'),
  });

  const stats = useMemo(() => {
    return {
      totalGifts: sentGifts.length,
      totalPoints: sentGifts.reduce((sum, g) => sum + g.points, 0),
      uniqueCasts: new Set(sentGifts.map(g => g.cast_id)).size,
      totalResponses: sentGifts.filter(g => g.cast_response).length,
    };
  }, [sentGifts]);

  const giftsByResponse = useMemo(() => {
    return {
      responded: sentGifts.filter(g => g.cast_response),
      pending: sentGifts.filter(g => !g.cast_response),
    };
  }, [sentGifts]);

  const topCasts = useMemo(() => {
    const castMap = {};
    sentGifts.forEach(gift => {
      if (!castMap[gift.cast_id]) {
        castMap[gift.cast_id] = { count: 0, points: 0 };
      }
      castMap[gift.cast_id].count++;
      castMap[gift.cast_id].points += gift.points;
    });

    return Object.entries(castMap)
      .map(([castId, data]) => ({
        cast: castList.find(c => c.id === castId),
        ...data,
      }))
      .sort((a, b) => b.points - a.points)
      .slice(0, 5);
  }, [sentGifts, castList]);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-4 md:p-6 bg-gradient-to-br from-pink-50 to-pink-100 border-pink-200">
            <p className="text-xs md:text-sm text-gray-600 mb-2">送ったギフト</p>
            <p className="text-2xl md:text-3xl font-bold text-pink-600">{stats.totalGifts}</p>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-4 md:p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <p className="text-xs md:text-sm text-gray-600 mb-2">応援総額</p>
            <p className="text-2xl md:text-3xl font-bold text-purple-600">{stats.totalPoints.toLocaleString()} PP</p>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-4 md:p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <p className="text-xs md:text-sm text-gray-600 mb-2">推しの人数</p>
            <p className="text-2xl md:text-3xl font-bold text-blue-600">{stats.uniqueCasts}</p>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="p-4 md:p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <p className="text-xs md:text-sm text-gray-600 mb-2">返信済み</p>
            <p className="text-2xl md:text-3xl font-bold text-green-600">{stats.totalResponses}</p>
          </Card>
        </motion.div>
      </div>

      {/* Top Casts */}
      {topCasts.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div className="bg-white rounded-2xl p-6 border border-pink-100 shadow-lg">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500" />
              よく応援しているパンダ TOP 5
            </h3>
            <div className="space-y-3">
              {topCasts.map((item, idx) => (
                <div key={item.cast?.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-pink-50 to-white rounded-lg border border-pink-100">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-pink-600">#{idx + 1}</span>
                    <div>
                      <p className="font-semibold text-gray-900">{item.cast?.name || '不明なキャスト'}</p>
                      <p className="text-xs text-gray-600">{item.count}回の応援</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-pink-600">{item.points.toLocaleString()} PP</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Gift History Tabs */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white rounded-xl p-1 shadow-md border border-gray-200 mb-6">
            <TabsTrigger value="all" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-400 data-[state=active]:to-pink-500 data-[state=active]:text-white">
              全て ({stats.totalGifts})
            </TabsTrigger>
            <TabsTrigger value="responded" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-400 data-[state=active]:to-green-500 data-[state=active]:text-white">
              返信済み ({giftsByResponse.responded.length})
            </TabsTrigger>
            <TabsTrigger value="pending" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-400 data-[state=active]:to-amber-500 data-[state=active]:text-white">
              返信待ち ({giftsByResponse.pending.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {sentGifts.length === 0 ? (
              <Card className="p-8 text-center bg-pink-50 border-pink-200">
                <Gift className="w-12 h-12 text-pink-200 mx-auto mb-4" />
                <p className="text-gray-600">まだギフトを送っていません</p>
              </Card>
            ) : (
              sentGifts.map((gift, idx) => <GiftCard key={gift.id} gift={gift} castList={castList} giftTypes={giftTypes} index={idx} />)
            )}
          </TabsContent>

          <TabsContent value="responded" className="space-y-4">
            {giftsByResponse.responded.length === 0 ? (
              <Card className="p-8 text-center bg-green-50 border-green-200">
                <MessageSquare className="w-12 h-12 text-green-200 mx-auto mb-4" />
                <p className="text-gray-600">返信をもらったギフトがまだありません</p>
              </Card>
            ) : (
              giftsByResponse.responded.map((gift, idx) => <GiftCard key={gift.id} gift={gift} castList={castList} giftTypes={giftTypes} index={idx} showResponse />)
            )}
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            {giftsByResponse.pending.length === 0 ? (
              <Card className="p-8 text-center bg-amber-50 border-amber-200">
                <Calendar className="w-12 h-12 text-amber-200 mx-auto mb-4" />
                <p className="text-gray-600">返信待ちのギフトがありません</p>
              </Card>
            ) : (
              giftsByResponse.pending.map((gift, idx) => <GiftCard key={gift.id} gift={gift} castList={castList} giftTypes={giftTypes} index={idx} />)
            )}
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}

function GiftCard({ gift, castList, giftTypes, index, showResponse }) {
  const giftInfo = giftTypes.find(g => g.gift_id === gift.gift_type);
  const cast = castList.find(c => c.id === gift.cast_id);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className={`p-4 md:p-6 border-2 transition-all ${
        gift.cast_response ? 'bg-white border-green-200' : 'bg-pink-50 border-pink-200'
      }`}>
        <div className="flex items-start gap-3 md:gap-4">
          <span className="text-3xl md:text-4xl flex-shrink-0">{giftInfo?.icon}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2 flex-wrap">
              <div>
                <p className="font-bold text-gray-900">{giftInfo?.name}</p>
                <p className="text-sm text-gray-600">{cast?.name || 'キャスト'} へ</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-pink-600">{gift.points} PP</p>
                <p className="text-xs text-gray-500">
                  {new Date(gift.created_date).toLocaleDateString('ja-JP')}
                </p>
              </div>
            </div>

            {gift.message && (
              <div className="bg-white rounded-lg p-3 mb-3 border border-gray-200">
                <p className="text-xs text-gray-600 mb-1 font-semibold">あなたのメッセージ:</p>
                <p className="text-sm text-gray-800 italic">「{gift.message}」</p>
              </div>
            )}

            {(showResponse || gift.cast_response) && gift.cast_response && (
              <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                <p className="text-xs text-green-700 font-semibold mb-1">✓ {cast?.name}からのお返事</p>
                <p className="text-sm text-gray-800 italic">「{gift.cast_response}」</p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}