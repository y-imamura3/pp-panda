import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Lock, Star, Gift, MessageCircle } from 'lucide-react';

export default function ExclusiveContent({ castId, castName }) {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(u => setCurrentUser(u)).catch(() => {});
  }, []);

  const { data: userGifts = [] } = useQuery({
    queryKey: ['userGifts', castId, currentUser?.email],
    queryFn: async () => {
      if (!currentUser) return [];
      return await base44.entities.Gift.filter({
        cast_id: castId,
        from_email: currentUser.email
      });
    },
    enabled: !!currentUser && !!castId,
  });

  const isGiftGiver = userGifts.length > 0;
  const totalGiftPoints = userGifts.reduce((sum, g) => sum + (g.points || 0), 0);

  const exclusiveItems = [
    {
      id: 'message',
      title: 'メッセージ動画',
      description: '癒しボイス/ひとこと動画',
      icon: MessageCircle,
      color: 'from-blue-400 to-blue-500',
      minPoints: 0,
      content: `${castName}からのプライベートメッセージ\n「いつもギフトをありがとう。」`,
    },
    {
      id: 'photoSet',
      title: 'ひとりじめ写真セット',
      description: 'ふだん見せない一面',
      icon: Star,
      color: 'from-pink-400 to-pink-500',
      minPoints: 5000,
      content: 'オフショット・メイキング写真など特別な写真集',
    },
    {
      id: 'diary',
      title: 'プライベートダイアリー',
      description: '裏側の日常',
      icon: Gift,
      color: 'from-purple-400 to-purple-500',
      minPoints: 10000,
      content: '公開していない日々の思い、おすすめスポット',
    },
  ];

  if (!currentUser) {
    return (
      <motion.div
        className="mb-12"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 border border-gray-200 text-center">
          <Lock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">限定コンテンツを見るにはログインしてください</p>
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
      <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl p-8 border-2 border-purple-200 shadow-lg shadow-purple-100">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Lock className="w-6 h-6 text-purple-500" />
            <h2 className="text-2xl font-bold text-gray-800">ギフター限定コンテンツ</h2>
          </div>
          <p className="text-gray-600">
            {isGiftGiver 
              ? `あなたが送ったギフト：${userGifts.length}個 / 合計 ${totalGiftPoints.toLocaleString()} pt` 
              : 'ギフトを送って限定コンテンツをアンロック！'}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {exclusiveItems.map((item, idx) => {
            const IconComponent = item.icon;
            const isUnlocked = isGiftGiver && totalGiftPoints >= item.minPoints;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="relative rounded-xl overflow-hidden h-full">
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-10`} />
                  <div className="relative p-6 bg-white/80 backdrop-blur-sm border border-white/50 h-full flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-lg bg-gradient-to-br ${item.color}`}>
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                      {isUnlocked ? (
                        <span className="text-green-500 text-sm font-bold">✓</span>
                      ) : (
                        <Lock className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                    <h3 className="font-bold text-gray-800 mb-1">{item.title}</h3>
                    <p className="text-xs text-gray-600 mb-4">{item.description}</p>
                    {!isUnlocked && item.minPoints > 0 && (
                      <div className="mt-auto pt-4 border-t border-gray-200">
                        <p className="text-sm font-bold text-purple-600">
                          {item.minPoints.toLocaleString()} PP 必要
                        </p>
                      </div>
                    )}
                    {isUnlocked && (
                      <div className="mt-auto pt-4 border-t border-green-200">
                        <p className="text-xs text-green-600 font-medium bg-green-50 p-2 rounded">
                          {item.content}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}