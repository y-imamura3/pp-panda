import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

const DAYS_OF_WEEK = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];
const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

function ScheduleNotice() {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4 flex gap-3">
      <span className="text-xl flex-shrink-0">ℹ️</span>
      <div className="text-sm text-blue-800">
        <p className="font-semibold mb-1">スケジュールについて</p>
        <p className="leading-relaxed">
          表示されているスケジュールは、<span className="font-bold">予約可能な時間帯のみ</span>を反映しています。<br/>
          予約不可日・時間は表示されません。すでに埋まっている時間帯は選択できません。<br/>
          <span className="font-bold text-blue-900">表示＝予約できる、と思って大丈夫です。</span>
        </p>
      </div>
    </div>
  );
}

export default function AvailabilityCalendar({ castSchedule = [], onDateTimeSelect, selectedDate, selectedTime }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const scheduleMap = useMemo(() => {
    const map = {};
    castSchedule.forEach(entry => {
      map[entry.day_of_week] = entry;
    });
    return map;
  }, [castSchedule]);

  const monthDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];

    // 前月の日付を追加
    for (let i = firstDay.getDay() - 1; i >= 0; i--) {
      const date = new Date(lastDay.getTime() - i * 86400000);
      days.unshift({
        date: new Date(date),
        isCurrentMonth: false,
      });
    }

    // 当月の日付を追加
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      });
    }

    // 翌月の日付を追加
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentDate]);

  const isDateAvailable = (date) => {
    const dayName = DAYS_OF_WEEK[date.getDay()];
    const schedule = scheduleMap[dayName];
    return schedule && schedule.status === 'available';
  };

  const getTimeSlots = (date) => {
    const dayName = DAYS_OF_WEEK[date.getDay()];
    const schedule = scheduleMap[dayName];
    
    if (!schedule || schedule.status !== 'available') return [];

    const slots = [];
    const [startHour, startMin] = schedule.start_time.split(':').map(Number);
    const [endHour, endMin] = schedule.end_time.split(':').map(Number);
    
    let current = startHour * 60 + startMin;
    const end = endHour * 60 + endMin;

    while (current < end) {
      const hour = Math.floor(current / 60);
      const min = current % 60;
      slots.push(`${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`);
      current += 60; // 1時間ごと
    }

    return slots;
  };

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const handleDateSelect = (day) => {
    if (day.isCurrentMonth && isDateAvailable(day.date)) {
      onDateTimeSelect(formatDate(day.date), null);
    }
  };

  const timeSlots = selectedDate ? getTimeSlots(new Date(selectedDate)) : [];

  return (
    <div className="space-y-6">
      {/* Calendar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 border border-pink-100"
      >
        <ScheduleNotice />
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-800">出勤予定カレンダー</h3>
          <div className="flex items-center gap-2">
            <Button
              onClick={handlePrevMonth}
              variant="ghost"
              size="icon"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <span className="font-semibold text-gray-800 min-w-[120px] text-center">
              {currentDate.getFullYear()}年 {MONTH_LABELS[currentDate.getMonth()]}
            </span>
            <Button
              onClick={handleNextMonth}
              variant="ghost"
              size="icon"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {DAY_LABELS.map(label => (
            <div key={label} className="text-center text-sm font-semibold text-gray-600 py-2">
              {label}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {monthDays.map((day, idx) => {
            const isAvailable = day.isCurrentMonth && isDateAvailable(day.date);
            const isSelected = formatDate(day.date) === selectedDate;

            return (
              <motion.button
                key={idx}
                onClick={() => handleDateSelect(day)}
                disabled={!isAvailable}
                whileHover={isAvailable ? { scale: 1.05 } : {}}
                whileTap={isAvailable ? { scale: 0.95 } : {}}
                className={`aspect-square rounded-lg py-2 text-sm font-medium transition-all ${
                  !day.isCurrentMonth ? 'text-gray-300' :
                  isSelected ? 'bg-gradient-to-br from-pink-400 to-pink-500 text-white' :
                  isAvailable ? 'bg-green-100 text-green-800 hover:bg-green-200 cursor-pointer' :
                  'bg-gray-100 text-gray-500'
                }`}
              >
                {day.date.getDate()}
              </motion.button>
            );
          })}
        </div>

        <div className="mt-6 flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-100" />
            <span className="text-gray-600">出勤予定</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gray-100" />
            <span className="text-gray-600">出勤予定なし</span>
          </div>
        </div>
      </motion.div>

      {/* Time Slots */}
      {selectedDate && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 border border-pink-100"
        >
          <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Clock className="w-5 h-5 text-pink-500" />
            {selectedDate}の時間帯を選択
          </h3>
          <p className="text-sm text-gray-600 mb-4">ご希望の開始時刻をお選びください</p>

          {timeSlots.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">この日付は予約できません</p>
              <p className="text-xs text-gray-500 mt-2">他の日付をお選びください</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-4">
                {timeSlots.map(time => (
                  <motion.button
                    key={time}
                    onClick={() => onDateTimeSelect(selectedDate, time)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-3 rounded-lg font-medium text-sm transition-all ${
                      selectedTime === time
                        ? 'bg-gradient-to-br from-pink-400 to-pink-500 text-white shadow-md'
                        : 'bg-gray-100 text-gray-800 hover:bg-pink-50 hover:border-pink-200 border border-transparent'
                    }`}
                  >
                    {time}
                  </motion.button>
                ))}
              </div>
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <p className="text-xs text-blue-800">
                  💡 <strong>ヒント:</strong> 朝の時間帯は割引が適用される場合があります
                </p>
              </div>
            </>
          )}
        </motion.div>
      )}
    </div>
  );
}