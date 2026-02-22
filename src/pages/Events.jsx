import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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



  const upcomingEvents = events.filter(e => e.status === 'upcoming');
  const liveEvents = events.filter(e => e.status === 'live');
  const pastEvents = events.filter(e => e.status === 'completed');

  const getCastNames = (castIds) => {
    if (!castIds || castIds.length === 0) return [];
    return castIds
      .map(id => casts.find(c => c.id === id))
      .filter(Boolean);
  };

  const EventCard = ({ event }) => {
    const eventCasts = getCastNames(event.cast_ids);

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
            </div>

            {eventCasts.length > 0 && (
              <div className="mt-auto">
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
            {/* 今日のイベント */}
            {upcomingEvents.filter(e => {
              const today = new Date();
              const eventDate = new Date(e.event_date);
              return eventDate.toDateString() === today.toDateString();
            }).length > 0 ? (
              upcomingEvents.filter(e => {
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
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{new Date(event.event_date).toLocaleString('ja-JP', { hour: '2-digit', minute: '2-digit' })}〜</span>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">今日のイベントはありません</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="upcoming">
            <div className="space-y-4">
              {upcomingEvents.filter(e => {
                const today = new Date();
                const eventDate = new Date(e.event_date);
                const weekFromNow = new Date(today);
                weekFromNow.setDate(weekFromNow.getDate() + 7);
                return eventDate > today && eventDate <= weekFromNow && eventDate.toDateString() !== today.toDateString();
              }).length > 0 ? (
                upcomingEvents.filter(e => {
                  const today = new Date();
                  const eventDate = new Date(e.event_date);
                  const weekFromNow = new Date(today);
                  weekFromNow.setDate(weekFromNow.getDate() + 7);
                  return eventDate > today && eventDate <= weekFromNow && eventDate.toDateString() !== today.toDateString();
                }).map(event => (
                  <EventCard key={event.id} event={event} />
                ))
              ) : (
                <Card className="p-12 text-center">
                  <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">今週のイベントはありません</p>
                </Card>
              )}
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
                  <EventCard key={event.id} event={event} />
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