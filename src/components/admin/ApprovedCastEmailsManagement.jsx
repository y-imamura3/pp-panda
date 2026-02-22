import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Mail, CheckCircle, Clock, XCircle } from 'lucide-react';

export default function ApprovedCastEmailsManagement() {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    cast_name: '',
    cast_id: '',
    notes: ''
  });

  const queryClient = useQueryClient();

  const { data: approvedEmails = [], isLoading } = useQuery({
    queryKey: ['approvedCastEmails'],
    queryFn: () => base44.entities.ApprovedCastEmail.list('-created_date')
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list('name')
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ApprovedCastEmail.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['approvedCastEmails']);
      setFormData({ email: '', cast_name: '', cast_id: '', notes: '' });
      setIsAdding(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ApprovedCastEmail.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['approvedCastEmails']);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.email) {
      createMutation.mutate(formData);
    }
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    registered: 'bg-green-100 text-green-800',
    cancelled: 'bg-gray-100 text-gray-800'
  };

  const statusLabels = {
    pending: '登録待ち',
    registered: '登録済み',
    cancelled: 'キャンセル'
  };

  const statusIcons = {
    pending: <Clock className="w-4 h-4" />,
    registered: <CheckCircle className="w-4 h-4" />,
    cancelled: <XCircle className="w-4 h-4" />
  };

  if (isLoading) {
    return <div className="text-center py-8">読み込み中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">キャスト承認済みメールアドレス管理</h2>
        <Button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-pink-600 hover:bg-pink-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          メールアドレス追加
        </Button>
      </div>

      {isAdding && (
        <Card>
          <CardHeader>
            <CardTitle>新しいメールアドレスを追加</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>メールアドレス *</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="example@email.com"
                  required
                />
              </div>
              <div>
                <Label>キャストを選択</Label>
                <Select
                  value={formData.cast_id}
                  onValueChange={(value) => {
                    const selectedCast = casts.find(c => c.id === value);
                    setFormData({ 
                      ...formData, 
                      cast_id: value,
                      cast_name: selectedCast?.name || ''
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="キャストを選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    {casts.map((cast) => (
                      <SelectItem key={cast.id} value={cast.id}>
                        {cast.name} {cast.nickname && `(${cast.nickname})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>キャスト名（参考用）</Label>
                <Input
                  value={formData.cast_name}
                  onChange={(e) => setFormData({ ...formData, cast_name: e.target.value })}
                  placeholder="例：さくら"
                />
              </div>
              <div>
                <Label>備考</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="メモや備考を記入"
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? '追加中...' : '追加'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAdding(false);
                    setFormData({ email: '', cast_name: '', cast_id: '', notes: '' });
                  }}
                >
                  キャンセル
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {approvedEmails.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 text-gray-500">
              承認済みメールアドレスがありません
            </CardContent>
          </Card>
        ) : (
          approvedEmails.map((email) => (
            <Card key={email.id}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Mail className="w-5 h-5 text-pink-600" />
                      <span className="font-semibold text-gray-800">{email.email}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${statusColors[email.status]}`}>
                        {statusIcons[email.status]}
                        {statusLabels[email.status]}
                      </span>
                    </div>
                    {email.cast_name && (
                      <p className="text-sm text-gray-600 ml-8">キャスト名: {email.cast_name}</p>
                    )}
                    {email.cast_id && (
                      <p className="text-sm text-gray-600 ml-8">キャストID: {email.cast_id}</p>
                    )}
                    {email.notes && (
                      <p className="text-sm text-gray-500 ml-8 mt-1">備考: {email.notes}</p>
                    )}
                    {email.registered_at && (
                      <p className="text-xs text-gray-400 ml-8 mt-1">
                        登録日時: {new Date(email.registered_at).toLocaleString('ja-JP')}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 ml-8">
                      追加日: {new Date(email.created_date).toLocaleString('ja-JP')}
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      if (confirm('このメールアドレスを削除しますか？')) {
                        deleteMutation.mutate(email.id);
                      }
                    }}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">使い方</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• キャストとして登録を許可するメールアドレスをここに追加します</li>
          <li>• 追加されたメールアドレスのみがキャスト登録ページから登録できます</li>
          <li>• 登録が完了すると、ステータスが自動的に「登録済み」に更新されます</li>
        </ul>
      </div>
    </div>
  );
}