import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Settings, Save, Gift } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AppSettingsManagement() {
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);

  const { data: settings = [], isLoading } = useQuery({
    queryKey: ['app-settings'],
    queryFn: () => base44.entities.AppSettings.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.AppSettings.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['app-settings'] });
      toast.success('設定を保存しました');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.AppSettings.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['app-settings'] });
      toast.success('設定を更新しました');
    },
  });

  // 設定を取得するヘルパー
  const getSetting = (key) => {
    return settings.find(s => s.setting_key === key);
  };

  // 設定を保存
  const saveSetting = async (key, value, displayName, description, category = 'general', type = 'string') => {
    setIsSaving(true);
    try {
      const existing = getSetting(key);
      const data = {
        setting_key: key,
        setting_value: String(value),
        setting_type: type,
        display_name: displayName,
        description: description,
        category: category,
      };

      if (existing) {
        await updateMutation.mutateAsync({ id: existing.id, data });
      } else {
        await createMutation.mutateAsync(data);
      }
    } catch (error) {
      toast.error('保存に失敗しました');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveRegistrationBonus = async (e) => {
    e.preventDefault();
    const value = e.target.registration_bonus_points.value;
    await saveSetting(
      'registration_bonus_points',
      value,
      '新規登録ボーナスポイント',
      'ユーザーが新規登録完了時に付与されるPPポイント',
      'points',
      'number'
    );
  };

  const registrationBonusSetting = getSetting('registration_bonus_points');
  const registrationBonusValue = registrationBonusSetting?.setting_value || '100';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ポイント設定 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-pink-500" />
            ポイント設定
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveRegistrationBonus} className="space-y-4">
            <div>
              <Label>新規登録ボーナスポイント</Label>
              <Input
                name="registration_bonus_points"
                type="number"
                min="0"
                defaultValue={registrationBonusValue}
                placeholder="100"
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">
                ユーザーが新規登録（SMS認証完了）時に自動付与されるPPポイント
              </p>
            </div>
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? '保存中...' : '保存'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}