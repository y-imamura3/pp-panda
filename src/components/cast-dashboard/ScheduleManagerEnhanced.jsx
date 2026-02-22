import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, Plus, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

const DAYS_JP = ['月', '火', '水', '木', '金', '土', '日'];
const DAYS_EN = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const STATUS_MAP = {
  available: { label: '出勤', color: 'bg-green-500', textColor: 'text-green-700' },
  busy: { label: '忙しい', color: 'bg-yellow-500', textColor: 'text-yellow-700' },
  unavailable: { label: '休み', color: 'bg-gray-400', textColor: 'text-gray-700' },
};

export default function ScheduleManagerEnhanced({ castId }) {
  const queryClient = useQueryClient();
  const [selectedDay, setSelectedDay] = useState(null);
  const [isAddingSlot, setIsAddingSlot] = useState(false);
  const [newSlot, setNewSlot] = useState({
    start_time: '10:00',
    end_time: '18:00',
    status: 'available',
  });

  const { data: cast } = useQuery({
    queryKey: ['cast', castId],
    queryFn: () => base44.entities.Cast.filter({ id: castId }).then(c => c[0]),
  });

  const schedule = cast?.schedule_entries || [];

  // Save schedule mutation
  const updateScheduleMutation = useMutation({
    mutationFn: async (newSchedule) => {
      await base44.entities.Cast.update(castId, {
        schedule_entries: newSchedule,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cast', castId] });
      toast.success('スケジュールを更新しました');
    },
  });

  const handleAddSlot = () => {
    if (!selectedDay) {
      toast.error('曜日を選択してください');
      return;
    }

    const newSchedule = [
      ...schedule,
      {
        day_of_week: selectedDay,
        ...newSlot,
      },
    ];

    updateScheduleMutation.mutate(newSchedule);
    setIsAddingSlot(false);
    setNewSlot({ start_time: '10:00', end_time: '18:00', status: 'available' });
  };

  const handleRemoveSlot = (index) => {
    const newSchedule = schedule.filter((_, i) => i !== index);
    updateScheduleMutation.mutate(newSchedule);
  };

  const handleToggleStatus = (index) => {
    const newSchedule = [...schedule];
    const currentStatus = newSchedule[index].status;
    const statusOrder = ['available', 'busy', 'unavailable'];
    const nextStatus = statusOrder[(statusOrder.indexOf(currentStatus) + 1) % statusOrder.length];
    newSchedule[index].status = nextStatus;
    updateScheduleMutation.mutate(newSchedule);
  };

  // Group schedule by day
  const scheduleByDay = DAYS_EN.reduce((acc, day) => {
    acc[day] = schedule.filter(s => s.day_of_week === day);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">スケジュール管理</h2>
        </div>
        <Button
          onClick={() => setIsAddingSlot(!isAddingSlot)}
          className="bg-gradient-to-r from-blue-500 to-cyan-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          時間枠を追加
        </Button>
      </div>

      {/* Add Slot Form */}
      {isAddingSlot && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <Card className="p-6 bg-blue-50 border-blue-200">
            <h3 className="font-bold text-gray-800 mb-4">新しい時間枠を追加</h3>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">曜日</label>
                <select
                  value={selectedDay || ''}
                  onChange={(e) => setSelectedDay(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                >
                  <option value="">選択...</option>
                  {DAYS_EN.map((day, idx) => (
                    <option key={day} value={day}>{DAYS_JP[idx]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">開始時刻</label>
                <input
                  type="time"
                  value={newSlot.start_time}
                  onChange={(e) => setNewSlot({ ...newSlot, start_time: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">終了時刻</label>
                <input
                  type="time"
                  value={newSlot.end_time}
                  onChange={(e) => setNewSlot({ ...newSlot, end_time: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">ステータス</label>
                <select
                  value={newSlot.status}
                  onChange={(e) => setNewSlot({ ...newSlot, status: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                >
                  {Object.entries(STATUS_MAP).map(([key, val]) => (
                    <option key={key} value={key}>{val.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <Button onClick={handleAddSlot} className="flex-1">
                <Check className="w-4 h-4 mr-2" />
                追加
              </Button>
              <Button onClick={() => setIsAddingSlot(false)} variant="outline" className="flex-1">
                キャンセル
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Weekly Schedule Grid */}
      <div className="grid md:grid-cols-7 gap-3">
        {DAYS_EN.map((day, idx) => (
          <Card key={day} className="p-4">
            <h3 className="font-bold text-center text-gray-800 mb-3 pb-2 border-b">
              {DAYS_JP[idx]}曜日
            </h3>
            <div className="space-y-2">
              {scheduleByDay[day].length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">休み</p>
              ) : (
                scheduleByDay[day].map((slot, slotIdx) => {
                  const globalIdx = schedule.findIndex(s => s === slot);
                  const status = STATUS_MAP[slot.status];
                  return (
                    <motion.div
                      key={globalIdx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`relative p-3 rounded-lg ${status.color} bg-opacity-10 border-2 border-${status.color.replace('bg-', '')}`}
                    >
                      <button
                        onClick={() => handleRemoveSlot(globalIdx)}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <div className="text-sm font-medium text-gray-800 mb-1">
                        {slot.start_time} - {slot.end_time}
                      </div>
                      <button
                        onClick={() => handleToggleStatus(globalIdx)}
                        className={`text-xs px-2 py-1 rounded-full ${status.color} text-white hover:opacity-80 transition-all`}
                      >
                        {status.label}
                      </button>
                    </motion.div>
                  );
                })
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 text-sm">
        {Object.entries(STATUS_MAP).map(([key, val]) => (
          <div key={key} className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded-full ${val.color}`} />
            <span className="text-gray-600">{val.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}