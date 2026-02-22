import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Check, ChevronDown, ChevronUp } from 'lucide-react';

export default function PlanCard({ plan, isSelected, onSelect }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.button
      onClick={() => onSelect(plan.id)}
      className={`relative w-full text-left p-4 md:p-5 rounded-2xl border-2 transition-all ${
        isSelected
          ? 'border-pink-500 bg-pink-50 shadow-lg'
          : 'border-gray-200 hover:border-pink-200 hover:shadow-sm'
      }`}
      whileHover={{ scale: isSelected ? 1 : 1.01 }}
    >
      {/* Selection Checkmark - Top Right */}
      {isSelected && (
        <div className="absolute top-3 right-3 w-7 h-7 bg-pink-500 rounded-full flex items-center justify-center">
          <Check className="w-4 h-4 text-white" />
        </div>
      )}

      {/* Selection Badge */}
      {isSelected && (
        <div className="absolute top-3 left-3 bg-pink-500 text-white text-xs font-bold px-3 py-1 rounded-full">
          ✓ 選択中
        </div>
      )}

      {/* Header */}
      <div className={`flex items-start justify-between ${isSelected ? 'mt-6' : 'mb-2'}`}>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-lg md:text-xl text-gray-800">{plan.plan_name}</h3>
            {plan.is_popular && !isSelected && (
              <span className="bg-gradient-to-r from-amber-400 to-orange-400 text-white px-2 py-0.5 rounded-full text-xs font-medium">
                人気
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <Clock className="w-3.5 h-3.5" />
            {plan.duration}分
          </div>
        </div>

        {/* Price */}
        <div className="text-right ml-3 flex-shrink-0">
          <p className="text-2xl md:text-3xl font-bold text-pink-600">¥{plan.price.toLocaleString()}</p>
        </div>
      </div>

      {/* Short Description - Always Visible */}
      {plan.description && (
        <div className="mt-3">
          <p className="text-gray-700 text-sm leading-relaxed line-clamp-2">{plan.description}</p>
        </div>
      )}

      {/* Expandable Details */}
      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 pt-4 border-t border-pink-100 space-y-3"
        >
          <div className="space-y-2 text-sm text-gray-700">
            <div className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
              <span>{plan.duration}分間、パンダとゆっくり過ごせます</span>
            </div>
            <div className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
              <span>特別なご要望があればお聞かせください</span>
            </div>
            {plan.early_bird_discount_percentage > 0 && (
              <div className="flex items-start gap-2 bg-green-50 rounded-lg p-2 mt-2">
                <span className="text-green-700">💚</span>
                <span className="text-green-800 text-xs font-medium">
                  朝8時まで予約で{plan.early_bird_discount_percentage}%割引が自動適用されます
                </span>
              </div>
            )}
            {plan.repeat_discount_percentage > 0 && (
              <div className="flex items-start gap-2 bg-blue-50 rounded-lg p-2 mt-2">
                <span className="text-blue-700">💙</span>
                <span className="text-blue-800 text-xs font-medium">
                  2回目以降は{plan.repeat_discount_percentage}%割引が適用されます
                </span>
              </div>
            )}
          </div>

          {/* What to Expect */}
          <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-lg p-3 border border-pink-200">
            <p className="text-xs text-pink-600 font-semibold mb-2">🎋 このコースはこんな感じ</p>
            <p className="text-xs text-gray-700 leading-relaxed">
              お店でゆっくりお話しながら過ごします。パンダのおすすめの時間帯や、その日の気分をお聞かせください。
            </p>
          </div>
        </motion.div>
      )}

      {/* See Details Toggle */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded(!isExpanded);
        }}
        className="w-full flex items-center justify-center gap-1 text-xs text-pink-600 font-medium mt-3 pt-3 border-t border-pink-100/50 hover:text-pink-700"
      >
        <span>{isExpanded ? '閉じる' : '詳しく見る'}</span>
        {isExpanded ? (
          <ChevronUp className="w-3.5 h-3.5" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5" />
        )}
      </button>
    </motion.button>
  );
}