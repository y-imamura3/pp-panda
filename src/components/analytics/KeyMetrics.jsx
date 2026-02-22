import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Heart, Zap } from 'lucide-react';

const metrics = [
  { label: '売上', key: 'totalEarnings', icon: TrendingUp, color: 'from-green-600 to-emerald-600', suffix: '円' },
  { label: '予約数', key: 'totalBookings', icon: Users, color: 'from-blue-600 to-cyan-600', suffix: '件' },
  { label: 'お気に入り', key: 'totalFavorites', icon: Heart, color: 'from-pink-600 to-rose-600', suffix: '件' },
  { label: '平均評価', key: 'averageRating', icon: Zap, color: 'from-amber-600 to-orange-600', suffix: '⭐' },
];

export default function KeyMetrics({ metrics: data }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, idx) => {
        const Icon = metric.icon;
        const value = data[metric.key];
        const formatted = metric.key === 'totalEarnings' 
          ? value.toLocaleString() 
          : value;

        return (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className={`bg-gradient-to-br ${metric.color} rounded-2xl p-6 border border-gray-700 shadow-xl`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-white/70 text-sm mb-2">{metric.label}</p>
                <div className="flex items-baseline gap-1">
                  <p className="text-4xl font-bold text-white">{formatted}</p>
                  {metric.suffix && <span className="text-lg text-white/70">{metric.suffix}</span>}
                </div>
              </div>
              <div className="bg-white/20 rounded-lg p-3">
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}