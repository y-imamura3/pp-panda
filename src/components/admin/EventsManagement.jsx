import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, Calendar, Users, Edit, Trash2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import EventForm from './EventForm';

export default function EventsManagement() {
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const queryClient = useQueryClient();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => base44.entities.Event.list('-event_date'),
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (eventId) => base44.entities.Event.delete(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success('イベントを削除しました');
    },
    onError: () => {
      toast.error('削除に失敗しました');
    },
  });

  const handleEdit = (event) => {
    setEditingEvent(event);
    setShowForm(true);
  };

  const handleDelete = (eventId) => {
    if (confirm('このイベントを削除してもよろしいですか？')) {
      deleteMutation.mutate(eventId);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      upcoming: 'bg-blue-100 text-blue-800',
      live: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    const labels = {
      upcoming: '開催予定',
      live: '配信中',
      completed: '終了',
      cancelled: 'キャンセル',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const getCastNames = (castIds) => {
    if (!castIds || castIds.length === 0) return '未設定';
    return castIds
      .map(id => casts.find(c => c.id === id)?.name)
      .filter(Boolean)
      .join(', ');
  };

  if (showForm) {
    return (
      <EventForm
        event={editingEvent}
        casts={casts}
        onClose={() => {
          setShowForm(false);
          setEditingEvent(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">イベント管理</h2>
          <p className="text-gray-600 mt-1">配信・イベントを作成・管理</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-blue-400 to-blue-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          新規イベント
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto" />
        </div>
      ) : events.length === 0 ? (
        <Card className="p-12 text-center bg-gray-50">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">イベントがまだありません</p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            最初のイベントを作成
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4">
          {events.map((event, idx) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex gap-4">
                  {event.thumbnail_url && (
                    <img
                      src={event.thumbnail_url}
                      alt={event.title}
                      className="w-32 h-32 object-cover rounded-lg flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-bold text-gray-900 truncate">
                            {event.title}
                          </h3>
                          {getStatusBadge(event.status)}
                          {event.is_featured && (
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                              注目
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2">{event.description}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                      <div>
                        <p className="text-xs text-gray-500">開催日時</p>
                        <p className="text-sm font-medium">
                          {new Date(event.event_date).toLocaleString('ja-JP', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">出演キャスト</p>
                        <p className="text-sm font-medium truncate">{getCastNames(event.cast_ids)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">参加者</p>
                        <p className="text-sm font-medium">
                          {event.current_participants || 0}
                          {event.max_participants && ` / ${event.max_participants}`}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">必要ポイント</p>
                        <p className="text-sm font-medium">{event.points_required || 0} pt</p>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(event)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        編集
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(event.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        削除
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}