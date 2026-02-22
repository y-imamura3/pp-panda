import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Repeat2, Calendar } from 'lucide-react';
import { Label } from '@/components/ui/label';

const FREQUENCY_OPTIONS = [
  { value: 'once', label: '1回のみ', icon: '📅' },
  { value: 'weekly', label: '毎週', icon: '📆' },
  { value: 'biweekly', label: '隔週', icon: '📋' },
  { value: 'monthly', label: '毎月', icon: '📊' },
];

export default function RecurringBookingOptions({ 
  onFrequencyChange, 
  onEndDateChange, 
  isRecurringEnabled = true,
  selectedFrequency = 'once',
  selectedEndDate = '',
  bookingPatterns = [] // 価格プランから渡される予約パターン
}) {
  const [frequency, setFrequency] = useState(selectedFrequency);
  const [endDate, setEndDate] = useState(selectedEndDate);

  const handleFrequencyChange = (value) => {
    setFrequency(value);
    onFrequencyChange(value);
    
    // Reset end date if switching back to once
    if (value === 'once') {
      setEndDate('');
      onEndDateChange('');
    }
  };

  const handleEndDateChange = (value) => {
    setEndDate(value);
    onEndDateChange(value);
  };

  const minEndDate = new Date();
  minEndDate.setDate(minEndDate.getDate() + 7);
  const minEndDateStr = minEndDate.toISOString().split('T')[0];

  // 価格プランに予約パターンが設定されている場合はそれを使用
  const displayOptions = bookingPatterns.length > 0
    ? bookingPatterns.map(pattern => ({
        value: pattern.frequency,
        label: pattern.pattern_name,
        icon: FREQUENCY_OPTIONS.find(opt => opt.value === pattern.frequency)?.icon || '📅',
        discount: pattern.discount_percentage || 0,
        recommended: pattern.recommended
      }))
    : FREQUENCY_OPTIONS;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="flex items-center gap-2 mb-2">
        <Repeat2 className="w-5 h-5 text-pink-600" />
        <h3 className="font-bold text-gray-800">予約パターン</h3>
      </div>

      {!isRecurringEnabled && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            このキャストは定期予約を受け付けていません
          </p>
        </div>
      )}

      {bookingPatterns.length > 0 && (
        <div className="p-3 bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-lg">
          <p className="text-xs text-gray-700 font-medium">
            💡 このプラン専用の予約パターンから選べます
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {displayOptions.map((option) => {
          const isDisabled = option.value !== 'once' && !isRecurringEnabled;
          return (
            <motion.button
              key={option.value}
              onClick={() => !isDisabled && handleFrequencyChange(option.value)}
              disabled={isDisabled}
              whileHover={!isDisabled ? { scale: 1.02 } : {}}
              whileTap={!isDisabled ? { scale: 0.98 } : {}}
              className={`p-3 rounded-lg border-2 transition-all text-center relative ${
                frequency === option.value && !isDisabled
                  ? 'bg-gradient-to-br from-pink-400 to-pink-500 text-white border-pink-400 shadow-lg'
                  : isDisabled
                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-50'
                  : option.recommended
                  ? 'bg-gradient-to-br from-purple-50 to-pink-50 text-gray-800 border-pink-300 hover:border-pink-400'
                  : 'bg-white text-gray-800 border-gray-300 hover:border-pink-300'
              }`}
            >
              {option.recommended && (
                <div className="absolute -top-2 -right-2 bg-gradient-to-r from-orange-400 to-pink-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow">
                  おすすめ
                </div>
              )}
              <div className="text-2xl mb-1">{option.icon}</div>
              <p className="text-xs md:text-sm font-semibold">{option.label}</p>
              {option.discount > 0 && (
                <p className="text-[10px] text-pink-600 font-bold mt-1">
                  {frequency === option.value ? `割引 ${option.discount}%` : `+${option.discount}% OFF`}
                </p>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* End Date Selector */}
      {frequency !== 'once' && isRecurringEnabled && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-pink-200"
        >
          <Label className="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-3">
            <Calendar className="w-4 h-4" />
            いつまで続ける?
          </Label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => handleEndDateChange(e.target.value)}
            min={minEndDateStr}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
          />
          <p className="text-xs text-gray-600 mt-2">
            {frequency === 'weekly' && '毎週' + new Date(endDate || minEndDateStr).toLocaleDateString('ja-JP') + 'まで'}
            {frequency === 'biweekly' && '隔週で' + new Date(endDate || minEndDateStr).toLocaleDateString('ja-JP') + 'まで'}
            {frequency === 'monthly' && '毎月' + new Date(endDate || minEndDateStr).toLocaleDateString('ja-JP') + 'まで'}
          </p>
        </motion.div>
      )}

      {/* Info */}
      {frequency !== 'once' && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900">
          <p className="font-semibold mb-1">✓ 定期予約について</p>
          <ul className="space-y-1 ml-2">
            <li>• 毎回同じ日時・コース・金額で予約されます</li>
            <li>• キャンセルは1回分ずつ対応可能です</li>
            <li>• 割引が適用される場合があります</li>
          </ul>
        </div>
      )}
    </motion.div>
  );
}