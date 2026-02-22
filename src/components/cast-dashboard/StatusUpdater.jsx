import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Radio, Clock, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const STATUS_OPTIONS = [
  { value: 'Available', label: '出勤中', icon: '🟢', color: 'from-green-400 to-green-500' },
  { value: 'Busy', label: '対応中', icon: '🟡', color: 'from-yellow-400 to-yellow-500' },
  { value: 'On Break', label: 'お休み中', icon: '🔴', color: 'from-red-400 to-red-500' },
];

export default function StatusUpdater({ cast, onUpdate }) {
  const [isUpdating, setIsUpdating] = useState(false);
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: (newStatus) => base44.entities.Cast.update(cast.id, { status: newStatus }),
    onSuccess: () => {
      toast.success('ステータスを更新しました');
      queryClient.invalidateQueries({ queryKey: ['cast', cast.id] });
      onUpdate?.();
    },
    onError: (err) => {
      toast.error('更新に失敗しました');
      console.error(err);
    },
  });

  const handleStatusChange = (status) => {
    setIsUpdating(true);
    updateMutation.mutate(status);
    setTimeout(() => setIsUpdating(false), 1000);
  };

  const currentStatus = cast.status || 'Available';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Current Status Display */}
      <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Radio className="w-5 h-5 text-purple-600" />
              <h3 className="font-bold text-gray-800">現在のステータス</h3>
            </div>
            <p className="text-sm text-gray-600">ファンに表示される状態です</p>
          </div>
          {isUpdating && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity }}
              className="text-purple-600"
            >
              <Radio className="w-6 h-6" />
            </motion.div>
          )}
        </div>

        {/* Current Status Badge */}
        <motion.div
          key={currentStatus}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex items-center gap-3 mb-6 p-4 bg-white rounded-xl border-2 border-purple-200"
        >
          <span className="text-4xl">
            {STATUS_OPTIONS.find(s => s.value === currentStatus)?.icon}
          </span>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase">現在</p>
            <p className="text-xl font-bold text-gray-800">
              {STATUS_OPTIONS.find(s => s.value === currentStatus)?.label}
            </p>
          </div>
        </motion.div>
      </Card>

      {/* Status Options */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-gray-700">ステータスを変更</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {STATUS_OPTIONS.map((option) => {
            const isActive = currentStatus === option.value;
            return (
              <motion.button
                key={option.value}
                onClick={() => handleStatusChange(option.value)}
                disabled={updateMutation.isPending}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`p-4 rounded-xl transition-all border-2 ${
                  isActive
                    ? `bg-gradient-to-br ${option.color} text-white border-current shadow-lg`
                    : 'bg-white text-gray-800 border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="text-3xl mb-2">{option.icon}</div>
                <p className="font-semibold text-sm">{option.label}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Info */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-900">
          <p className="font-semibold mb-1">ステータスについて</p>
          <ul className="text-xs space-y-1">
            <li>🟢 <strong>出勤中</strong> - 今予約可能です</li>
            <li>🟡 <strong>対応中</strong> - 現在利用中です</li>
            <li>🔴 <strong>お休み中</strong> - 対応できません</li>
          </ul>
        </div>
      </div>
    </motion.div>
  );
}