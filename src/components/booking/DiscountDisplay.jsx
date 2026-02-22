import React from 'react';
import { motion } from 'framer-motion';
import { Tag, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';

export default function DiscountDisplay({ 
  applicableDiscounts = [], 
  originalPrice = 0,
  finalPrice = 0,
  ppPointsUsed = 0 
}) {
  const totalDiscount = originalPrice - finalPrice;
  const hasDiscounts = applicableDiscounts.length > 0 || ppPointsUsed > 0;

  if (!hasDiscounts && originalPrice === finalPrice) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200 shadow-lg mb-6"
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
          <CheckCircle2 className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-green-600" />
            この予約に適用される割引
          </h3>
          <p className="text-sm text-gray-600 mt-1">おめでとうございます！お得に予約できます</p>
        </div>
      </div>

      <div className="space-y-3">
        {/* 割引イベント */}
        {applicableDiscounts.map((discount, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl p-4 border border-green-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Tag className="w-4 h-4 text-green-600" />
                  <p className="font-bold text-gray-800">{discount.event_name}</p>
                </div>
                {discount.user_display_text && (
                  <p className="text-sm text-gray-600 mb-2">{discount.user_display_text}</p>
                )}
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  {discount.discount_type === 'percentage' && (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded">
                      {discount.discount_value}% OFF
                    </span>
                  )}
                  {discount.discount_type === 'fixed' && (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded">
                      {discount.discount_value.toLocaleString()}円 OFF
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">
                  -¥{discount.applied_amount?.toLocaleString() || 0}
                </p>
              </div>
            </div>
          </motion.div>
        ))}

        {/* PPポイント使用 */}
        {ppPointsUsed > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: applicableDiscounts.length * 0.1 }}
            className="bg-white rounded-xl p-4 border border-amber-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">💰</span>
                  <p className="font-bold text-gray-800">PPポイント割引</p>
                </div>
                <p className="text-sm text-gray-600">
                  {ppPointsUsed.toLocaleString()} PPポイント使用
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-amber-600">
                  -¥{ppPointsUsed.toLocaleString()}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* 合計 */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl p-4 text-white">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm opacity-90">元の料金</p>
              <p className="text-lg line-through">¥{originalPrice.toLocaleString()}</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">割引後</p>
              <p className="text-3xl font-bold">¥{finalPrice.toLocaleString()}</p>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-white/30 text-center">
            <p className="text-sm font-semibold">
              合計 ¥{totalDiscount.toLocaleString()} お得！🎉
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}