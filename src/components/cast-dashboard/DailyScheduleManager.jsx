import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Calendar, Plus, Edit2, Trash2, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths } from 'date-fns';
import { ja } from 'date-fns/locale';

const statusOptions = [
  { value: 'scheduled', label: '出勤予定', icon: '📅', color: 'bg-blue-100 text-blue-700 border-blue-300' },
  { value: 'working', label: '出勤中', icon: '💼', color: 'bg-green-100 text-green-700 border-green-300' },
  { value: 'unavailable', label: '予約不可', icon: '🚫', color: 'bg-red-100 text-red-700 border-red-300' },
  { value: 'holiday', label: '休日', icon: '🌴', color: 'bg-gray-100 text-gray-700 border-gray-300' },
];

export default function DailyScheduleManager({ castId }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [formData, setFormData] = useState({
    schedule_date: format(new Date(), 'yyyy-MM-dd'),
    start_time: '10:00',
    end_time: '20:00',
    status: 'scheduled',
    notes: '',
    is_request_schedule: false,
  });

  const queryClient = useQueryClient();

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);

  const { data: schedules = [], isLoading } = useQuery({
    queryKey: ['cast-schedules', castId, format(monthStart, 'yyyy-MM')],
    queryFn: async () => {
      const data = await base44.entities.CastSchedule.filter({ cast_id: castId }, 'schedule_date');
      return data.filter(s => {
        const scheduleDate = new Date(s.schedule_date);
        return scheduleDate >= monthStart && scheduleDate <= monthEnd;
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CastSchedule.create({ ...data, cast_id: castId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cast-schedules'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CastSchedule.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cast-schedules'] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CastSchedule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cast-schedules'] });
    },
  });

  const resetForm = () => {
    setFormData({
      schedule_date: format(new Date(), 'yyyy-MM-dd'),
      start_time: '10:00',
      end_time: '20:00',
      status: 'scheduled',
      notes: '',
      is_request_schedule: false,
    });
    setEditingSchedule(null);
  };

  const handleEdit = (schedule) => {
    setEditingSchedule(schedule);
    setFormData({
      schedule_date: schedule.schedule_date,
      start_time: schedule.start_time || '10:00',
      end_time: schedule.end_time || '20:00',
      status: schedule.status,
      notes: schedule.notes || '',
      is_request_schedule: schedule.is_request_schedule || false,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingSchedule) {
      updateMutation.mutate({ id: editingSchedule.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id) => {
    if (confirm('このスケジュールを削除してもよろしいですか？')) {
      deleteMutation.mutate(id);
    }
  };

  const getScheduleForDate = (date) => {
    return schedules.find(s => isSameDay(new Date(s.schedule_date), date));
  };

  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">出勤スケジュール</h2>
          <p className="text-gray-600">日次の出勤予定を管理します</p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsDialogOpen(true);
          }}
          className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          スケジュール追加
        </Button>
      </div>

      {/* Month Navigation */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentDate(addMonths(currentDate, -1))}
          >
            ← 前月
          </Button>
          <h3 className="text-lg font-bold">
            {format(currentDate, 'yyyy年MM月', { locale: ja })}
          </h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
          >
            次月 →
          </Button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {['日', '月', '火', '水', '木', '金', '土'].map(day => (
            <div key={day} className="text-center text-sm font-bold text-gray-600 py-2">
              {day}
            </div>
          ))}
          
          {monthDays.map((day, index) => {
            const schedule = getScheduleForDate(day);
            const statusInfo = statusOptions.find(s => s.value === schedule?.status);
            const isToday = isSameDay(day, new Date());

            return (
              <motion.div
                key={index}
                className={`min-h-[100px] border rounded-lg p-2 ${
                  isToday ? 'border-pink-500 border-2' : 'border-gray-200'
                } ${schedule ? statusInfo?.color : 'bg-white'}`}
                whileHover={{ scale: 1.02 }}
              >
                <div className="text-sm font-medium text-gray-700 mb-1">
                  {format(day, 'd')}
                </div>
                
                {schedule ? (
                  <div className="space-y-1">
                    <div className="text-xs font-medium flex items-center gap-1">
                      <span>{statusInfo?.icon}</span>
                      <span>{statusInfo?.label}</span>
                    </div>
                    {schedule.start_time && schedule.end_time && (
                      <div className="text-xs flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {schedule.start_time}-{schedule.end_time}
                      </div>
                    )}
                    {schedule.notes && (
                      <div className="text-xs text-gray-600 truncate">
                        {schedule.notes}
                      </div>
                    )}
                    <div className="flex gap-1 mt-2">
                      <button
                        onClick={() => handleEdit(schedule)}
                        className="p-1 hover:bg-white/50 rounded"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(schedule.id)}
                        className="p-1 hover:bg-white/50 rounded"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setFormData({ ...formData, schedule_date: format(day, 'yyyy-MM-dd') });
                      setIsDialogOpen(true);
                    }}
                    className="w-full h-full flex items-center justify-center text-gray-400 hover:text-pink-500 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </Card>

      {/* Legend */}
      <Card className="p-4">
        <h4 className="font-semibold text-sm mb-3">ステータス凡例</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {statusOptions.map(status => (
            <div key={status.value} className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${status.color}`}>
              <span>{status.icon}</span>
              <span className="text-sm font-medium">{status.label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Form Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingSchedule ? 'スケジュール編集' : 'スケジュール追加'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>日付 *</Label>
              <Input
                type="date"
                value={formData.schedule_date}
                onChange={(e) => setFormData({ ...formData, schedule_date: e.target.value })}
                required
              />
            </div>

            <div>
              <Label>ステータス *</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(status => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.icon} {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formData.status !== 'holiday' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>開始時間</Label>
                  <Input
                    type="time"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  />
                </div>
                <div>
                  <Label>終了時間</Label>
                  <Input
                    type="time"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  />
                </div>
              </div>
            )}

            {formData.status === 'holiday' && (
              <div className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg border border-purple-200">
                <input
                  type="checkbox"
                  id="is_request_schedule"
                  checked={formData.is_request_schedule}
                  onChange={(e) => setFormData({ ...formData, is_request_schedule: e.target.checked })}
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                />
                <Label htmlFor="is_request_schedule" className="cursor-pointer text-sm font-medium text-purple-900">
                  リクエスト出勤を受け付ける
                </Label>
              </div>
            )}

            <div>
              <Label>備考</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="メモや注意事項"
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                キャンセル
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-pink-500 to-pink-600"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingSchedule ? '更新' : '追加'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}