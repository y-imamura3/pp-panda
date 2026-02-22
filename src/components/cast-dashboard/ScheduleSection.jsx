import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Calendar, Clock, Check, AlertCircle, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_LABELS = ['月', '火', '水', '木', '金', '土', '日'];
const STATUS_OPTIONS = ['available', 'busy', 'unavailable'];
const STATUS_LABELS = { available: '出勤', busy: '忙しい', unavailable: 'お休み' };
const STATUS_COLORS = {
  available: 'bg-green-100 text-green-800 border-green-200',
  busy: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  unavailable: 'bg-gray-100 text-gray-800 border-gray-200',
};

export default function ScheduleSection({ cast, onUpdate }) {
  const [schedule, setSchedule] = useState(cast.schedule_entries || []);
  const [blockedDates, setBlockedDates] = useState(cast.blocked_dates || []);
  const [blockDateInput, setBlockDateInput] = useState('');
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: () => base44.entities.Cast.update(cast.id, { 
      schedule_entries: schedule,
      blocked_dates: blockedDates
    }),
    onSuccess: () => {
      toast.success('スケジュールを更新しました');
      onUpdate();
    },
    onError: () => toast.error('更新に失敗しました'),
  });

  const handleStatusChange = (day, status) => {
    const existing = schedule.find(s => s.day_of_week === day);
    if (existing) {
      setSchedule(schedule.map(s =>
        s.day_of_week === day ? { ...s, status } : s
      ));
    } else {
      setSchedule([...schedule, { day_of_week: day, status }]);
    }
  };

  const handleTimeChange = (day, field, value) => {
    const existing = schedule.find(s => s.day_of_week === day);
    if (existing) {
      setSchedule(schedule.map(s =>
        s.day_of_week === day ? { ...s, [field]: value } : s
      ));
    } else {
      setSchedule([...schedule, {
        day_of_week: day,
        status: 'available',
        [field]: value,
      }]);
    }
  };

  const getScheduleForDay = (day) => schedule.find(s => s.day_of_week === day);

  const handleAddBlockedDate = () => {
    if (!blockDateInput) {
      toast.error('日付を選択してください');
      return;
    }
    if (blockedDates.includes(blockDateInput)) {
      toast.error('この日付は既に登録されています');
      return;
    }
    setBlockedDates([...blockedDates, blockDateInput].sort());
    setBlockDateInput('');
    toast.success('予約不可日を追加しました');
  };

  const handleRemoveBlockedDate = (date) => {
    setBlockedDates(blockedDates.filter(d => d !== date));
    toast.success('予約不可日を削除しました');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">スケジュール管理</h1>
        <p className="text-gray-600">毎週の出勤予定を設定してください</p>
      </div>

      <Card className="p-8 border-pink-100">
        <div className="space-y-6">
          {DAYS.map((day, idx) => {
            const dayLabel = DAY_LABELS[idx];
            const daySchedule = getScheduleForDay(day);
            const status = daySchedule?.status || 'unavailable';

            return (
              <motion.div
                key={day}
                className="pb-6 border-b border-gray-200 last:border-0 last:pb-0"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12">
                    <p className="text-sm font-bold text-gray-800">{dayLabel}曜日</p>
                  </div>

                  {/* Status Buttons */}
                  <div className="flex gap-2">
                    {STATUS_OPTIONS.map(s => (
                      <button
                        key={s}
                        onClick={() => handleStatusChange(day, s)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all ${
                          status === s
                            ? `bg-gradient-to-r from-pink-400 to-pink-500 text-white border-pink-400`
                            : `border-gray-300 text-gray-700 hover:border-pink-300`
                        }`}
                      >
                        {STATUS_LABELS[s]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Inputs */}
                {status === 'available' && (
                  <motion.div
                    className="ml-16 flex gap-4 items-end"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div>
                      <Label className="text-xs text-gray-600 block mb-1">開始時間</Label>
                      <input
                        type="time"
                        value={daySchedule?.start_time || '10:00'}
                        onChange={(e) => handleTimeChange(day, 'start_time', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-600 block mb-1">終了時間</Label>
                      <input
                        type="time"
                        value={daySchedule?.end_time || '18:00'}
                        onChange={(e) => handleTimeChange(day, 'end_time', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        <Button
          onClick={() => updateMutation.mutate()}
          disabled={updateMutation.isPending}
          className="w-full mt-8 bg-gradient-to-r from-pink-400 to-pink-500 text-white py-3"
        >
          <Check className="w-5 h-5 mr-2" />
          {updateMutation.isPending ? '保存中...' : 'スケジュールを保存'}
        </Button>
      </Card>

      {/* Blocked Dates Section */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">予約不可日設定</h2>
        <Card className="p-6 border-pink-100">
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="date"
                value={blockDateInput}
                onChange={(e) => setBlockDateInput(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <Button
                onClick={handleAddBlockedDate}
                className="bg-gradient-to-r from-pink-400 to-pink-500 text-white"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            
            {blockedDates.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {blockedDates.map(date => (
                  <motion.div
                    key={date}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center gap-2 bg-red-50 px-3 py-1.5 rounded-lg border border-red-200"
                  >
                    <Calendar className="w-4 h-4 text-red-600" />
                    <span className="text-sm text-red-700 font-medium">{date}</span>
                    <button
                      onClick={() => handleRemoveBlockedDate(date)}
                      className="ml-1 text-red-600 hover:text-red-800 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Summary */}
      <Card className="p-6 border-blue-100 bg-blue-50">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-semibold mb-1">スケジュール概要</p>
            <p>
              {schedule.filter(s => s.status === 'available').length} 日/週 出勤予定 • {blockedDates.length} 日 予約不可
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}