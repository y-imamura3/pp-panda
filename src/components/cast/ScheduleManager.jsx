import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, Trash2 } from 'lucide-react';

const DAYS = [
  { id: 'monday', label: '月曜日' },
  { id: 'tuesday', label: '火曜日' },
  { id: 'wednesday', label: '水曜日' },
  { id: 'thursday', label: '木曜日' },
  { id: 'friday', label: '金曜日' },
  { id: 'saturday', label: '土曜日' },
  { id: 'sunday', label: '日曜日' },
];

const STATUS_LABELS = {
  available: '利用可能',
  busy: '多忙',
  unavailable: '利用不可',
};

const STATUS_COLORS = {
  available: 'bg-green-900 text-green-200',
  busy: 'bg-yellow-900 text-yellow-200',
  unavailable: 'bg-red-900 text-red-200',
};

export default function ScheduleManager({ currentSchedule = [], onChange }) {
  const [editingDay, setEditingDay] = useState(null);
  const [tempEntry, setTempEntry] = useState({ day_of_week: '', start_time: '', end_time: '', status: 'available' });

  const getEntryForDay = (dayId) => currentSchedule.find(e => e.day_of_week === dayId);

  const handleEdit = (dayId) => {
    const entry = getEntryForDay(dayId);
    if (entry) {
      setTempEntry({ ...entry });
      setEditingDay(dayId);
    } else {
      setTempEntry({ day_of_week: dayId, start_time: '', end_time: '', status: 'available' });
      setEditingDay(dayId);
    }
  };

  const handleSave = () => {
    const existing = currentSchedule.filter(e => e.day_of_week !== editingDay);
    if (tempEntry.start_time || tempEntry.end_time || tempEntry.status !== 'available') {
      onChange([...existing, { ...tempEntry, day_of_week: editingDay }]);
    } else {
      onChange(existing);
    }
    setEditingDay(null);
  };

  const handleDelete = (dayId) => {
    onChange(currentSchedule.filter(e => e.day_of_week !== dayId));
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="text-gray-300 text-sm mb-3 block font-medium flex items-center gap-2">
          <Calendar className="w-4 h-4" /> 週間スケジュール
        </label>
        <p className="text-gray-400 text-xs mb-4">各曜日の勤務時間と状態を設定してください</p>

        <div className="space-y-2">
          {DAYS.map((day) => {
            const entry = getEntryForDay(day.id);
            const isEditing = editingDay === day.id;

            if (isEditing) {
              return (
                <div key={day.id} className="bg-gray-700 rounded-lg p-4 space-y-3">
                  <h4 className="text-white font-medium">{day.label}</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-300 text-xs mb-1 block">開始時間</label>
                      <Input
                        type="time"
                        value={tempEntry.start_time}
                        onChange={(e) => setTempEntry({ ...tempEntry, start_time: e.target.value })}
                        className="bg-gray-800 border-gray-600 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-gray-300 text-xs mb-1 block">終了時間</label>
                      <Input
                        type="time"
                        value={tempEntry.end_time}
                        onChange={(e) => setTempEntry({ ...tempEntry, end_time: e.target.value })}
                        className="bg-gray-800 border-gray-600 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-300 text-xs mb-1 block">状態</label>
                    <select
                      value={tempEntry.status}
                      onChange={(e) => setTempEntry({ ...tempEntry, status: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-600 text-white rounded px-3 py-2 text-sm"
                    >
                      <option value="available">利用可能</option>
                      <option value="busy">多忙</option>
                      <option value="unavailable">利用不可</option>
                    </select>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={handleSave}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-sm"
                    >
                      保存
                    </Button>
                    <Button
                      onClick={() => setEditingDay(null)}
                      variant="outline"
                      className="flex-1 text-sm"
                    >
                      キャンセル
                    </Button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={day.id}
                className="bg-gray-700 rounded-lg p-4 flex items-center justify-between hover:bg-gray-600 transition-colors cursor-pointer"
                onClick={() => handleEdit(day.id)}
              >
                <div>
                  <p className="text-white font-medium">{day.label}</p>
                  {entry ? (
                    <p className="text-gray-400 text-sm">
                      {entry.start_time && entry.end_time
                        ? `${entry.start_time} - ${entry.end_time}`
                        : 'スケジュール未設定'}
                      {entry.status && (
                        <span className={`ml-2 inline-block px-2 py-0.5 rounded text-xs ${STATUS_COLORS[entry.status]}`}>
                          {STATUS_LABELS[entry.status]}
                        </span>
                      )}
                    </p>
                  ) : (
                    <p className="text-gray-500 text-sm">クリックして設定</p>
                  )}
                </div>
                {entry && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(day.id);
                    }}
                    className="text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 p-3 bg-blue-900/30 border border-blue-700 rounded-lg">
          <p className="text-blue-200 text-xs">
            💡 スケジュールは顧客向けに表示され、予約可能な時間帯を示します
          </p>
        </div>
      </div>
    </div>
  );
}