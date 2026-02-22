import React from 'react';
import { motion } from 'framer-motion';
import { Gift, Zap } from 'lucide-react';

export default function DiscountInfo({ discounts, originalPrice, finalPrice }) {
  if (!discounts || discounts.length === 0) return null;

  const totalDiscount = originalPrice - finalPrice;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-green-900/20 to-emerald-900/20 border border-green-700/50 rounded-xl p-4 space-y-2"
    >
      <div className="flex items-center gap-2 mb-3">
        <Gift className="w-5 h-5 text-green-400" />
        <span className="font-semibold text-green-300">割引が適用されています</span>
      </div>

      <div className="space-y-1 text-sm">
        {discounts.map((discount, idx) => (
          <div key={idx} className="flex justify-between items-center text-green-200">
            <span className="flex items-center gap-2">
              {discount.type === 'repeat' && (
                <>
                  <Zap className="w-4 h-4" />
                  リピート割引
                </>
              )}
              {discount.type === 'early_bird' && (
                <>
                  <Zap className="w-4 h-4" />
                  アーリーバード割引
                </>
              )}
            </span>
            <span className="font-semibold">-¥{discount.amount.toLocaleString()}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-green-700/30 pt-2 mt-2 flex justify-between items-center font-bold text-green-300">
        <span>合計割引</span>
        <span>-¥{totalDiscount.toLocaleString()}</span>
      </div>
    </motion.div>
  );
}