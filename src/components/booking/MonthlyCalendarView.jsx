import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';

const DAYS_OF_WEEK = ['日', '月', '火', '水', '木', '金', '土'];

export default function MonthlyCalendarView({
  cast,
  selectedDate,
  onDateSelect,
  month,
  year,
  onMonthChange,
  castSchedules = [],
}) {
  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y, m) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const days = [];

  // Add empty cells for days before the month starts
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  // Add days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const isDateAvailable = (day) => {
    if (!day) return false;

    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    // Check if blocked
    if (cast.blocked_dates?.includes(dateStr)) return false;

    // Check CastSchedule - 特定日のスケジュールを優先
    const specificSchedule = castSchedules.find(s => s.schedule_date === dateStr);
    if (specificSchedule) {
      // holiday または unavailable の場合は予約不可
      if (specificSchedule.status === 'holiday' || specificSchedule.status === 'unavailable') {
        return false;
      }
      // scheduled または working の場合は予約可能
      if (specificSchedule.status === 'scheduled' || specificSchedule.status === 'working') {
        return true;
      }
    }

    // 特定日のスケジュールがない場合は、週間スケジュールをチェック
    const date = new Date(year, month, day);
    const dayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][date.getDay()];
    
    const schedule = cast.schedule_entries?.find(s => s.day_of_week === dayName);
    if (!schedule || schedule.status !== 'available') return false;

    // Check minimum notice
    const now = new Date();
    const minNoticeHours = cast.booking_restrictions?.minimum_notice_hours || 24;
    const minDate = new Date(now.getTime() + minNoticeHours * 60 * 60 * 1000);

    if (date < minDate) return false;

    // Check maximum advance days
    const maxAdvanceDays = cast.booking_restrictions?.maximum_advance_days || 90;
    const maxDate = new Date(now.getTime() + maxAdvanceDays * 24 * 60 * 60 * 1000);

    if (date > maxDate) return false;

    return true;
  };

  const isToday = (day) => {
    if (!day) return false;
    const today = new Date();
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  const isSelected = (day) => {
    if (!day || !selectedDate) return false;
    const [selYear, selMonth, selDay] = selectedDate.split('-').map(Number);
    return day === selDay && month === selMonth - 1 && year === selYear;
  };

  const monthStr = new Date(year, month).toLocaleDateString('ja-JP', { month: 'long', year: 'numeric' });

  return (
    <Card className="p-6 border-pink-100">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-gray-800">{monthStr}</h3>
        <div className="flex gap-2">
          <button
            onClick={() => onMonthChange(-1)}
            className="p-2 hover:bg-pink-50 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <button
            onClick={() => onMonthChange(1)}
            className="p-2 hover:bg-pink-50 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAYS_OF_WEEK.map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Days */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, idx) => {
          const available = isDateAvailable(day);
          const selected = isSelected(day);
          const today = isToday(day);
          const dateStr = day ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : '';

          return (
            <motion.button
              key={idx}
              onClick={() => available && onDateSelect(dateStr)}
              disabled={!available}
              whileHover={available ? { scale: 1.05 } : {}}
              whileTap={available ? { scale: 0.95 } : {}}
              className={`aspect-square rounded-lg text-sm font-semibold transition-all relative ${
                !day
                  ? 'bg-transparent'
                  : selected
                  ? 'bg-gradient-to-br from-pink-400 to-pink-500 text-white shadow-lg'
                  : today
                  ? 'bg-gradient-to-br from-blue-100 to-blue-50 text-blue-900 border-2 border-blue-300'
                  : available
                  ? 'bg-white text-gray-800 border border-gray-200 hover:border-pink-300'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              {day}
              {available && !selected && !today && (
                <span className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-green-400"></span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-6 border-t border-gray-200 space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-white border border-gray-300"></div>
          <span className="text-xs text-gray-600">予約可能</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-100 to-blue-50 border-2 border-blue-300"></div>
          <span className="text-xs text-gray-600">今日</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gray-100"></div>
          <span className="text-xs text-gray-600">予約不可</span>
        </div>
      </div>
    </Card>
  );
}