import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Coins, AlertCircle, Info } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

export default function PPPointsSelector({
  availablePoints = 0,
  bookingPrice = 0,
  maxUsagePercentage = 20,
  onPointsChange
}) {
  const maxUsablePoints = Math.min(
    availablePoints,
    Math.floor(bookingPrice * (maxUsagePercentage / 100))
  );
  
  const [pointsToUse, setPointsToUse] = useState(0);

  useEffect(() => {
    onPointsChange(pointsToUse);
  }, [pointsToUse, onPointsChange]);

  const handleSliderChange = (value) => {
    setPointsToUse(value[0]);
  };

  const handleInputChange = (e) => {
    const value = parseInt(e.target.value) || 0;
    setPointsToUse(Math.min(Math.max(0, value), maxUsablePoints));
  };

  const setQuickAmount = (percentage) => {
    const amount = Math.floor(maxUsablePoints * (percentage / 100));
    setPointsToUse(amount);
  };

  if (availablePoints === 0 || maxUsablePoints === 0) {
    return (
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-gray-600">
              {availablePoints === 0 
                ? 'PPポイント残高がありません' 
                : 'この予約ではPPポイントを使用できません（残高不足）'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border-2 border-amber-200 shadow-lg"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center">
          <Coins className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-800">PPポイントで割引</h3>
          <p className="text-sm text-gray-600">
            残高: {availablePoints.toLocaleString()} pt
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 flex gap-2">
        <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-800">
          予約料金の最大{maxUsagePercentage}%（¥{maxUsablePoints.toLocaleString()}）まで使用できます
        </p>
      </div>

      <div className="space-y-4">
        {/* クイック選択 */}
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setQuickAmount(25)}
            className="flex-1 text-xs"
          >
            25%
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setQuickAmount(50)}
            className="flex-1 text-xs"
          >
            50%
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setQuickAmount(100)}
            className="flex-1 text-xs"
          >
            最大
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPointsToUse(0)}
            className="flex-1 text-xs"
          >
            使わない
          </Button>
        </div>

        {/* スライダー */}
        <div>
          <Slider
            value={[pointsToUse]}
            onValueChange={handleSliderChange}
            max={maxUsablePoints}
            step={100}
            className="mb-3"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>0 pt</span>
            <span>{maxUsablePoints.toLocaleString()} pt</span>
          </div>
        </div>

        {/* 入力欄 */}
        <div>
          <Label className="text-sm">使用ポイント</Label>
          <div className="flex gap-2 items-center mt-1">
            <Input
              type="number"
              value={pointsToUse}
              onChange={handleInputChange}
              min={0}
              max={maxUsablePoints}
              className="flex-1"
            />
            <span className="text-sm text-gray-600 whitespace-nowrap">pt</span>
          </div>
        </div>

        {/* 割引額表示 */}
        {pointsToUse > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-4 border border-amber-300"
          >
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">PPポイント割引</span>
              <span className="text-xl font-bold text-amber-600">
                -¥{pointsToUse.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              残り: {(availablePoints - pointsToUse).toLocaleString()} pt
            </p>
          </motion.div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-amber-200">
        <p className="text-xs text-gray-600">
          <span className="font-semibold">キャンセル時の返還:</span> 使用したPPポイントは全額返還されます（現金返金はありません）
        </p>
      </div>
    </motion.div>
  );
}