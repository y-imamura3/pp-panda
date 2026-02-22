import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Search, Calendar } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import CastFormEnhanced from './CastFormEnhanced';
import CastScheduleEditor from './CastScheduleEditor';

export default function CastsManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCast, setSelectedCast] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showScheduleEditor, setShowScheduleEditor] = useState(false);
  const [scheduleEditCast, setScheduleEditCast] = useState(null);
  const queryClient = useQueryClient();

  const { data: casts = [] } = useQuery({
    queryKey: ['admin-casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (castId) => base44.entities.Cast.delete(castId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-casts'] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ castId, status }) => base44.entities.Cast.update(castId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-casts'] });
    },
  });

  const filteredCasts = casts.filter(cast =>
    cast.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cast.nickname?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCastUser = (cast) => {
    return users.find(u => u.email === cast.created_by);
  };

  const handleDelete = (castId) => {
    if (confirm('このキャストを削除してもよろしいですか？')) {
      deleteMutation.mutate(castId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <h2 className="text-gray-900 font-bold text-2xl">キャスト管理</h2>
        <Button
          onClick={() => {
            setSelectedCast(null);
            setShowForm(true);
          }}
          className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white gap-2 shadow-lg shadow-pink-200"
        >
          <Plus className="w-5 h-5" />
          新規キャスト追加
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input
          placeholder="キャスト名で検索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-pink-400 focus:ring-pink-400"
        />
      </div>

      {/* Form Modal */}
      {showForm && (
        <CastFormEnhanced
          cast={selectedCast}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            queryClient.invalidateQueries({ queryKey: ['admin-casts'] });
          }}
        />
      )}

      {/* Schedule Editor Modal */}
      {showScheduleEditor && scheduleEditCast && (
        <CastScheduleEditor
          cast={scheduleEditCast}
          onClose={() => {
            setShowScheduleEditor(false);
            setScheduleEditCast(null);
          }}
          onSuccess={() => {
            setShowScheduleEditor(false);
            setScheduleEditCast(null);
            queryClient.invalidateQueries({ queryKey: ['admin-casts'] });
          }}
        />
      )}

      {/* Casts Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-pink-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">名前</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">紐付きユーザー</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">年齢</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">身長</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">性格</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">入店日</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">ステータス</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">公開状態</th>
                <th className="px-6 py-3 text-right text-gray-700 font-semibold">アクション</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCasts.map((cast) => (
                <motion.tr
                  key={cast.id}
                  className="hover:bg-pink-50/50 transition-colors"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {cast.photo_url && (
                        <img src={cast.photo_url} alt={cast.name} className="w-12 h-12 rounded-xl object-cover border-2 border-pink-100" />
                      )}
                      <div>
                        <p className="text-gray-900 font-medium">{cast.name}</p>
                        {cast.nickname && <p className="text-pink-600 text-sm">（{cast.nickname}）</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {(() => {
                      const user = getCastUser(cast);
                      return user ? (
                        <div className="space-y-1">
                          <p className="text-gray-900 text-sm font-medium">{user.email}</p>
                          {user.is_cast && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                              キャストフラグON
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">未紐付け</span>
                      );
                    })()}
                  </td>
                  <td className="px-6 py-4 text-gray-700">{cast.age}歳</td>
                  <td className="px-6 py-4 text-gray-700">{cast.height}cm</td>
                  <td className="px-6 py-4 text-gray-700 text-sm">{cast.personality}</td>
                  <td className="px-6 py-4 text-gray-700 text-sm">
                    {cast.join_date || '未設定'}
                  </td>
                  <td className="px-6 py-4">
                    <Select
                      value={cast.status || 'Available'}
                      onValueChange={(value) => updateStatusMutation.mutate({ castId: cast.id, status: value })}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Available">利用可能</SelectItem>
                        <SelectItem value="Busy">忙しい</SelectItem>
                        <SelectItem value="On Break">休憩中</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      cast.is_public ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {cast.is_public ? '公開' : '非公開'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right flex gap-2 justify-end">
                    <Button
                      onClick={() => {
                        setScheduleEditCast(cast);
                        setShowScheduleEditor(true);
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-purple-600 hover:bg-purple-50"
                      title="出勤編集"
                    >
                      <Calendar className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedCast(cast);
                        setShowForm(true);
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 hover:bg-blue-50"
                      title="情報編集"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => handleDelete(cast.id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      title="削除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}