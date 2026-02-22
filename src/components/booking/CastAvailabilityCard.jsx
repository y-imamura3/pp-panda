import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Calendar, CheckCircle2, AlertCircle, Zap, ChevronDown } from 'lucide-react';

const DAY_LABELS_SHORT = ['日', '月', '火', '水', '木', '金', '土'];
const DAYS_OF_WEEK = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export default function CastAvailabilityCard({ cast, isSelected }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const getUpcomingAvailability = () => {
    const today = new Date();
    const nextDays = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dayOfWeek = DAYS_OF_WEEK[date.getDay()];

      const schedule = cast.schedule_entries?.find(s => s.day_of_week === dayOfWeek);
      const isAvailable = schedule?.status === 'available';

      nextDays.push({
        date,
        dayOfWeek,
        isAvailable,
        schedule,
        dayLabel: DAY_LABELS_SHORT[date.getDay()],
        dateStr: date.getDate(),
      });
    }

    return nextDays;
  };

  const upcomingDays = getUpcomingAvailability();
  const availableDaysCount = upcomingDays.filter(d => d.isAvailable).length;

  const nextAvailableDay = upcomingDays.find(d => d.isAvailable);

  return (
    <motion.div
      className={`rounded-2xl border-2 p-4 transition-all relative ${
        isSelected
          ? 'border-pink-500 bg-gradient-to-br from-pink-50 to-pink-100 shadow-xl shadow-pink-300'
          : 'border-gray-200 bg-white hover:border-pink-200 hover:shadow-md'
      }`}
      whileHover={{ y: -2 }}
    >
      {/* 選択中バッジ */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg z-10"
        >
          ✓
        </motion.div>
      )}

      {/* ヘッダー：名前＋ステータス */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-bold text-lg text-gray-800">{cast.name}</h3>
          {cast.personality && (
            <p className="text-xs text-pink-600 mt-1">✦ {cast.personality}</p>
          )}
        </div>
        <div className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 ${
          availableDaysCount > 0
            ? 'bg-green-100 text-green-700'
            : 'bg-purple-100 text-purple-700'
        }`}>
          {availableDaysCount > 0 ? (
            <>
              <Zap className="w-3 h-3 fill-current" />
              すぐ予約OK
            </>
          ) : (
            <>
              📝
              リクエストOK
            </>
          )}
        </div>
      </div>

      {/* 圧縮表示：最短日のみ */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3 border border-blue-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <div>
              <p className="text-xs font-semibold text-blue-900">
                {availableDaysCount > 0 ? `最短 ${nextAvailableDay?.dateStr}日` : 'リクエスト可'}
              </p>
              {availableDaysCount > 0 && (
                <p className="text-xs text-blue-600">
                  向こう7日間で {availableDaysCount} 日出勤
                </p>
              )}
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="text-blue-600 hover:text-blue-800 transition-colors"
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* 詳細（展開時） */}
      {isExpanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="space-y-3 mt-3 pt-3 border-t border-pink-100"
        >
          {/* Week Calendar */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-600">今週の予定</p>
            <div className="grid grid-cols-7 gap-1">
              {upcomingDays.map((day, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg text-xs font-medium transition-all ${
                    day.isAvailable
                      ? 'bg-green-100 text-green-800 border border-green-200'
                      : 'bg-gray-100 text-gray-500 border border-gray-200'
                  }`}
                >
                  <span className="text-[10px]">{day.dayLabel}</span>
                  <span>{day.dateStr}</span>
                  {day.isAvailable && (
                    <CheckCircle2 className="w-3 h-3 mt-0.5 fill-green-500 text-white" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Info */}
          {cast.time_together && (
            <div>
              <p className="text-xs text-gray-600 mb-1 font-semibold">一緒にいると...</p>
              <p className="text-xs text-gray-700 italic leading-relaxed">
                "{cast.time_together}"
              </p>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}