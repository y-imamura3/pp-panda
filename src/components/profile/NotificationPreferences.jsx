import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Bell, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

export default function NotificationPreferences({ userEmail }) {
  const [preferences, setPreferences] = useState({
    booking_reminders: true,
    favorite_cast_available: true,
    booking_confirmed: true,
    payment_success: true,
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!userEmail) return;
    
    // Load preferences from user data
    base44.auth.me().then(user => {
      if (user.notification_preferences) {
        setPreferences(user.notification_preferences);
      }
    }).catch(() => {});
  }, [userEmail]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await base44.auth.updateMe({
        notification_preferences: preferences
      });
      toast.success('通知設定を保存しました');
    } catch (error) {
      toast.error('保存に失敗しました');
    } finally {
      setIsSaving(false);
    }
  };

  const notificationOptions = [
    {
      key: 'booking_reminders',
      label: '予約リマインダー',
      description: '予約の前日にリマインダーを受け取る',
      icon: '📅',
    },
    {
      key: 'favorite_cast_available',
      label: 'お気に入りパンダの空き通知',
      description: 'お気に入りのパンダが予約可能になったら通知',
      icon: '💖',
    },
    {
      key: 'booking_confirmed',
      label: '予約確定通知',
      description: '予約が確定したら通知を受け取る',
      icon: '✅',
    },
    {
      key: 'payment_success',
      label: '決済完了通知',
      description: '支払いが完了したら通知を受け取る',
      icon: '💳',
    },
  ];

  return (
    <motion.div
      className="bg-white rounded-3xl p-6 md:p-8 shadow-lg"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex items-center gap-3 mb-6">
        <Bell className="w-6 h-6 text-pink-500" />
        <h2 className="text-2xl font-bold text-gray-800">通知設定</h2>
      </div>

      <div className="space-y-6">
        {notificationOptions.map(option => (
          <div key={option.key} className="flex items-start justify-between p-4 rounded-2xl hover:bg-pink-50 transition-colors">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl">{option.icon}</span>
                <h3 className="font-semibold text-gray-800">{option.label}</h3>
              </div>
              <p className="text-sm text-gray-600 ml-10">{option.description}</p>
            </div>
            <Switch
              checked={preferences[option.key]}
              onCheckedChange={(checked) => 
                setPreferences({ ...preferences, [option.key]: checked })
              }
            />
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-end">
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-gradient-to-r from-pink-400 to-pink-500 px-8"
        >
          {isSaving ? (
            <span>保存中...</span>
          ) : (
            <>
              <Check className="w-4 h-4 mr-2" />
              設定を保存
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
}