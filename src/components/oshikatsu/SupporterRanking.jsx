import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp, Target, Sparkles, Gift } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function SupporterRanking({ castId, castName }) {
  const { data: gifts = [] } = useQuery({
    queryKey: ['castGifts', castId],
    queryFn: () => base44.entities.Gift.filter({ cast_id: castId }),
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
  });

  // Calculate supporter rankings (group by user email)
  const { rankings, myRank, myTotal } = React.useMemo(() => {
    const grouped = gifts.reduce((acc, gift) => {
      const email = gift.from_email;
      if (!acc[email]) {
        const userData = users.find(u => u.email === email);
        acc[email] = { 
          email, 
          username: userData?.username || email.substring(0, 3) + '***',
          total: 0, 
          count: 0 
        };
      }
      acc[email].total += gift.points;
      acc[email].count += 1;
      return acc;
    }, {});

    const sorted = Object.values(grouped).sort((a, b) => b.total - a.total);
    const myData = user ? sorted.find(s => s.email === user.email) : null;
    const myRank = myData ? sorted.indexOf(myData) + 1 : null;
    const myTotal = myData?.total || 0;

    return {
      rankings: sorted.slice(0, 10),
      myRank,
      myTotal,
    };
  }, [gifts, user, users]);

  const medalColors = ['from-yellow-400 to-amber-500', 'from-gray-300 to-gray-400', 'from-amber-600 to-orange-700'];

  // 次の特典までの計算（例：5000pt, 10000pt, 20000pt）
  const milestones = [1000, 3000, 5000, 10000, 20000, 50000];
  const nextMilestone = milestones.find(m => m > myTotal);

  return (
    <motion.div
      className="mb-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8 border border-purple-200">
        <div className="flex items-center gap-2 mb-6">
          <Trophy className="w-6 h-6 text-amber-500" />
          <h2 className="text-2xl font-bold text-gray-800">応援ランキング</h2>
        </div>
        <p className="text-gray-600 text-sm mb-6">{castName}を応援してくれている方々</p>

        {/* 自分の応援状況 */}
        {user && myTotal > 0 && (
          <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-5 mb-6 border-2 border-purple-300">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <span className="font-bold text-gray-800">あなたの応援</span>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-purple-600">{myTotal.toLocaleString()} PP</p>
                {myRank && <p className="text-xs text-gray-600">現在 {myRank}位</p>}
              </div>
            </div>
            {nextMilestone && (
              <div className="flex items-center gap-2 text-sm">
                <Target className="w-4 h-4 text-purple-500" />
                <span className="text-gray-700">次の特典まで：</span>
                <span className="font-bold text-purple-600">あと {(nextMilestone - myTotal).toLocaleString()} PP</span>
              </div>
            )}
          </div>
        )}

        {rankings.length === 0 ? (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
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
        ) : (
          <>
            {/* TOP3の特別表示 */}
            {rankings.slice(0, 3).length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  今週のTOP3
                </h3>
                <div className="grid md:grid-cols-3 gap-3 mb-4">
                  {rankings.slice(0, 3).map((supporter, index) => (
                    <motion.div
                      key={supporter.email}
                      className={`p-4 rounded-xl bg-gradient-to-br ${medalColors[index]} text-white text-center shadow-lg`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="text-3xl font-bold mb-1">{index + 1}位</div>
                      <p className="text-sm opacity-90 mb-2">{supporter.username}</p>
                      <p className="text-2xl font-bold">{supporter.total.toLocaleString()} PP</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* 4位以降 */}
            {rankings.slice(3).length > 0 && (
              <div className="space-y-2">
                {rankings.slice(3).map((supporter, index) => (
                  <motion.div
                    key={supporter.email}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/70 border border-gray-200"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: (index + 3) * 0.05 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-sm">
                        {index + 4}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 text-sm">
                          {supporter.username}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-purple-600 text-sm">{supporter.total.toLocaleString()}</span>
                      <span className="text-xs text-gray-500">PP</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}