import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Gift, Send, Inbox } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

export default function GiftHistory() {
  const [activeTab, setActiveTab] = useState('sent');

  const { data: sentGifts = [] } = useQuery({
    queryKey: ['sentGifts'],
    queryFn: async () => {
      const user = await base44.auth.me();
      if (!user) return [];
      const gifts = await base44.entities.Gift.filter({ from_email: user.email });
      return gifts.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
  });

  const { data: receivedGifts = [], data: allGifts = [] } = useQuery({
    queryKey: ['receivedGifts'],
    queryFn: async () => {
      const user = await base44.auth.me();
      if (!user) return [];
      
      // Get user's casts
      const casts = await base44.entities.Cast.filter({ created_by: user.email });
      const castIds = casts.map(c => c.id);
      
      if (castIds.length === 0) return [];
      
      // Get gifts for those casts
      const allGifts = await Promise.all(
        castIds.map(castId => base44.entities.Gift.filter({ cast_id: castId }))
      ).then(results => results.flat());
      
      return allGifts.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
  });

  const sentStats = React.useMemo(() => {
    const total = sentGifts.reduce((sum, g) => sum + (g.points || 0), 0);
    return { count: sentGifts.length, total };
  }, [sentGifts]);

  const receivedStats = React.useMemo(() => {
    const total = receivedGifts.reduce((sum, g) => sum + (g.points || 0), 0);
    return { count: receivedGifts.length, total };
  }, [receivedGifts]);

  const GiftCard = ({ gift, type = 'sent' }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg border border-pink-100 p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-3 flex-1">
          <div className="text-3xl">{GIFT_ICONS[gift.gift_type] || '🎁'}</div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-800">{GIFT_NAMES[gift.gift_type] || gift.gift_type}</p>
            <p className="text-xs text-gray-500">
              {type === 'sent' ? `送信先: ${gift.cast_id}` : `送信者: ${gift.from_email}`}
            </p>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="font-bold text-pink-600 text-lg">{gift.points}</p>
          <p className="text-xs text-gray-500">pt</p>
        </div>
      </div>
      
      {gift.message && (
        <div className="bg-pink-50 rounded-lg p-3 mb-2 border border-pink-100">
          <p className="text-sm text-gray-700 italic">"{gift.message}"</p>
        </div>
      )}

      {gift.cast_response && (
        <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-100">
          <p className="text-xs font-semibold text-amber-700 mb-1">返信 🐼</p>
          <p className="text-sm text-gray-700">{gift.cast_response}</p>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-2">
        {new Date(gift.created_date).toLocaleDateString('ja-JP')}
      </p>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid md:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-6 border border-pink-200"
        >
          <div className="flex items-center gap-3 mb-3">
            <Send className="w-5 h-5 text-pink-500" />
            <h3 className="font-semibold text-gray-800">送ったギフト</h3>
          </div>
          <p className="text-3xl font-bold text-pink-600 mb-1">{sentStats.count}</p>
          <p className="text-sm text-gray-600">{sentStats.total.toLocaleString()} pt 応援</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200"
        >
          <div className="flex items-center gap-3 mb-3">
            <Inbox className="w-5 h-5 text-purple-500" />
            <h3 className="font-semibold text-gray-800">受け取ったギフト</h3>
          </div>
          <p className="text-3xl font-bold text-purple-600 mb-1">{receivedStats.count}</p>
          <p className="text-sm text-gray-600">{receivedStats.total.toLocaleString()} pt の応援</p>
        </motion.div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="sent">送ったギフト</TabsTrigger>
          <TabsTrigger value="received">受け取ったギフト</TabsTrigger>
        </TabsList>

        {/* Sent Gifts */}
        <TabsContent value="sent" className="space-y-4 mt-6">
          {sentGifts.length === 0 ? (
            <div className="text-center py-8">
              <Gift className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">まだギフトを送っていません</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {sentGifts.map((gift) => (
                <GiftCard key={gift.id} gift={gift} type="sent" />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Received Gifts */}
        <TabsContent value="received" className="space-y-4 mt-6">
          {receivedGifts.length === 0 ? (
            <div className="text-center py-8">
              <Gift className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">まだギフトを受け取っていません</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {receivedGifts.map((gift) => (
                <GiftCard key={gift.id} gift={gift} type="received" />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}