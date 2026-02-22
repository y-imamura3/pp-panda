import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, ChevronRight, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import GachaModal from '../components/gacha/GachaModal';
import GachaResult from '../components/gacha/GachaResult';
import FixedBookingBar from '../components/common/FixedBookingBar';

export default function PandaGacha() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [gachaResult, setGachaResult] = useState(null);
  const [selectedArea, setSelectedArea] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState('60');
  const [isLoading, setIsLoading] = useState(false);
  const [rescueUsed, setRescueUsed] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => {
      setCurrentUser(u);
    }).catch(() => {});
  }, []);

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['pricePlans'],
    queryFn: () => base44.entities.PricePlan.list(),
  });

  const { data: castSchedules = [] } = useQuery({
    queryKey: ['castSchedules'],
    queryFn: () => base44.entities.CastSchedule.list(),
  });

  // Check if user already drew today
  const hasDrawnToday = useMemo(() => {
    if (!currentUser) return false;
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    // In a real app, you'd check from a Gacha entity or localStorage
    // For now, using localStorage
    const lastDraw = localStorage.getItem(`gacha_draw_${currentUser.email}`);
    if (!lastDraw) return false;
    
    const lastDrawDate = new Date(lastDraw);
    return lastDrawDate >= todayStart;
  }, [currentUser]);

  // Get eligible casts (within 3 hours, available, matching area)
  const getEligibleCasts = (area) => {
    const now = new Date();
    const threeHoursLater = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    const today = now.toISOString().split('T')[0];

    return casts.filter(cast => {
      // Check if Available
      if (cast.status !== 'Available') return false;

      // Check area match if selected
      //if (area && cast.area !== area) return false;

      // First, check CastSchedule for today's specific schedule
      const todaySchedule = castSchedules.find(
        s => s.cast_id === cast.id && s.schedule_date === today
      );

      if (todaySchedule) {
        // If today's schedule exists, use it
        if (todaySchedule.status !== 'scheduled') return false;
        
        const [startHour, startMin] = todaySchedule.start_time.split(':').map(Number);
        const startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startHour, startMin);
        
        return startTime <= threeHoursLater;
      }

      // If no CastSchedule for today, fall back to weekly schedule_entries
      if (!cast.schedule_entries || cast.schedule_entries.length === 0) return false;

      const dayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];
      const schedule = cast.schedule_entries.find(s => s.day_of_week === dayName);

      if (!schedule) return false;

      const [startHour, startMin] = schedule.start_time.split(':').map(Number);
      const startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startHour, startMin);

      return startTime <= threeHoursLater && schedule.status === 'available';
    });
  };

  const handleDraw = async (area, course) => {
    if (hasDrawnToday && !rescueUsed) {
      setShowModal(false);
      return;
    }

    setIsLoading(true);
    setSelectedArea(area);
    setSelectedCourse(course);

    const eligibleCasts = getEligibleCasts(area);

    if (eligibleCasts.length === 0) {
      setGachaResult({
        success: false,
        message: rescueUsed ? '申し訳ありません。今すぐ対応できるパンダが見つかりませんでした。' : '今すぐ対応できるパンダが見つかりませんでした。',
        isRescue: true,
      });
      setIsLoading(false);
      setShowModal(false);
      return;
    }

    // Select 3 unique casts with weighted random
    const selectedCasts = [];
    const availableCasts = [...eligibleCasts];
    
    for (let i = 0; i < Math.min(3, availableCasts.length); i++) {
      const weightedCasts = availableCasts.map(cast => ({
        cast,
        weight: cast.is_new ? 1.2 : 1,
      }));

      const totalWeight = weightedCasts.reduce((sum, item) => sum + item.weight, 0);
      let random = Math.random() * totalWeight;

      let selectedCast = weightedCasts[0].cast;
      for (const item of weightedCasts) {
        random -= item.weight;
        if (random <= 0) {
          selectedCast = item.cast;
          break;
        }
      }

      selectedCasts.push(selectedCast);
      // Remove selected cast from available pool
      const index = availableCasts.findIndex(c => c.id === selectedCast.id);
      availableCasts.splice(index, 1);
    }

    // Save draw timestamp
    localStorage.setItem(`gacha_draw_${currentUser.email}`, new Date().toISOString());

    setGachaResult({
      success: true,
      casts: selectedCasts,
      course,
      area,
      isRescue: rescueUsed,
    });

    setIsLoading(false);
    setShowModal(false);
  };

  const handleRescue = () => {
    setRescueUsed(true);
    setGachaResult(null);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white">
        {/* Login Required */}
        <div className="container mx-auto px-4 py-20">
          <motion.div 
            className="max-w-2xl mx-auto text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-6 flex justify-center">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/020485aef_ChatGPTImage20262700_08_02.png"
                alt="パンダガチャのサイコロ"
                className="w-24 h-24"
              />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">パンダガチャ</h1>
            <p className="text-gray-600 text-lg mb-8">心ほどける、まるいご縁。</p>
            
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-8 border border-purple-200 mb-8">
              <p className="text-gray-700 mb-6">ガチャは1日1回。ログインで引けます。</p>
              <Button 
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-6 text-lg h-auto rounded-xl"
                onClick={() => base44.auth.redirectToLogin(createPageUrl('PandaGacha'))}
              >
                <Sparkles className="w-5 h-5 mr-2" />
                ログインして引く
              </Button>
            </div>

            <Link to={createPageUrl('Home')} className="text-pink-600 hover:text-pink-700 transition-colors inline-flex items-center gap-1">
              ← トップに戻る
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white pb-24 md:pb-0">
      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {/* Hero / Draw Button */}
          {!gachaResult && (
            <motion.div 
              key="hero"
              className="max-w-2xl mx-auto text-center mb-12"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
            >
              <div className="mb-8">
                <motion.div 
                  className="mb-6 flex justify-center"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <img 
                    src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/020485aef_ChatGPTImage20262700_08_02.png"
                    alt="パンダガチャのサイコロ"
                    className="w-32 h-32 md:w-40 md:h-40"
                  />
                </motion.div>
                <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 whitespace-nowrap">
                  今日のご縁ガチャ
                </h1>
                <p className="text-xl text-gray-600">心ほどける、まるいご縁。</p>
              </div>

              {hasDrawnToday && !rescueUsed ? (
                <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-8 border-2 border-amber-300 mb-8">
                  <p className="text-gray-800 font-semibold text-lg mb-2">今日は1回だけ。</p>
                  <p className="text-gray-700 mb-4">明日また引いてね。</p>
                  <p className="text-sm text-gray-600">
                    パンダ一覧から別日の予約も👇
                  </p>
                </div>
              ) : (
                <div className="mb-8">
                  <motion.button
                    onClick={() => setShowModal(true)}
                    disabled={isLoading}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full max-w-md mx-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-5 rounded-2xl font-bold shadow-xl shadow-purple-200 hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <Sparkles className="w-6 h-6" />
                      <div className="text-left">
                        <div className="text-xl leading-tight">今すぐ引く</div>
                        <div className="text-sm opacity-90 leading-tight">（3時間以内）</div>
                      </div>
                    </span>
                  </motion.button>
                  <p className="text-sm text-gray-600 mt-3 max-w-md mx-auto">
                    今から3時間以内に会えるパンダを3人抽選します。
                  </p>
                </div>
              )}

              {/* CTA Links */}
              <div className="space-y-2 max-w-md mx-auto mt-8">
                <Link 
                  to={`${createPageUrl('Booking')}`}
                  className="block bg-white border border-gray-100 text-gray-500 px-4 py-2 rounded-lg text-xs font-medium hover:bg-gray-50 transition-colors"
                >
                  別日の予約をする
                </Link>
                <Link 
                  to={`${createPageUrl('Home')}#cast`}
                  className="flex items-center justify-center gap-1 bg-white border border-gray-100 text-gray-500 px-4 py-2 rounded-lg text-xs font-medium hover:bg-gray-50 transition-colors"
                >
                  パンダ一覧を見る
                  <ChevronRight className="w-3 h-3" />
                </Link>
              </div>

              {/* 結果導線の予告 */}
              <div className="mt-8 pt-6 border-t border-gray-200 max-w-md mx-auto">
                <p className="text-xs text-gray-500 text-center">
                  💡 結果からWEB予約・電話・推し登録ができます
                </p>
              </div>
            </motion.div>
          )}

          {/* Result Screen */}
          {gachaResult && (
            <GachaResult 
              result={gachaResult}
              onRescue={handleRescue}
              isLoading={isLoading}
              onDraw={(area, course) => handleDraw(area, course)}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <GachaModal
            onDraw={handleDraw}
            onClose={() => setShowModal(false)}
            isLoading={isLoading}
            hasDrawnToday={hasDrawnToday}
          />
        )}
      </AnimatePresence>

      {/* Fixed Booking Bar - Mobile */}
      <FixedBookingBar />
    </div>
  );
}