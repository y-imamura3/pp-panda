import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Calendar, Star, Sparkles, ChevronLeft, AlertCircle, Zap } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Skeleton } from '@/components/ui/skeleton';
import PhotoGallery from '../components/cast/PhotoGallery';
import FavoriteButton from '../components/cast/FavoriteButton';
import ReviewSection from '../components/cast/ReviewSection';
import SkillSummary from '../components/cast/SkillSummary';
import RatingDisplay from '../components/cast/RatingDisplay';
import VideoIntroduction from '../components/cast/VideoIntroduction';
import TagsSection from '../components/cast/TagsSection';
import ReviewForm from '../components/cast/ReviewForm';
import ReviewSubmissionForm from '../components/reviews/ReviewSubmissionForm';
import ReviewsList from '../components/reviews/ReviewsList';
import RatingBadge from '../components/reviews/RatingBadge';
import CastProfileTabs from '../components/cast/CastProfileTabs';
import SpecialSkills from '../components/cast/SpecialSkills';
import BehindTheScenesGallery from '../components/cast/BehindTheScenesGallery';
import FanQA from '../components/cast/FanQA';
import AboutSection from '../components/cast/AboutSection';
import TopReviewsSection from '../components/cast/TopReviewsSection';
import AvailabilityDisplay from '../components/cast/AvailabilityDisplay.jsx';
import BustDisplay from '../components/cast/BustDisplay';
import CastSummary from '../components/cast/CastSummary';
import FavoriteTags from '../components/cast/FavoriteTags';
import GiftButton from '../components/oshikatsu/GiftButton';
import GiftPurchaseModal from '../components/gifts/GiftPurchaseModal';
import DirectTip from '../components/oshikatsu/DirectTip';
import GiftBundleSelector from '../components/oshikatsu/GiftBundleSelector';
import OshiKatsuBar from '../components/oshikatsu/OshiKatsuBar';
import OshiKatsuActionBar from '../components/oshikatsu/OshiKatsuActionBar';
import FixedOshiKatsuButtons from '../components/oshikatsu/FixedOshiKatsuButtons';
import FanLevelDisplay from '../components/fan-level/FanLevelDisplay';
import TopSupporters from '../components/oshikatsu/TopSupporters';
import SupporterRanking from '../components/oshikatsu/SupporterRanking';
import GiftRecommendations from '../components/oshikatsu/GiftRecommendations';
import ExclusiveContent from '../components/oshikatsu/ExclusiveContent.jsx';
import StatusBadge from '../components/cast/StatusBadge';
import { Button } from '@/components/ui/button';

      export default function CastProfile() {
          const [searchParams] = useSearchParams();
          const castId = searchParams.get('id');
          const [expandedSection, setExpandedSection] = useState(null);
          const [showGiftSelector, setShowGiftSelector] = useState(false);
          const [selectedGiftForPurchase, setSelectedGiftForPurchase] = useState(null);
          const [isFavorite, setIsFavorite] = useState(false);
          const [showTipModal, setShowTipModal] = useState(false);
          const [showBundleSelector, setShowBundleSelector] = useState(false);

          // Check if user has favorited this cast
          const { data: favorites = [] } = useQuery({
            queryKey: ['favorites', castId],
            queryFn: async () => {
              const user = await base44.auth.me().catch(() => null);
              if (!user) return [];
              return await base44.entities.Favorite.filter({ user_email: user.email, cast_id: castId });
            },
            enabled: !!castId,
          });

          const isOshi = favorites.length > 0;

          React.useEffect(() => {
            window.scrollTo(0, 0);
          }, [castId]);

  const { data: cast, isLoading } = useQuery({
    queryKey: ['cast', castId],
    queryFn: async () => {
      const casts = await base44.entities.Cast.list();
      return casts.find(c => c.id === castId);
    },
    enabled: !!castId,
  });

  // Fetch cast schedule for today
  const { data: todaySchedule } = useQuery({
    queryKey: ['castSchedule', castId],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      const schedules = await base44.entities.CastSchedule.filter({
        cast_id: castId,
        schedule_date: today,
      });
      return schedules[0] || null;
    },
    enabled: !!castId,
  });

  // Determine actual status based on schedule
  const actualStatus = useMemo(() => {
    if (!cast) return null;
    if (!todaySchedule) return null;

    // 予約不可の場合
    if (todaySchedule.status === 'unavailable') {
      return 'full'; // 満員御礼
    }

    // 出勤予定の場合のみ時間チェック
    if (todaySchedule.status !== 'scheduled') return null;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    if (todaySchedule.start_time && todaySchedule.end_time) {
      const [startHour, startMin] = todaySchedule.start_time.split(':').map(Number);
      const [endHour, endMin] = todaySchedule.end_time.split(':').map(Number);
      const startTime = startHour * 60 + startMin;
      const endTime = endHour * 60 + endMin;

      if (currentTime >= startTime && currentTime <= endTime) {
        return 'working'; // 出勤中
      } else if (currentTime < startTime) {
        return 'scheduled'; // 出勤予定
      }
    }

    return null;
  }, [cast, todaySchedule]);

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', castId],
    queryFn: async () => {
      return await base44.entities.Review.filter({ cast_id: castId });
    },
    enabled: !!castId,
  });

  const { data: ppPoints = { balance: 0 } } = useQuery({
    queryKey: ['ppPoints'],
    queryFn: async () => {
      const user = await base44.auth.me();
      if (!user) return { balance: 0 };
      const points = await base44.entities.PPPoint.filter({ user_email: user.email });
      return points[0] || { balance: 0 };
    },
  });

  const ratingStats = useMemo(() => {
    if (!reviews.length) return { average: 0, count: 0 };
    const total = reviews.reduce((sum, r) => sum + (r.rating || 0), 0);
    return {
      average: total / reviews.length,
      count: reviews.length,
    };
  }, [reviews]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-8" />
          <Skeleton className="h-[600px] rounded-3xl mb-8" />
          <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="h-40 rounded-3xl" />
            <Skeleton className="h-40 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!cast) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
        <div className="text-center">
          <span className="text-6xl block mb-4">💖</span>
          <p className="text-gray-500">キャストが見つかりませんでした</p>
          <Link to={createPageUrl('Home')} className="text-pink-500 hover:text-pink-600 mt-4 inline-block">
            トップに戻る
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-pink-50 pb-28 md:pb-0">
      {/* Header */}
      <div className="bg-white border-b border-pink-100 sticky top-14 md:top-20 z-10 shadow-sm">
        <div className="container mx-auto px-3 md:px-4 py-3 md:py-4">
          <Link 
            to={createPageUrl('Home')}
            className="inline-flex items-center gap-1 md:gap-2 text-gray-600 hover:text-pink-500 transition-colors text-sm md:text-base"
          >
            <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
            <span>パンダたちに戻る</span>
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-3 md:px-4 py-6 md:py-12">
        <div className="max-w-6xl mx-auto">
          {/* Status Alert - Real-time availability */}
          {cast.status === 'On Break' && (
            <motion.div
              className="mb-6 p-4 md:p-6 bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200 rounded-2xl flex items-start gap-3"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="text-2xl flex-shrink-0">🔴</span>
              <div>
                <p className="font-bold text-red-900">現在お休み中です</p>
                <p className="text-sm text-red-800 mt-1">別日のご予約をお気軽にどうぞ</p>
              </div>
            </motion.div>
          )}

          {/* Hero Section - Full Width Photo with Overlay Info */}
          <motion.div
            className="mb-6 md:mb-12"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="relative rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl shadow-pink-200/50 h-[400px] md:h-[600px]">
              {(cast.gallery_photos && cast.gallery_photos.length > 0 && cast.gallery_photos[0].url) || cast.photo_url ? (
                <img 
                  src={(cast.gallery_photos && cast.gallery_photos.length > 0 && cast.gallery_photos[0].url) || cast.photo_url}
                  alt={cast.name}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-pink-200 to-pink-300 flex items-center justify-center">
                  <span className="text-9xl">💖</span>
                </div>
              )}

              {/* Badges */}
              <div className="absolute top-3 left-3 md:top-6 md:left-6 flex flex-wrap gap-1.5 md:gap-2">
              {cast.is_new && (
                <span className="bg-gradient-to-r from-pink-400 to-pink-500 text-white px-2.5 py-1 md:px-4 md:py-2 rounded-full text-xs md:text-sm font-medium shadow-lg">
                  NEW
                </span>
              )}
              {cast.is_recommended && (
                <span className="bg-gradient-to-r from-amber-400 to-orange-400 text-white px-2.5 py-1 md:px-4 md:py-2 rounded-full text-xs md:text-sm font-medium flex items-center gap-1 shadow-lg">
                  <Star className="w-3 h-3 md:w-4 md:h-4 fill-current" /> おすすめ
                </span>
              )}
              </div>

              {/* Overlay Info at Bottom */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-4 md:p-8">
                <div className="flex items-end gap-2 md:gap-4 mb-2 md:mb-3">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-2xl md:text-5xl font-bold text-white mb-1 md:mb-2">
                      {cast.name}
                    </h1>
                    {cast.nickname && (
                      <p className="text-base md:text-2xl text-pink-200 font-medium italic">（{cast.nickname}）</p>
                    )}
                  </div>
                  <BustDisplay bust={cast.bust} bustTexture={cast.bust_texture} />
                </div>
                {cast.personality && (
                <p className="text-white/90 text-xs md:text-sm mb-1 md:mb-0">✦ {cast.personality}</p>
                )}
                <div className="mt-2 md:mt-3 flex items-center gap-3">
                {actualStatus === 'working' && (
                  <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                    <span className="inline-block w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    <span className="text-white text-xs font-semibold">出勤中</span>
                  </div>
                )}
                {actualStatus === 'scheduled' && (
                  <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                    <span className="inline-block w-2 h-2 bg-blue-400 rounded-full"></span>
                    <span className="text-white text-xs font-semibold">出勤予定</span>
                  </div>
                )}
                {actualStatus === 'full' && (
                  <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                    <span className="inline-block w-2 h-2 bg-red-400 rounded-full"></span>
                    <span className="text-white text-xs font-semibold">満員御礼</span>
                  </div>
                )}
                {ratingStats.count > 0 && (
                  <RatingDisplay 
                    rating={ratingStats.average}
                    count={ratingStats.count}
                    size="sm"
                  />
                )}
                </div>
                </div>
                </div>
                </motion.div>

          {/* Fan Level Display */}
          <FanLevelDisplay castId={castId} />

          {/* PC用予約CTA */}
          <motion.div
            className="hidden md:block mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-6 flex items-center justify-between">
              <div className="text-white">
                <h3 className="text-2xl font-bold mb-1">{cast.name}に会いませんか？</h3>
                <p className="text-white/90">まずはお電話、またはWEB予約で空き状況をご確認ください</p>
              </div>
              <div className="flex gap-3">
                <a
                  href="tel:03-5791-7563"
                  className="bg-white text-pink-600 px-6 py-3 rounded-xl font-bold hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <span>📞</span>
                  電話予約
                </a>
                <Link
                  to={`${createPageUrl('Booking')}?cast=${castId}`}
                  className="bg-blue-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-600 hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <span>🗓️</span>
                  WEB予約
                </Link>
              </div>
            </div>
          </motion.div>

          {/* 3行要約 */}
          <CastSummary cast={cast} />

          {/* Main Action Bar - Favorite & Oshi Registration */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <OshiKatsuActionBar
              castId={castId}
              castName={cast.name}
              onGiftClick={() => setShowBundleSelector(true)}
            />
            <p className="text-xs text-gray-500 text-center mt-2">
              推しにすると、専用メニュー＆限定コンテンツが開きます
            </p>
          </motion.div>

          <GiftRecommendations cast={cast} onSelectGift={setSelectedGiftForPurchase} />

          {/* Video Introduction */}
           {cast.video_url && (
             <VideoIntroduction videoUrl={cast.video_url} castName={cast.name} />
           )}

           {/* Today's Mood */}
           {cast.mood_message && (
             <motion.div
               className="mb-6 md:mb-12"
               initial={{ opacity: 0, y: 30 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
             >
               <div className="bg-gradient-to-br from-pink-100 to-pink-50 rounded-xl md:rounded-2xl p-4 md:p-8 border border-pink-200">
                 <div className="flex items-center gap-2 mb-2 md:mb-3">
                   <Sparkles className="w-4 h-4 md:w-6 md:h-6 text-pink-500" />
                   <span className="text-xs md:text-sm font-medium text-pink-600">今日のひとこと</span>
                 </div>
                 <p className="text-gray-700 leading-relaxed text-sm md:text-lg italic">"{cast.mood_message}"</p>
                 <p className="text-sm text-pink-600 mt-3">今日も、ゆっくりで大丈夫ですよ。</p>
               </div>
             </motion.div>
           )}

           {/* Supporter Ranking Section */}
           <SupporterRanking castId={castId} castName={cast.name} />

           {/* Exclusive Content Section */}
           <ExclusiveContent castId={castId} castName={cast.name} />

           {/* Top Supporters Section */}
           <TopSupporters castId={castId} castName={cast.name} />

           {/* Gift Section - Moved Up */}
            {showGiftSelector && (
              <GiftButton 
                castId={castId} 
                show={showGiftSelector}
                onClose={() => setShowGiftSelector(false)}
              />
            )}

          {/* 好きなもの（タグ表示） */}
          <FavoriteTags cast={cast} />

          {/* わたしについて（アコーディオン） */}
          <AboutSection cast={cast} />

          {/* Tags Section */}
          <TagsSection tags={cast.tags} castName={cast.name} />

          {/* Availability Display */}
          <div id="cast-schedule">
            <AvailabilityDisplay scheduleEntries={cast.schedule_entries || []} castId={cast.id} />
          </div>

          {/* Special Skills Section */}
          <motion.div
            className="mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <SpecialSkills castId={castId} castName={cast.name} cast={cast} />
          </motion.div>

          {/* Info Grid - Compact 2-column for age/height */}
          <motion.div
           className="mb-12"
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
          >
           <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {cast.age && (
              <div className="bg-white rounded-2xl p-6 border border-pink-100 shadow-sm text-center">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">年齢</p>
                <p className="text-3xl font-bold text-gray-800">{cast.age}</p>
                <p className="text-sm text-gray-500 mt-1">歳</p>
              </div>
            )}
            {cast.height && (
              <div className="bg-white rounded-2xl p-6 border border-pink-100 shadow-sm text-center">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">身長</p>
                <p className="text-3xl font-bold text-gray-800">{cast.height}</p>
                <p className="text-sm text-pink-600 mt-1">（ぎゅっと）</p>
              </div>
            )}
            {cast.charm_point && (
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-6 border border-pink-100 shadow-sm text-center col-span-2 md:col-span-1">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">チャーム</p>
                <p className="font-medium text-gray-800 text-sm">{cast.charm_point}</p>
              </div>
            )}
          </div>
          </motion.div>

          {/* Photo Gallery */}
          {cast.gallery_photos && cast.gallery_photos.length > 0 && (
            <motion.div
              className="mb-12"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-gradient-to-br from-white to-pink-50 rounded-3xl p-6 md:p-10 border border-pink-100 shadow-lg shadow-pink-100/30">
                <div className="flex items-center gap-2 mb-6">
                  <span className="text-2xl">📸</span>
                  <h2 className="text-2xl font-bold text-gray-800">フォトギャラリー</h2>
                </div>
                <PhotoGallery photos={cast.gallery_photos} />
              </div>
            </motion.div>
          )}

          {/* Behind the Scenes */}
          <BehindTheScenesGallery 
            media={cast.behind_the_scenes_media} 
            castName={cast.name} 
          />

          {/* Fan Q&A */}
          <FanQA castId={castId} castName={cast.name} />



          {/* AI Skill Summary */}
          <motion.div
            className="mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <SkillSummary castId={castId} castName={cast.name} />
          </motion.div>

          {/* Top Reviews Section */}
          <TopReviewsSection castId={castId} castName={cast.name} />




          </div>
          </div>

          {/* Fixed Bottom CTA Bar - Mobile (3 Buttons) */}
          <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-gray-200 shadow-lg p-2 md:hidden">
            <div className="container mx-auto">
              <div className="grid grid-cols-3 gap-2">
                <a
                  href="tel:03-5791-7563"
                  className="flex flex-col items-center justify-center bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-xl py-3 font-bold text-xs active:scale-95 transition-all"
                >
                  <span className="text-lg mb-1">📞</span>
                  <span>電話予約</span>
                </a>
                <Link
                  to={`${createPageUrl('GiftShop')}?cast=${castId}`}
                  className="flex flex-col items-center justify-center bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl py-3 font-bold text-xs active:scale-95 transition-all"
                >
                  <span className="text-lg mb-1">🎁</span>
                  <span>ギフト</span>
                </Link>
                <Link
                  to={`${createPageUrl('Booking')}?cast=${castId}`}
                  className="flex flex-col items-center justify-center bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl py-3 font-bold text-xs active:scale-95 transition-all"
                >
                  <span className="text-lg mb-1">🗓️</span>
                  <span>WEB予約</span>
                </Link>
              </div>
              <div className="text-center text-[10px] text-gray-500 mt-1">
                📞 受付時間（電話対応）11:00〜20:00
              </div>
            </div>
          </div>

          {selectedGiftForPurchase && (
              <GiftPurchaseModal 
                  gift={selectedGiftForPurchase}
                  cast={cast}
                  onClose={() => setSelectedGiftForPurchase(null)}
              />
          )}

          {showTipModal && cast && (
            <DirectTip 
              cast={cast}
              onClose={() => setShowTipModal(false)}
            />
          )}

          {showBundleSelector && cast && (
            <GiftBundleSelector
              castId={cast.id}
              ppBalance={ppPoints?.balance || 0}
              onSendGift={async (giftData) => {
                const user = await base44.auth.me();
                if (!user) {
                  base44.auth.redirectToLogin();
                  return;
                }

                // ポイント残高チェック
                const currentPoints = await base44.entities.PPPoint.filter({ user_email: user.email });
                const currentBalance = currentPoints[0]?.balance || 0;
                
                if (currentBalance < giftData.points) {
                  throw new Error('ポイント残高が不足しています');
                }

                // ギフト送信
                await base44.entities.Gift.create({
                  ...giftData,
                  from_email: user.email,
                });

                // ポイント消費
                const newBalance = currentBalance - giftData.points;
                await base44.entities.PPPoint.update(currentPoints[0].id, {
                  balance: newBalance,
                  total_gifted: (currentPoints[0].total_gifted || 0) + giftData.points,
                });

                // 履歴保存
                await base44.entities.PPPointTransaction.create({
                  user_email: user.email,
                  transaction_type: 'gift',
                  amount: -giftData.points,
                  balance_after: newBalance,
                  description: `${cast.name}へギフト送信`,
                  related_entity_type: 'gift',
                });
              }}
              onClose={() => setShowBundleSelector(false)}
            />
          )}


          </div>
          );
          }