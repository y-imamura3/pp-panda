import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, addDays, startOfDay } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

const dayLabels = {
  monday: '月',
  tuesday: '火',
  wednesday: '水',
  thursday: '木',
  friday: '金',
  saturday: '土',
  sunday: '日',
};

const dayOfWeekMap = {
  0: 'sunday',
  1: 'monday',
  2: 'tuesday',
  3: 'wednesday',
  4: 'thursday',
  5: 'friday',
  6: 'saturday',
};

export default function AvailabilityDisplay({ scheduleEntries = [], castId, cast }) {
  // 日付指定スケジュールを取得
  const { data: castSchedules = [] } = useQuery({
    queryKey: ['castSchedules', castId],
    queryFn: () => base44.entities.CastSchedule.filter({ cast_id: castId }),
    enabled: !!castId,
  });

  // 本日から7日間の日付を生成
  const weekDays = React.useMemo(() => {
    const today = startOfDay(new Date());
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(today, i);
      return {
        date,
        dateStr: format(date, 'yyyy-MM-dd'),
        dayOfWeek: dayOfWeekMap[date.getDay()],
        label: format(date, 'M/d(E)', { locale: ja }),
      };
    });
  }, []);

  // 各日のスケジュールを決定
  const scheduleData = React.useMemo(() => {
    return weekDays.map((day) => {
      // 1. 日付指定のスケジュールを優先
      const dateSchedule = castSchedules.find(
        (s) => s.schedule_date === day.dateStr
      );
      
      if (dateSchedule) {
        return {
          ...day,
          status: dateSchedule.status,
          start_time: dateSchedule.start_time,
          end_time: dateSchedule.end_time,
          is_request_schedule: dateSchedule.is_request_schedule,
          source: 'date',
        };
      }

      // 2. 曜日のスケジュール
      const daySchedule = scheduleEntries.find(
        (s) => s.day_of_week === day.dayOfWeek
      );

      if (daySchedule) {
        return {
          ...day,
          status: daySchedule.status,
          start_time: daySchedule.start_time,
          end_time: daySchedule.end_time,
          source: 'dayOfWeek',
        };
      }

      // 3. スケジュールなし
      return {
        ...day,
        status: 'no_schedule',
        source: 'none',
      };
    });
  }, [weekDays, castSchedules, scheduleEntries]);

  const getStatusColor = (status, isRequestSchedule) => {
    if (status === 'holiday' && isRequestSchedule) {
      return 'bg-purple-50 border-purple-300 text-purple-700 hover:bg-purple-100 cursor-pointer';
    }
    switch (status) {
      case 'available':
      case 'scheduled':
      case 'working':
        return 'bg-green-50 border-green-200 text-green-700';
      case 'unavailable':
      case 'holiday':
        return 'bg-gray-50 border-gray-200 text-gray-600';
      case 'no_schedule':
        return 'bg-blue-50 border-blue-200 text-blue-600';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-600';
    }
  };

  const getStatusLabel = (status, isRequestSchedule) => {
    if (status === 'holiday' && isRequestSchedule) {
      return 'リクエスト可';
    }
    switch (status) {
      case 'available':
      case 'scheduled':
      case 'working':
        return '出勤';
      case 'unavailable':
        return '満員御礼';
      case 'holiday':
        return '休み';
      case 'no_schedule':
        return '予定なし';
      default:
        return status;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white rounded-2xl p-6 md:p-8 border border-pink-100 shadow-lg shadow-pink-100/30"
    >
      <div className="flex items-center gap-3 mb-6">
        <Calendar className="w-6 h-6 text-pink-500" />
        <h3 className="text-lg font-bold text-gray-800">今週のスケジュール</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {scheduleData.map((day, idx) => {
          const isRequestable = day.status === 'holiday' && day.is_request_schedule;
          const content = (
            <>
              <div className="text-sm font-bold mb-1">{day.label}</div>
              {(day.status === 'available' || day.status === 'scheduled' || day.status === 'working') && day.start_time && day.end_time && (
                <div className="text-xs flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{day.start_time}〜{day.end_time}</span>
                </div>
              )}
              {(!day.start_time || !day.end_time || (day.status !== 'available' && day.status !== 'scheduled' && day.status !== 'working')) && (
                <div className="text-xs font-medium">{getStatusLabel(day.status, day.is_request_schedule)}</div>
              )}
            </>
          );

          return (
            <motion.div
              key={day.dateStr}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
            >
              {isRequestable ? (
                <Link
                  to={`${createPageUrl('Booking')}?cast=${castId}&mode=request&date=${day.dateStr}`}
                  className={`block rounded-lg p-3 border text-center transition-all ${getStatusColor(day.status, day.is_request_schedule)}`}
                >
                  {content}
                </Link>
              ) : (
                <div className={`rounded-lg p-3 border text-center transition-all ${getStatusColor(day.status, day.is_request_schedule)}`}>
                  {content}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-center">
        <p className="text-xs text-blue-800 leading-relaxed">
          ※スケジュールは目安です。確定はご予約時にご案内します。<br/>
          急ぎはお電話が最短です。
        </p>
      </div>
    </motion.div>
  );
}