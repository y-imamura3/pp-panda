import React from 'react';
import { motion } from 'framer-motion';
import { Clock, AlertCircle } from 'lucide-react';

export default function TimeSlotGrid({
  timeSlots = [],
  selectedTime,
  onTimeSelect,
  showDiscountHint = false,
  earlyBirdEndTime = '08:00'
}) {
  if (timeSlots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <AlertCircle className="w-8 h-8 text-gray-400 mb-3" />
        <p className="text-gray-600 font-medium">この日付の時間帯がありません</p>
        <p className="text-xs text-gray-500 mt-1">別の日付をお選びください</p>
      </div>
    );
  }

  const isEarlyBirdTime = (time) => {
    const [hours] = time.split(':');
    const [earlyHours] = earlyBirdEndTime.split(':');
    return parseInt(hours) < parseInt(earlyHours);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Clock className="w-5 h-5 text-pink-500" />
        <h3 className="text-lg font-bold text-gray-800">ご希望の開始時刻</h3>
      </div>

      {/* Time Slot Grid */}
      <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
        {timeSlots.map((time, idx) => {
          const isEarlyBird = isEarlyBirdTime(time);
          const isSelected = selectedTime === time;

          return (
            <motion.button
              key={time}
              onClick={() => onTimeSelect(time)}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.03 }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              className={`p-3 rounded-lg font-semibold text-sm transition-all relative ${
                isSelected
                  ? 'bg-gradient-to-br from-pink-400 to-pink-500 text-white shadow-lg shadow-pink-300'
                  : isEarlyBird
                  ? 'bg-green-100 text-green-800 hover:bg-green-200 border-2 border-green-300 cursor-pointer'
                  : 'bg-gray-100 text-gray-800 hover:bg-pink-50 border-2 border-gray-200 cursor-pointer'
              }`}
            >
              {time}
              {isEarlyBird && !isSelected && (
                <span className="absolute -top-2 -right-1 text-[10px] bg-green-500 text-white px-1.5 py-0.5 rounded-full font-bold">
                  割
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Help Text */}
      <div className="bg-blue-50 rounded-xl p-3 border border-blue-200 flex items-start gap-3">
        <div className="text-lg pt-0.5">💡</div>
        <div className="text-xs text-blue-900 flex-1">
          <p className="font-semibold mb-1">時間帯の選び方</p>
          <p className="mb-2">
            緑色の時間帯は <span className="font-bold">朝割引対象</span> です。
            割引が自動的に適用されます。
          </p>
          {showDiscountHint && (
            <p className="text-blue-800">
              このコースは朝8時までのご予約で割引が適用されます。
            </p>
          )}
        </div>
      </div>

      {/* Selected Time Summary */}
      {selectedTime && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-pink-50 rounded-xl p-4 border-2 border-pink-200"
        >
          <p className="text-sm text-gray-800">
            <span className="font-bold">選択時刻:</span>
            <span className="ml-2 text-pink-600 font-bold text-lg">{selectedTime}</span>
          </p>
          {isEarlyBirdTime(selectedTime) && (
            <p className="text-xs text-green-700 mt-2 font-semibold">
              ✓ 朝割引が適用されます
            </p>
          )}
        </motion.div>
      )}
    </div>
  );
}