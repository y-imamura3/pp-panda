import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Trophy, Star, Gift, Award, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import BenefitsDisplay from './BenefitsDisplay';

const LEVEL_THRESHOLDS = [0, 1000, 3000, 7000, 15000, 30000, 50000, 100000];
const LEVEL_NAMES = ['新人', 'ファン', '常連', 'サポーター', 'VIP', 'レジェンド', 'マスター', '神推し'];
const LEVEL_COLORS = [
  'from-gray-400 to-gray-500',
  'from-blue-400 to-blue-500',
  'from-green-400 to-green-500',
  'from-purple-400 to-purple-500',
  'from-pink-400 to-pink-500',
  'from-amber-400 to-amber-500',
  'from-red-400 to-red-500',
  'from-gradient-to-r from-yellow-400 via-pink-500 to-purple-600',
];

const BADGES = {
  first_gift: { icon: '🎁', name: '初ギフト', description: '初めてギフトを贈った' },
  first_booking: { icon: '📅', name: '初予約', description: '初めて予約した' },
  supporter_10: { icon: '⭐', name: 'サポーター', description: '10回応援' },
  supporter_50: { icon: '🌟', name: 'スーパーサポーター', description: '50回応援' },
  big_spender: { icon: '💎', name: '大口サポーター', description: '10,000pt以上応援' },
  loyal_fan: { icon: '❤️', name: 'ロイヤルファン', description: '30日連続活動' },
};

export default function FanLevelDisplay({ castId, compact = false }) {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: fanLevel } = useQuery({
    queryKey: ['fanLevel', user?.email, castId],
    queryFn: async () => {
      if (!user) return null;
      const levels = await base44.entities.FanLevel.filter({ user_email: user.email, cast_id: castId });
      return levels[0] || { level: 1, total_points: 0, current_level_points: 0, badges: [] };
    },
    enabled: !!user && !!castId,
  });

  if (!fanLevel || !user) return null;

  const currentLevel = fanLevel.level || 1;
  const nextLevelThreshold = LEVEL_THRESHOLDS[currentLevel] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const currentLevelThreshold = LEVEL_THRESHOLDS[currentLevel - 1] || 0;
  const pointsNeeded = nextLevelThreshold - fanLevel.total_points;
  const progress = ((fanLevel.total_points - currentLevelThreshold) / (nextLevelThreshold - currentLevelThreshold)) * 100;

  if (compact) {
    return (
      <div className="flex items-center gap-2 bg-gradient-to-r from-purple-50 to-pink-50 px-3 py-2 rounded-lg border border-purple-200">
        <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${LEVEL_COLORS[currentLevel - 1]} text-white flex items-center justify-center text-xs font-bold`}>
          Lv{currentLevel}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-gray-800 truncate">{LEVEL_NAMES[currentLevel - 1]}</p>
          <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
            <div className={`bg-gradient-to-r ${LEVEL_COLORS[currentLevel - 1]} h-1.5 rounded-full`} style={{ width: `${Math.min(progress, 100)}%` }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <motion.div
            className={`w-16 h-16 rounded-full bg-gradient-to-br ${LEVEL_COLORS[currentLevel - 1]} text-white flex items-center justify-center text-2xl font-bold shadow-lg`}
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Lv{currentLevel}
          </motion.div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800">{LEVEL_NAMES[currentLevel - 1]}</h3>
            <p className="text-sm text-gray-600">獲得PP：{fanLevel.total_points.toLocaleString()}</p>
          </div>
        </div>
        <Trophy className="w-8 h-8 text-amber-500" />
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-600">次のレベルまで</span>
          <span className="font-bold text-purple-600">{pointsNeeded.toLocaleString()}PP</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <motion.div
            className={`bg-gradient-to-r ${LEVEL_COLORS[currentLevel - 1]} h-3 rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 1 }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-2">※予約は課金なしでOK。ギフトは推し活の応援です</p>
      </div>

      {/* Badges */}
      {fanLevel.badges && fanLevel.badges.length > 0 && (
        <div className="border-t border-purple-200 pt-4">
          <h4 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Award className="w-4 h-4" />
            獲得バッジ
          </h4>
          <div className="flex flex-wrap gap-2">
            {fanLevel.badges.map((badgeId) => {
              const badge = BADGES[badgeId];
              return badge ? (
                <div
                  key={badgeId}
                  className="flex items-center gap-1 bg-white px-3 py-1 rounded-full border border-purple-200 shadow-sm"
                  title={badge.description}
                >
                  <span className="text-lg">{badge.icon}</span>
                  <span className="text-xs font-medium text-gray-700">{badge.name}</span>
                </div>
              ) : null;
            })}
          </div>
        </div>
      )}
      
      {/* Benefits Display */}
      <div className="border-t border-purple-200 pt-4 mt-4">
        <BenefitsDisplay castId={castId} currentLevel={currentLevel} />
      </div>
    </Card>
  );
}

export { LEVEL_THRESHOLDS, LEVEL_NAMES, BADGES };