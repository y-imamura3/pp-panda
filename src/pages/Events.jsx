import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Calendar, Users, Clock, MapPin, Zap, CheckCircle, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import FixedBookingBar from '../components/common/FixedBookingBar';

export default function Events() {
  const [currentUser, setCurrentUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(u => setCurrentUser(u)).catch(() => {});
  }, []);

  const { data: events = [] } = useQuery({
    queryKey: ['events'],
    queryFn: () => base44.entities.Event.list('-event_date'),
  });

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: myParticipations = [] } = useQuery({
    queryKey: ['myParticipations', currentUser?.email],
    queryFn: async () => {
      if (!currentUser) return [];
      return await base44.entities.EventParticipant.filter({ user_email: currentUser.email });
    },
    enabled: !!currentUser,
  });

  const { data: ppPoints } = useQuery({
    queryKey: ['ppPoints', currentUser?.email],
    queryFn: async () => {
      if (!currentUser) return { balance: 0 };
      const points = await base44.entities.PPPoint.filter({ user_email: currentUser.email });
      return points[0] || { balance: 0 };
    },
    enabled: !!currentUser,
  });

  const queryClient = useQueryClient();

  const joinMutation = useMutation({
    mutationFn: async ({ eventId, pointsRequired }) => {
      // Check balance
      if ((ppPoints?.balance || 0) < pointsRequired) {
        const shortage = pointsRequired - (ppPoints?.balance || 0);
        throw new Error(`PPが足りません（不足 ${shortage.toLocaleString()}pt）`);
      }

      // Create participation
      await base44.entities.EventParticipant.create({
        event_id: eventId,
        user_email: currentUser.email,
        points_paid: pointsRequired,
      });

      // Update event participant count
      const event = events.find(e => e.id === eventId);
      await base44.entities.Event.update(eventId, {
        current_participants: (event.current_participants || 0) + 1,
      });

      // Deduct points
      if (pointsRequired > 0 && ppPoints?.id) {
        await base44.entities.PPPoint.update(ppPoints.id, {
          balance: (ppPoints.balance || 0) - pointsRequired,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['myParticipations'] });
      queryClient.invalidateQueries({ queryKey: ['ppPoints'] });
      toast.success('イベントに参加登録しました！');
    },
    onError: (error) => {
      const isPPShortage = error.message?.includes('PPが足りません');
      toast.error(error.message || '参加登録に失敗しました', {
        ...(isPPShortage && {
          action: {
            label: '今すぐチャージ →',
            onClick: () => window.location.href = createPageUrl('UserProfile'),
          },
        }),
      });
    },
  });

  const upcomingEvents = events.filter(e => e.status === 'upcoming');
  const liveEvents = events.filter(e => e.status === 'live');
  const pastEvents = events.filter(e => e.status === 'completed');

  const getCastNames = (castIds) => {
    if (!castIds || castIds.length === 0) return [];
    return castIds
      .map(id => casts.find(c => c.id === id))
      .filter(Boolean);
  };

  const isParticipating = (eventId) => {
    return myParticipations.some(p => p.event_id === eventId);
  };

  const EventCard = ({ event, showJoinButton = true }) => {
    const eventCasts = getCastNames(event.cast_ids);
    const participating = isParticipating(event.id);
    const isFull = event.max_participants && event.current_participants >= event.max_participants;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -5 }}
        className="h-full"
      >
        <Card className="overflow-hidden h-full flex flex-col">
          {event.thumbnail_url && (
            <div className="relative h-48">
              <img
                src={event.thumbnail_url}
                alt={event.title}
                className="w-full h-full object-cover"
              />
              {event.status === 'live' && (
                <div className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1 animate-pulse">
                  <span className="w-2 h-2 bg-white rounded-full"></span>
                  LIVE
                </div>
              )}
              {event.is_featured && (
                <div className="absolute top-3 right-3 bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-sm font-bold">
                  注目
                </div>
              )}
            </div>
          )}
          
          <div className="p-6 flex-1 flex flex-col">
            <h3 className="text-xl font-bold text-gray-900 mb-2">{event.title}</h3>
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Calendar className="w-4 h-4 text-pink-500" />
                {new Date(event.event_date).toLocaleString('ja-JP', {
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
              
              {event.duration_minutes && (
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Clock className="w-4 h-4 text-blue-500" />
                  {event.duration_minutes}分
                </div>
              )}

              {event.location && (
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <MapPin className="w-4 h-4 text-green-500" />
                  {event.location}
                </div>
              )}

              {event.stream_url && (
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Video className="w-4 h-4 text-purple-500" />
                  オンライン配信
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Users className="w-4 h-4 text-orange-500" />
                {event.current_participants || 0}人参加
                {event.max_participants && ` / ${event.max_participants}人`}
              </div>
            </div>

            {eventCasts.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-2">出演</p>
                <div className="flex flex-wrap gap-2">
                  {eventCasts.map((cast) => (
                    <Link
                      key={cast.id}
                      to={`${createPageUrl('CastProfile')}?id=${cast.id}`}
                      className="flex items-center gap-2 bg-pink-50 border border-pink-200 rounded-full px-3 py-1 hover:bg-pink-100 transition"
                    >
                      {cast.photo_url && (
                        <img src={cast.photo_url} alt={cast.name} className="w-6 h-6 rounded-full object-cover" />
                      )}
                      <span className="text-sm font-medium text-gray-900">{cast.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-auto">
              {participating ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2 text-green-700">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">参加登録済み</span>
                </div>
              ) : showJoinButton && event.status === 'upcoming' ? (
                <Button
                  onClick={() => {
                    if (!currentUser) {
                      base44.auth.redirectToLogin();
                      return;
                    }
                    joinMutation.mutate({
                      eventId: event.id,
                      pointsRequired: event.points_required || 0,
                    });
                  }}
                  disabled={isFull || joinMutation.isPending}
                  className="w-full bg-gradient-to-r from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600"
                >
                  {isFull ? '満員' : event.points_required > 0 ? `参加する (${event.points_required} pt)` : '参加する'}
                </Button>
              ) : event.status === 'live' && event.stream_url ? (
                <Button
                  onClick={() => window.open(event.stream_url, '_blank')}
                  className="w-full bg-gradient-to-r from-red-400 to-red-500 hover:from-red-500 hover:to-red-600"
                >
                  <Video className="w-4 h-4 mr-2" />
                  配信を見る
                </Button>
              ) : null}
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-purple-50 pb-24 md:pb-16">
      <div className="container mx-auto px-4 py-8 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
            ✨ 今日のおすすめ
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            今日のお得な時間・イベント・新人パンダをチェック
          </p>
        </motion.div>

        <Tabs defaultValue="today" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="today">今日のおすすめ</TabsTrigger>
            <TabsTrigger value="upcoming">近日（今週）</TabsTrigger>
            <TabsTrigger value="past">過去</TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="space-y-4">
            {/* タイムセール */}
            <Card className="p-6 border-l-4 border-pink-500">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-pink-500" />
                  <h3 className="text-lg font-bold text-gray-900">⏰ 今夜のごほうびタイム</h3>
                </div>
              </div>
              <p className="text-gray-700 mb-3">本日 19:00〜21:00 スタンダードコース以上 2,000円OFF</p>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                <Clock className="w-4 h-4" />
                <span>期限：本日21:00まで</span>
              </div>
              <Link to={createPageUrl('Booking')}>
                <Button className="w-full bg-gradient-to-r from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600">
                  この条件でWEB予約する
                </Button>
              </Link>
            </Card>

            {/* 今日のイベント */}
            {upcomingEvents.filter(e => {
              const today = new Date();
              const eventDate = new Date(e.event_date);
              return eventDate.toDateString() === today.toDateString();
            }).map(event => (
              <Card key={event.id} className="p-6 border-l-4 border-purple-500">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-5 h-5 text-purple-500" />
                    <h3 className="text-lg font-bold text-gray-900">🎪 {event.title}</h3>
                  </div>
                  {event.is_featured && (
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full">注目</span>
                  )}
                </div>
                <p className="text-gray-700 mb-3">{event.description}</p>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                  <Clock className="w-4 h-4" />
                  <span>{new Date(event.event_date).toLocaleString('ja-JP', { hour: '2-digit', minute: '2-digit' })}〜</span>
                </div>
                <Button
                  onClick={() => {
                    if (!currentUser) {
                      base44.auth.redirectToLogin();
                      return;
                    }
                    joinMutation.mutate({
                      eventId: event.id,
                      pointsRequired: event.points_required || 0,
                    });
                  }}
                  className="w-full bg-gradient-to-r from-purple-400 to-purple-500 hover:from-purple-500 hover:to-purple-600"
                >
                  イベントで予約する
                </Button>
              </Card>
            ))}

            {/* 新人パンダ速報 */}
            <Card className="p-6 border-l-4 border-blue-500">
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-bold text-gray-900">🐼 新人パンダ速報</h3>
              </div>
              <div className="space-y-3 mb-4">
                {casts.filter(c => c.is_new).slice(0, 3).map(cast => (
                  <div key={cast.id} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                    {cast.photo_url && (
                      <img src={cast.photo_url} alt={cast.name} className="w-12 h-12 rounded-full object-cover" />
                    )}
                    <div className="flex-1">
                      <p className="font-bold text-gray-900">NEW：{cast.name}</p>
                      <p className="text-xs text-gray-600">{cast.personality}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to={createPageUrl('Home') + '#cast'}>
                <Button variant="outline" className="w-full border-blue-500 text-blue-600 hover:bg-blue-50">
                  新人パンダを見にいく
                </Button>
              </Link>
            </Card>
          </TabsContent>

          <TabsContent value="upcoming">
            <div className="space-y-4">
              <Card className="p-6 border-l-4 border-green-500">
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="w-5 h-5 text-green-500" />
                  <h3 className="text-lg font-bold text-gray-900">📅 週末ごほうびタイム</h3>
                </div>
                <p className="text-gray-700 mb-3">今週土日限定 全コース10%OFF</p>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                  <Clock className="w-4 h-4" />
                  <span>期限：今週日曜 24:00まで</span>
                </div>
                <Link to={createPageUrl('Booking')}>
                  <Button className="w-full bg-gradient-to-r from-green-400 to-green-500 hover:from-green-500 hover:to-green-600">
                    週末を予約する
                  </Button>
                </Link>
              </Card>

              {upcomingEvents.filter(e => {
                const today = new Date();
                const eventDate = new Date(e.event_date);
                return eventDate > today && eventDate.toDateString() !== today.toDateString();
              }).slice(0, 5).map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="past">
            {pastEvents.length === 0 ? (
              <Card className="p-12 text-center">
                <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">過去のイベントはありません</p>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pastEvents.map((event) => (
                  <EventCard key={event.id} event={event} showJoinButton={false} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Fixed Booking Bar - Mobile */}
      <FixedBookingBar />
    </div>
  );
}