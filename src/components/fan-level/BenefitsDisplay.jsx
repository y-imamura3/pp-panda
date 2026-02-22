import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Lock, Trophy, Calendar, MessageCircle, Percent, Star, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';

const BENEFIT_ICONS = {
  badge: Trophy,
  priority_booking: Calendar,
  qa_session: MessageCircle,
  exclusive_content: Lock,
  discount: Percent,
  custom: Star,
};

const BADGE_COLORS = {
  purple: 'from-purple-400 to-purple-600',
  pink: 'from-pink-400 to-pink-600',
  gold: 'from-yellow-400 to-amber-500',
  blue: 'from-blue-400 to-cyan-500',
};

export default function BenefitsDisplay({ castId, currentLevel = 1 }) {
  const { data: benefits = [] } = useQuery({
    queryKey: ['levelBenefits', castId],
    queryFn: () => base44.entities.LevelBenefit.filter({ cast_id: castId }),
  });

  const unlockedBenefits = benefits.filter(b => b.required_level <= currentLevel && b.is_active);
  const lockedBenefits = benefits.filter(b => b.required_level > currentLevel && b.is_active);

  if (benefits.length === 0) return null;

  return (
    <div className="space-y-6">
      {/* Unlocked Benefits */}
      {unlockedBenefits.length > 0 && (
        <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            解放済みの特典
          </h3>
          <div className="space-y-3">
            {unlockedBenefits.map((benefit) => {
              const Icon = BENEFIT_ICONS[benefit.benefit_type] || Star;
              return (
                <motion.div
                  key={benefit.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3 p-3 bg-white rounded-lg border border-green-200"
                >
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-400 to-emerald-500 text-white flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-gray-800">{benefit.title}</h4>
                      {benefit.benefit_type === 'badge' && (
                        <span className={`inline-block px-2 py-0.5 rounded-full bg-gradient-to-r ${BADGE_COLORS[benefit.badge_color || 'purple']} text-white text-xs font-bold`}>
                          {benefit.badge_icon} バッジ
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{benefit.description}</p>
                    {benefit.benefit_type === 'discount' && (
                      <p className="text-xs text-green-600 font-bold mt-1">
                        {benefit.discount_percentage}% OFF
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Locked Benefits */}
      {lockedBenefits.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Lock className="w-5 h-5 text-gray-400" />
            これから解放される特典
          </h3>
          <div className="space-y-3">
            {lockedBenefits.map((benefit) => {
              const Icon = BENEFIT_ICONS[benefit.benefit_type] || Star;
              return (
                <motion.div
                  key={benefit.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 opacity-60"
                >
                  <div className="w-10 h-10 rounded-lg bg-gray-300 text-white flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-gray-700">{benefit.title}</h4>
                      <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-bold">
                        Lv.{benefit.required_level}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{benefit.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}