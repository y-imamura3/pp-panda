import React from 'react';
import { motion } from 'framer-motion';

export default function CastSummary({ cast }) {
  const getSummaryPoints = () => {
    const points = [];
    
    // 性格・雰囲気から
    if (cast.personality) {
      points.push(cast.personality);
    }
    
    // 距離感から
    if (cast.distance_type) {
      const distanceText = {
        slowly: '距離感は"ゆっくり近づく"タイプ',
        natural: '距離感は"友達っぽく自然"',
        friendly: '距離感は"最初からフレンドリー"'
      }[cast.distance_type];
      points.push(distanceText);
    }
    
    // 初めての方へメッセージの一部抜粋、または固定文言
    if (cast.first_time_message) {
      points.push('初めてでも緊張させません');
    }
    
    return points.slice(0, 3); // 最大3行
  };

  const summaryPoints = getSummaryPoints();

  if (summaryPoints.length === 0) return null;

  return (
    <motion.div
      className="mb-6 bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-4 md:p-6 border border-pink-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="space-y-2">
        {summaryPoints.map((point, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span className="text-pink-500 mt-1">✦</span>
            <p className="text-gray-700 text-sm md:text-base">{point}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}