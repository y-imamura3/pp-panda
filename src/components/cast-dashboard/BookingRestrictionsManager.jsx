import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Clock, Calendar, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_LABELS = ['月', '火', '水', '木', '金', '土', '日'];

export default function BookingRestrictionsManager({ cast, onUpdate }) {
  const [restrictions, setRestrictions] = useState(cast.booking_restrictions || {
    minimum_notice_hours: 24,
    maximum_advance_days: 90,
    blocked_time_slots: [],
    recurring_bookings_enabled: true,
  });

  const [newBlockedSlot, setNewBlockedSlot] = useState({
    day_of_week: 'monday',
    start_time: '12:00',
    end_time: '13:00',
    reason: '',
  });

  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: () => base44.entities.Cast.update(cast.id, { booking_restrictions: restrictions }),
    onSuccess: () => {
      toast.success('予約制限を更新しました');
      queryClient.invalidateQueries({ queryKey: ['castProfile'] });
      onUpdate?.();
    },
    onError: () => toast.error('更新に失敗しました'),
  });

  const handleAddBlockedSlot = () => {
    if (!newBlockedSlot.day_of_week || !newBlockedSlot.start_time || !newBlockedSlot.end_time) {
      toast.error('必須項目を入力してください');
      return;
    }

    const isDuplicate = restrictions.blocked_time_slots.some(
      slot => slot.day_of_week === newBlockedSlot.day_of_week &&
        slot.start_time === newBlockedSlot.start_time &&
        slot.end_time === newBlockedSlot.end_time
    );

    if (isDuplicate) {
      toast.error('この時間帯はすでに登録されています');
      return;
    }

    setRestrictions({
      ...restrictions,
      blocked_time_slots: [...restrictions.blocked_time_slots, newBlockedSlot],
    });

    setNewBlockedSlot({
      day_of_week: 'monday',
      start_time: '12:00',
      end_time: '13:00',
      reason: '',
    });

    toast.success('ブロック時間を追加しました');
  };

  const handleRemoveBlockedSlot = (index) => {
    setRestrictions({
      ...restrictions,
      blocked_time_slots: restrictions.blocked_time_slots.filter((_, i) => i !== index),
    });
    toast.success('ブロック時間を削除しました');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">予約制限管理</h1>
        <p className="text-gray-600">予約受付の条件を設定してください</p>
      </div>

      {/* Notice Period */}
      <Card className="p-6 border-pink-100">
        <div className="flex items-center gap-3 mb-4">
          <Clock className="w-6 h-6 text-pink-600" />
          <h2 className="text-xl font-bold text-gray-800">最小予約時間</h2>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          予約リクエストから対応までの最小時間を設定してください
        </p>
        <div className="flex items-center gap-4">
          <input
            type="number"
            min="0"
            max="240"
            value={restrictions.minimum_notice_hours}
            onChange={(e) => setRestrictions({
              ...restrictions,
              minimum_notice_hours: parseInt(e.target.value),
            })}
            className="px-4 py-2 border border-gray-300 rounded-lg w-24 text-center"
          />
          <span className="text-gray-600">時間</span>
        </div>
        <p className="text-xs text-gray-500 mt-3">
          例）24時間に設定すると、明日以降の予約のみ受け付けます
        </p>
      </Card>

      {/* Maximum Advance Days */}
      <Card className="p-6 border-pink-100">
        <div className="flex items-center gap-3 mb-4">
          <Calendar className="w-6 h-6 text-pink-600" />
          <h2 className="text-xl font-bold text-gray-800">最大予約日数</h2>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          どのくらい先の日程まで予約を受け付けるか設定してください
        </p>
        <div className="flex items-center gap-4">
          <input
            type="number"
            min="1"
            max="365"
            value={restrictions.maximum_advance_days}
            onChange={(e) => setRestrictions({
              ...restrictions,
              maximum_advance_days: parseInt(e.target.value),
            })}
            className="px-4 py-2 border border-gray-300 rounded-lg w-24 text-center"
          />
          <span className="text-gray-600">日後まで</span>
        </div>
        <p className="text-xs text-gray-500 mt-3">
          例）90日に設定すると、今日から90日以内の予約のみ受け付けます
        </p>
      </Card>

      {/* Recurring Bookings */}
      <Card className="p-6 border-pink-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">定期予約を許可</h2>
          <button
            onClick={() => setRestrictions({
              ...restrictions,
              recurring_bookings_enabled: !restrictions.recurring_bookings_enabled,
            })}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              restrictions.recurring_bookings_enabled
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            }`}
          >
            {restrictions.recurring_bookings_enabled ? '✓ 許可' : '× 禁止'}
          </button>
        </div>
        <p className="text-sm text-gray-600">
          ユーザーが定期予約(毎週・隔週・毎月)を申し込めるようにします
        </p>
      </Card>

      {/* Blocked Time Slots */}
      <Card className="p-6 border-pink-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">予約不可時間帯</h2>
        <p className="text-sm text-gray-600 mb-6">
          毎週ブロックしたい時間帯(昼休憩など)を設定できます
        </p>

        {/* Add New Blocked Slot */}
        <div className="bg-white rounded-xl p-4 border border-pink-100 mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-3">新規追加</p>
          <div className="grid md:grid-cols-2 gap-3 mb-3">
            <div>
              <Label className="text-xs text-gray-600 block mb-1">曜日</Label>
              <select
                value={newBlockedSlot.day_of_week}
                onChange={(e) => setNewBlockedSlot({ ...newBlockedSlot, day_of_week: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                {DAYS.map((day, idx) => (
                  <option key={day} value={day}>{DAY_LABELS[idx]}曜日</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Label className="text-xs text-gray-600 block mb-1">開始</Label>
                <input
                  type="time"
                  value={newBlockedSlot.start_time}
                  onChange={(e) => setNewBlockedSlot({ ...newBlockedSlot, start_time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div className="flex-1">
                <Label className="text-xs text-gray-600 block mb-1">終了</Label>
                <input
                  type="time"
                  value={newBlockedSlot.end_time}
                  onChange={(e) => setNewBlockedSlot({ ...newBlockedSlot, end_time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
          </div>
          <div className="mb-3">
            <Label className="text-xs text-gray-600 block mb-1">理由(オプション)</Label>
            <input
              type="text"
              placeholder="例:昼休憩"
              value={newBlockedSlot.reason}
              onChange={(e) => setNewBlockedSlot({ ...newBlockedSlot, reason: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
          <Button
            onClick={handleAddBlockedSlot}
            className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            追加
          </Button>
        </div>

        {/* List of Blocked Slots */}
        {restrictions.blocked_time_slots.length > 0 ? (
          <div className="space-y-2">
            {restrictions.blocked_time_slots.map((slot, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg"
              >
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">
                    {DAY_LABELS[DAYS.indexOf(slot.day_of_week)]}曜日 {slot.start_time} ~ {slot.end_time}
                  </p>
                  {slot.reason && <p className="text-xs text-gray-600 mt-1">{slot.reason}</p>}
                </div>
                <button
                  onClick={() => handleRemoveBlockedSlot(idx)}
                  className="text-red-600 hover:text-red-800 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">予約不可時間帯はまだ設定されていません</p>
        )}
      </Card>

      {/* Info */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-900">
          <p className="font-semibold mb-1">予約制限について</p>
          <ul className="text-xs space-y-1">
            <li>• 最小予約時間より前の予約はシステムで拒否されます</li>
            <li>• 最大日数を超える予約は表示されません</li>
            <li>• 予約不可時間帯は毎週繰り返されます</li>
          </ul>
        </div>
      </div>

      {/* Save Button */}
      <Button
        onClick={() => updateMutation.mutate()}
        disabled={updateMutation.isPending}
        className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white py-3"
      >
        {updateMutation.isPending ? '保存中...' : '設定を保存'}
      </Button>
    </motion.div>
  );
}