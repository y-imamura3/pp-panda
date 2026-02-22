import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Trash2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { base44 } from '@/api/base44Client';
import { toast } from 'react-hot-toast';

const DAYS_OF_WEEK = [
  { value: 'monday', label: '月曜日' },
  { value: 'tuesday', label: '火曜日' },
  { value: 'wednesday', label: '水曜日' },
  { value: 'thursday', label: '木曜日' },
  { value: 'friday', label: '金曜日' },
  { value: 'saturday', label: '土曜日' },
  { value: 'sunday', label: '日曜日' },
];

export default function CastScheduleEditor({ cast, onClose, onSuccess }) {
  const [scheduleEntries, setScheduleEntries] = useState(
    cast.schedule_entries || []
  );
  const [isSaving, setIsSaving] = useState(false);

  const addScheduleEntry = () => {
    setScheduleEntries([
      ...scheduleEntries,
      {
        day_of_week: 'monday',
        start_time: '11:00',
        end_time: '20:00',
        status: 'available',
      },
    ]);
  };

  const removeScheduleEntry = (index) => {
    setScheduleEntries(scheduleEntries.filter((_, i) => i !== index));
  };

  const updateScheduleEntry = (index, field, value) => {
    const updated = [...scheduleEntries];
    updated[index] = { ...updated[index], [field]: value };
    setScheduleEntries(updated);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await base44.entities.Cast.update(cast.id, {
        schedule_entries: scheduleEntries,
      });
      toast.success('出勤情報を更新しました');
      onSuccess();
    } catch (error) {
      toast.error('更新に失敗しました: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 text-white flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">出勤スケジュール編集</h2>
            <p className="text-purple-100 mt-1">{cast.name}の週間スケジュール</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          <div className="space-y-4">
            {scheduleEntries.length === 0 ? (
              <Card className="p-8 text-center bg-purple-50 border-purple-200">
                <p className="text-gray-600">出勤スケジュールが設定されていません</p>
                <p className="text-sm text-gray-500 mt-2">下のボタンから追加してください</p>
              </Card>
            ) : (
              scheduleEntries.map((entry, index) => (
                <Card key={index} className="p-4 border-2 border-gray-200">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-3">
                      {/* Day of Week */}
                      <div>
                        <label className="text-xs text-gray-600 mb-1 block font-medium">曜日</label>
                        <select
                          value={entry.day_of_week}
                          onChange={(e) => updateScheduleEntry(index, 'day_of_week', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        >
                          {DAYS_OF_WEEK.map((day) => (
                            <option key={day.value} value={day.value}>
                              {day.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Start Time */}
                      <div>
                        <label className="text-xs text-gray-600 mb-1 block font-medium">開始時間</label>
                        <input
                          type="time"
                          value={entry.start_time}
                          onChange={(e) => updateScheduleEntry(index, 'start_time', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        />
                      </div>

                      {/* End Time */}
                      <div>
                        <label className="text-xs text-gray-600 mb-1 block font-medium">終了時間</label>
                        <input
                          type="time"
                          value={entry.end_time}
                          onChange={(e) => updateScheduleEntry(index, 'end_time', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        />
                      </div>

                      {/* Status */}
                      <div>
                        <label className="text-xs text-gray-600 mb-1 block font-medium">ステータス</label>
                        <select
                          value={entry.status}
                          onChange={(e) => updateScheduleEntry(index, 'status', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        >
                          <option value="available">出勤可能</option>
                          <option value="busy">満席</option>
                          <option value="unavailable">休み</option>
                        </select>
                      </div>
                    </div>

                    {/* Delete Button */}
                    <Button
                      onClick={() => removeScheduleEntry(index)}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50 mt-6"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))
            )}

            {/* Add Button */}
            <Button
              onClick={addScheduleEntry}
              variant="outline"
              className="w-full border-2 border-dashed border-purple-300 hover:border-purple-500 hover:bg-purple-50 text-purple-600"
            >
              <Plus className="w-5 h-5 mr-2" />
              出勤枠を追加
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50 flex gap-3 justify-end">
          <Button onClick={onClose} variant="outline">
            キャンセル
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? '保存中...' : '保存'}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}