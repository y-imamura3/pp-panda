import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, User, CheckCircle2, ArrowRight, ArrowLeft, Download, Mail, AlertCircle, MessageCircle, Loader } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import PlanCard from '../components/booking/PlanCard';
import InteractiveCalendar from '../components/booking/InteractiveCalendar';
import AvailabilityCalendar from '../components/booking/AvailabilityCalendar';
import DiscountInfo from '../components/booking/DiscountInfo';
import CastPersonalMessage from '../components/booking/CastPersonalMessage';
import CastAvailabilityCard from '../components/booking/CastAvailabilityCard';
import TimeSlotGrid from '../components/booking/TimeSlotGrid';
import MonthlyCalendarView from '../components/booking/MonthlyCalendarView';
import UserRegistrationFlow from '../components/booking/UserRegistrationFlow';

const steps = [
  { id: 1, title: '会いたいパンダを選ぶ', icon: User },
  { id: 2, title: '日時をえらぶ', icon: Calendar },
  { id: 3, title: '価格プラン選択', icon: Clock },
  { id: 4, title: '内容を確認', icon: CheckCircle2 },
];

export default function Booking() {
    const [searchParams, setSearchParams] = useSearchParams();
    const castIdFromUrl = searchParams.get('cast');
    const modeFromUrl = searchParams.get('mode');
    const dateFromUrl = searchParams.get('date');

    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [bookingId, setBookingId] = useState(null);
    const [paymentError, setPaymentError] = useState(null);
    const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
    const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
    const [showDate2, setShowDate2] = useState(false);
    const [showDate3, setShowDate3] = useState(false);
    
    // ユーザー認証状態をチェック
    const [currentUser, setCurrentUser] = useState(null);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [needsRegistration, setNeedsRegistration] = useState(false);

    React.useEffect(() => {
      const checkAuth = async () => {
        try {
          const user = await base44.auth.me();
          setCurrentUser(user);
          
          // 電話番号が未登録または未認証の場合は登録フローが必要
          if (!user.phone || !user.phone_verified) {
            setNeedsRegistration(true);
          }
        } catch (error) {
          // 未ログインの場合
          setNeedsRegistration(true);
        } finally {
          setIsCheckingAuth(false);
        }
      };

      checkAuth();
    }, []);
    const [formData, setFormData] = useState({
      cast_id: castIdFromUrl || null,
      date: dateFromUrl || '',
      time: '',
      date2: '',
      time2: '',
      date3: '',
      time3: '',
      plan_id: null,
      message: '',
      is_request: modeFromUrl === 'request',
      recurring_booking: {
        is_recurring: false,
        frequency: 'once',
        end_date: '',
      },
    });

    // キャストIDをURLパラメータで保持
    React.useEffect(() => {
      if (formData.cast_id && !searchParams.get('cast')) {
        setSearchParams({ cast: formData.cast_id }, { replace: true });
      }
    }, [formData.cast_id, searchParams, setSearchParams]);

    const { data: casts = [] } = useQuery({
      queryKey: ['casts'],
      queryFn: () => base44.entities.Cast.list(),
    });

  const { data: plans = [] } = useQuery({
    queryKey: ['price-plans'],
    queryFn: () => base44.entities.PricePlan.list('order'),
  });

  // 選択されたキャストのスケジュールを取得
  const { data: castSchedules = [] } = useQuery({
    queryKey: ['castSchedules', formData.cast_id],
    queryFn: async () => {
      if (!formData.cast_id) return [];
      return await base44.entities.CastSchedule.filter({ cast_id: formData.cast_id });
    },
    enabled: !!formData.cast_id,
  });

  const selectedCast = casts.find(c => c.id === formData.cast_id);
  const selectedPlan = plans.find(p => p.id === formData.plan_id);

  // Use availability calendar for date/time selection
  const useAvailabilityCalendar = true;

  // 割引計算
  const discountInfo = useMemo(() => {
    if (!selectedPlan) return { discounts: [], finalPrice: 0, originalPrice: 0 };

    let originalPrice = selectedPlan.price;
    let finalPrice = originalPrice;
    const discounts = [];

    // アーリーバード割引チェック
    if (formData.time && selectedPlan.early_bird_discount_percentage > 0) {
      const [hours] = formData.time.split(':');
      const endTime = selectedPlan.early_bird_end_time || '08:00';
      const [endHours] = endTime.split(':');
      
      if (parseInt(hours) < parseInt(endHours)) {
        const discountAmount = Math.round(originalPrice * selectedPlan.early_bird_discount_percentage / 100);
        discounts.push({ type: 'early_bird', amount: discountAmount });
        finalPrice -= discountAmount;
      }
    }

    // リピート割引チェック（実装例：顧客が過去に同じキャストで予約済みの場合）
    // 本来はAPI呼び出しで確認するが、ここでは予約情報から判定
    if (selectedPlan.repeat_discount_percentage > 0) {
      // リピート割引フラグが設定されている場合
      const discountAmount = Math.round(originalPrice * selectedPlan.repeat_discount_percentage / 100);
      discounts.push({ type: 'repeat', amount: discountAmount });
      finalPrice -= discountAmount;
    }

    return {
      discounts,
      finalPrice: Math.max(finalPrice, 0),
      originalPrice,
    };
  }, [selectedPlan, formData.time]);

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmitRequest = async () => {
    setIsSubmitting(true);
    setPaymentError(null);
    try {
      // 予約リクエストのデータを作成
      const bookingData = {
        cast_id: selectedCast?.id,
        booking_date: formData.date,
        booking_time: formData.time,
        booking_date2: formData.date2 || null,
        booking_time2: formData.time2 || null,
        booking_date3: formData.date3 || null,
        booking_time3: formData.time3 || null,
        plan_id: selectedPlan?.id,
        customer_name: currentUser.full_name,
        customer_phone: currentUser.phone,
        customer_email: currentUser.email,
        customer_message: formData.message,
        total_price: discountInfo.finalPrice,
        original_price: discountInfo.originalPrice,
        discount_amount: discountInfo.originalPrice - discountInfo.finalPrice,
        discount_type: discountInfo.discounts.length > 0 
          ? discountInfo.discounts.map(d => d.type).join(',')
          : 'none',
        status: 'request',
        payment_status: 'pending',
      };

      // 予約を作成
      const booking = await base44.entities.Booking.create(bookingData);
      setBookingId(booking.id);

      // 確認メール送信（失敗してもブロックしない）
      try {
        await base44.functions.invoke('sendBookingConfirmationEmail', {
          bookingData: {
            castName: selectedCast?.name,
            castPersonalMessage: selectedCast?.booking_personal_message,
            planName: selectedPlan?.plan_name,
            duration: selectedPlan?.duration,
            bookingDate: formData.date,
            bookingTime: formData.time,
            customerEmail: currentUser.email,
            customerName: currentUser.full_name,
            customerPhone: currentUser.phone,
            customerMessage: formData.message,
            totalPrice: discountInfo.finalPrice,
          },
        });
      } catch (emailError) {
        console.warn('Email sending warning:', emailError);
      }

      toast.success('予約リクエストを送信しました');
      setCurrentStep(5);
    } catch (error) {
      setPaymentError(error.message);
      toast.error('予約リクエストの送信に失敗しました');
      console.error('Booking error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateCalendarEvent = () => {
    if (!formData.date || !formData.time || !selectedCast || !selectedPlan) return;
    
    const [year, month, day] = formData.date.split('-');
    const [hours, minutes] = formData.time.split(':');
    
    // ICS形式のカレンダーイベント生成
    const startDate = new Date(year, parseInt(month) - 1, day, hours, minutes);
    const endDate = new Date(startDate.getTime() + selectedPlan.duration * 60000);
    
    const formatDate = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Pochari Panda//JP
BEGIN:VEVENT
UID:${bookingId || 'booking-' + Date.now()}@pochipan.local
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${formatDate(startDate)}
DTEND:${formatDate(endDate)}
SUMMARY:${selectedCast.name}に会う - ${selectedPlan.plan_name}
DESCRIPTION:ぽっちゃりパンダ予約
LOCATION:ぽっちゃりパンダ
END:VEVENT
END:VCALENDAR`;
    
    // ファイルをダウンロード
    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-${selectedCast.name}-${formData.date}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // 認証チェック中はローディング表示
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-white to-purple-50">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-pink-500 mx-auto mb-4" />
          <p className="text-gray-600">読み込み中...</p>
        </div>
      </div>
    );
  }

  // ユーザー登録が必要な場合は登録フローを表示
  if (needsRegistration) {
    return (
      <UserRegistrationFlow 
        onComplete={async () => {
          // 登録完了後、ユーザー情報を再取得
          const user = await base44.auth.me();
          setCurrentUser(user);
          setNeedsRegistration(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-pink-50 to-white">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-lg shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link to={createPageUrl('Home')} className="inline-block">
            <img 
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/2a2d136a6_2026-02-0121135.png"
              alt="ぽっちゃりパンダ"
              className="h-12 w-auto"
            />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              予約リクエスト
            </h1>
            <p className="text-gray-600">
              パンダに会いたい日時をお知らせください。<br />
              お店から確認のご連絡をさせていただきます。
            </p>
          </motion.div>
        </div>
      </section>

      {/* Progress */}
      <section className="pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      currentStep >= step.id 
                        ? 'bg-gradient-to-br from-pink-400 to-pink-500 text-white' 
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      <step.icon className="w-6 h-6" />
                    </div>
                    <span className={`text-xs mt-2 text-center hidden md:block ${
                      currentStep >= step.id ? 'text-pink-500 font-medium' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`h-1 w-8 md:w-24 mx-2 transition-all ${
                      currentStep > step.id ? 'bg-pink-400' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Form */}
      <section className={`pb-32 ${currentStep === 4 ? 'md:pb-32' : 'md:pb-20'}`}>
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <AnimatePresence mode="wait">
              {/* Step 1: Select Cast */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <Card className="p-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">会いたいパンダを選ぶ</h2>
                    <p className="text-gray-600 mb-6">出勤予定をチェックして選んでください</p>
                    <div className="grid md:grid-cols-2 gap-4">
                      {casts.map((cast) => {
                        const hasSchedule = cast.schedule_entries?.some(s => s.status === 'available');
                        return (
                          <button
                            key={cast.id}
                            onClick={() => {
                              setFormData({ 
                                ...formData, 
                                cast_id: cast.id, 
                                date: '', 
                                time: '',
                                is_request: !hasSchedule
                              });
                              toast.success(`${cast.name}を選びました。下の「次へ」へ`, {
                                duration: 2000,
                              });
                            }}
                            className="text-left"
                          >
                            <CastAvailabilityCard 
                              cast={cast}
                              isSelected={formData.cast_id === cast.id}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </Card>
                </motion.div>
              )}

              {/* Step 2: Select Date/Time */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <Card className="p-8">
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-gray-800 mb-2">会いたい日時をえらぶ</h2>
                      <p className="text-gray-600">
                        {formData.is_request 
                          ? `${selectedCast?.name}へのリクエスト予約です。希望日時を入力してください` 
                          : `${selectedCast?.name}の出勤予定から、ご希望の日時を選択してください`}
                      </p>
                    </div>
                    
                    {/* リクエストモードの場合は自由入力 */}
                    {formData.is_request ? (
                      <div className="space-y-6">
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                          <p className="text-sm text-blue-800">
                            📝 リクエスト予約では、希望日時を送信後、{selectedCast?.name}が承認したら確定します。
                          </p>
                        </div>
                        
                        {/* 第1候補 */}
                        <div>
                          <Label className="mb-2 block font-semibold">第1希望日時 <span className="text-red-500">*</span></Label>
                          <div className="grid grid-cols-2 gap-3">
                            <Input
                              type="date"
                              value={formData.date}
                              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                              min={new Date().toISOString().split('T')[0]}
                            />
                            <select
                              value={formData.time}
                              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                              <option value="">時間を選択</option>
                              {Array.from({ length: 10 }, (_, i) => {
                                const hour = 11 + i;
                                const timeStr = `${String(hour).padStart(2, '0')}:00`;
                                return <option key={timeStr} value={timeStr}>{timeStr}</option>;
                              })}
                            </select>
                          </div>
                        </div>
                        
                        {/* 第2候補（展開式） */}
                        {!showDate2 ? (
                          <button
                            onClick={() => setShowDate2(true)}
                            className="text-left text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-2"
                          >
                            + 第2希望を追加
                          </button>
                        ) : (
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <Label className="font-semibold">第2希望日時（任意）</Label>
                              <button
                                onClick={() => {
                                  setShowDate2(false);
                                  setFormData({ ...formData, date2: '', time2: '' });
                                }}
                                className="text-xs text-gray-500 hover:text-gray-700"
                              >
                                削除
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <Input
                                type="date"
                                value={formData.date2}
                                onChange={(e) => setFormData({ ...formData, date2: e.target.value })}
                                min={new Date().toISOString().split('T')[0]}
                              />
                              <select
                                value={formData.time2}
                                onChange={(e) => setFormData({ ...formData, time2: e.target.value })}
                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              >
                                <option value="">時間を選択</option>
                                {Array.from({ length: 10 }, (_, i) => {
                                  const hour = 11 + i;
                                  const timeStr = `${String(hour).padStart(2, '0')}:00`;
                                  return <option key={timeStr} value={timeStr}>{timeStr}</option>;
                                })}
                              </select>
                            </div>
                          </div>
                        )}
                        
                        {/* 第3候補（展開式） */}
                        {showDate2 && !showDate3 ? (
                          <button
                            onClick={() => setShowDate3(true)}
                            className="text-left text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-2"
                          >
                            + 第3希望を追加
                          </button>
                        ) : showDate3 ? (
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <Label className="font-semibold">第3希望日時（任意）</Label>
                              <button
                                onClick={() => {
                                  setShowDate3(false);
                                  setFormData({ ...formData, date3: '', time3: '' });
                                }}
                                className="text-xs text-gray-500 hover:text-gray-700"
                              >
                                削除
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <Input
                                type="date"
                                value={formData.date3}
                                onChange={(e) => setFormData({ ...formData, date3: e.target.value })}
                                min={new Date().toISOString().split('T')[0]}
                              />
                              <select
                                value={formData.time3}
                                onChange={(e) => setFormData({ ...formData, time3: e.target.value })}
                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              >
                                <option value="">時間を選択</option>
                                {Array.from({ length: 10 }, (_, i) => {
                                  const hour = 11 + i;
                                  const timeStr = `${String(hour).padStart(2, '0')}:00`;
                                  return <option key={timeStr} value={timeStr}>{timeStr}</option>;
                                })}
                              </select>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ) : (
                  selectedCast && (
                   <div className="space-y-6">
                     <MonthlyCalendarView
                       cast={selectedCast}
                       selectedDate={formData.date}
                       onDateSelect={(date) => setFormData({ ...formData, date, time: '' })}
                       month={calendarMonth}
                       year={calendarYear}
                       onMonthChange={(offset) => {
                         const newDate = new Date(calendarYear, calendarMonth + offset);
                         setCalendarMonth(newDate.getMonth());
                         setCalendarYear(newDate.getFullYear());
                       }}
                       castSchedules={castSchedules}
                     />
                     {formData.date && (
                       <TimeSlotGrid
                         timeSlots={(() => {
                           // 特定日のスケジュールをチェック
                           const specificSchedule = castSchedules.find(s => s.schedule_date === formData.date);
                           if (specificSchedule && specificSchedule.start_time && specificSchedule.end_time) {
                             const slots = [];
                             const [startHour, startMin] = specificSchedule.start_time.split(':').map(Number);
                             const [endHour, endMin] = specificSchedule.end_time.split(':').map(Number);
                             let current = startHour * 60 + startMin;
                             const end = endHour * 60 + endMin;
                             while (current < end) {
                               const hour = Math.floor(current / 60);
                               const min = current % 60;
                               slots.push(`${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`);
                               current += 60;
                             }
                             return slots;
                           }
                           
                           // 週間スケジュールにフォールバック
                           if (selectedCast.schedule_entries) {
                             const dayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][new Date(formData.date).getDay()];
                             const schedule = selectedCast.schedule_entries.find(s => s.day_of_week === dayName);
                             if (!schedule || !schedule.start_time || !schedule.end_time) return [];
                             const slots = [];
                             const [startHour, startMin] = schedule.start_time.split(':').map(Number);
                             const [endHour, endMin] = schedule.end_time.split(':').map(Number);
                             let current = startHour * 60 + startMin;
                             const end = endHour * 60 + endMin;
                             while (current < end) {
                               const hour = Math.floor(current / 60);
                               const min = current % 60;
                               slots.push(`${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`);
                               current += 60;
                             }
                             return slots;
                           }
                           return [];
                         })()}
                         selectedTime={formData.time}
                         onTimeSelect={(time) => setFormData({ ...formData, time })}
                         showDiscountHint={selectedPlan?.early_bird_discount_percentage > 0}
                         earlyBirdEndTime={selectedPlan?.early_bird_end_time || '08:00'}
                       />
                     )}
                   </div>
                  )
                    )}
                  </Card>
                </motion.div>
              )}

              {/* Step 3: Select Plan */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <Card className="p-6 md:p-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">価格プラン選択</h2>
                    <p className="text-gray-600 mb-6">お好きな時間とサービスを選択してください</p>
                    <div className="space-y-3">
                      {plans.map((plan) => (
                        <PlanCard
                          key={plan.id}
                          plan={plan}
                          isSelected={formData.plan_id === plan.id}
                          onSelect={(planId) => setFormData({ ...formData, plan_id: planId })}
                        />
                      ))}
                    </div>
                  </Card>
                </motion.div>
              )}

                          {/* Step 4: Confirm */}
              {currentStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <Card className="p-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6">内容を確認</h2>
                    
                    {/* Summary */}
                    <div className="bg-gradient-to-br from-pink-50 to-white rounded-2xl p-6 md:p-8 mb-8 border border-pink-100">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div className="bg-white rounded-xl p-4 border border-pink-100/50">
                            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">会うパンダ</p>
                            <p className="text-lg font-bold text-gray-800">{selectedCast?.name || '未選択'}</p>
                            {selectedCast?.personality && (
                              <p className="text-xs text-pink-600 mt-2">✦ {selectedCast.personality}</p>
                            )}
                          </div>
                          <div className="bg-white rounded-xl p-4 border border-pink-100/50">
                            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">予約日時</p>
                            <p className="text-lg font-bold text-gray-800">
                              {formData.date && formData.time 
                                ? (() => {
                                    const date = new Date(formData.date + ' ' + formData.time);
                                    const [hours, minutes] = formData.time.split(':');
                                    const hour = parseInt(hours);
                                    const isLateNight = hour >= 0 && hour < 6;
                                    const displayHour = isLateNight ? hour + 24 : hour;
                                    const timeStr = isLateNight 
                                      ? `${displayHour}:${minutes}（翌${hour}:${minutes}）`
                                      : formData.time;
                                    return `${date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' })} ${timeStr}`;
                                  })()
                                : '未選択'}
                            </p>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="bg-white rounded-xl p-4 border border-pink-100/50">
                            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">コース</p>
                            <p className="text-lg font-bold text-gray-800">{selectedPlan?.plan_name || '未選択'}</p>
                            <p className="text-xs text-gray-600 mt-1">{selectedPlan?.duration || 0}分</p>
                          </div>
                          <div className="bg-gradient-to-br from-pink-100 to-pink-50 rounded-xl p-4 border border-pink-200">
                            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">合計金額</p>
                            <div className="space-y-1">
                              {discountInfo.discounts.length > 0 && (
                                <>
                                  <p className="text-sm text-gray-600 line-through">¥{discountInfo.originalPrice.toLocaleString()}</p>
                                  <p className="text-2xl font-bold text-pink-600">¥{discountInfo.finalPrice.toLocaleString()}</p>
                                </>
                              )}
                              {discountInfo.discounts.length === 0 && (
                                <p className="text-2xl font-bold text-pink-600">¥{selectedPlan?.price?.toLocaleString() || '0'}</p>
                              )}
                            </div>
                          </div>
                          </div>
                          </div>
                          </div>

                          {/* Discount Info */}
                          {discountInfo.discounts.length > 0 && (
                          <div className="mb-8">
                          <DiscountInfo 
                          discounts={discountInfo.discounts}
                          originalPrice={discountInfo.originalPrice}
                          finalPrice={discountInfo.finalPrice}
                          />
                          </div>
                          )}

                          {/* Cast Personal Message */}
                          {selectedCast?.booking_personal_message && (
                          <div className="mb-8">
                          <CastPersonalMessage 
                          castName={selectedCast.name}
                          message={selectedCast.booking_personal_message}
                          />
                          </div>
                          )}

                    {/* User Info Display */}
                    <div className="space-y-4 mb-6 bg-gray-50 rounded-xl p-6 border border-gray-200">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-5 h-5 text-gray-600" />
                        <h3 className="font-semibold text-gray-800">予約者情報</h3>
                      </div>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">お名前</p>
                          <p className="text-sm font-medium text-gray-800">{currentUser?.full_name}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">電話番号</p>
                          <p className="text-sm font-medium text-gray-800">{currentUser?.phone}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">メールアドレス</p>
                          <p className="text-sm font-medium text-gray-800">{currentUser?.email}</p>
                        </div>
                      </div>
                    </div>

                    {/* Message */}
                    <div className="space-y-6">
                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
                        <Label className="mb-2 block font-semibold text-gray-800 flex items-center gap-2">
                          <MessageCircle className="w-5 h-5 text-blue-500" />
                          特別なご要望・リクエスト
                        </Label>
                        <Textarea
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          placeholder="例：静かめが好き / 会話多めが好き / 癒されたい / 甘やかされたい / 苦手な話題（任意）"
                          rows={5}
                          className="bg-white"
                        />
                        <p className="text-xs text-gray-600 mt-2">
                          ✦ より良い時間を過ごすため、お気軽にお知らせください<br/>
                          ✦ 待ち合わせの希望や、特別な演出のご相談も承ります
                        </p>
                      </div>
                    </div>
                    </Card>
                    </motion.div>
                    )}
                    </AnimatePresence>

                    {/* Payment Error */}
                    {paymentError && (
                    <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3"
                    >
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                    <p className="text-red-800 font-medium text-sm">決済エラー</p>
                    <p className="text-red-700 text-sm">{paymentError}</p>
                    </div>
                    </motion.div>
                    )}

                    {/* Desktop Navigation Buttons - Fixed at bottom for Step 4 */}
             <div className={`hidden md:flex gap-4 mt-8 ${currentStep === 4 ? 'fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 shadow-lg p-4 z-50' : ''}`}>
              <div className={currentStep === 4 ? 'container mx-auto max-w-3xl flex gap-4' : 'contents'}>
              {currentStep > 1 && currentStep < 4 && (
                 <Button
                   onClick={handleBack}
                   variant="outline"
                   size="lg"
                   className="flex-1 min-h-[56px]"
                 >
                   <ArrowLeft className="w-5 h-5 mr-2" />
                   もどる
                 </Button>
               )}
               {currentStep < 4 ? (
                 <Button
                   onClick={handleNext}
                   size="lg"
                   className="flex-1 bg-gradient-to-r from-pink-400 to-pink-500 active:scale-95 md:hover:from-pink-500 md:hover:to-pink-600 min-h-[56px]"
                   disabled={
                     (currentStep === 1 && !formData.cast_id) ||
                     (currentStep === 2 && (!formData.date || !formData.time)) ||
                     (currentStep === 3 && !formData.plan_id)
                   }
                 >
                   つぎへ
                   <ArrowRight className="w-5 h-5 ml-2" />
                 </Button>
               ) : (
                 <>
                   <Button
                     onClick={handleBack}
                     variant="outline"
                     size="lg"
                     className="min-h-[56px] px-6"
                   >
                     <ArrowLeft className="w-5 h-5 mr-2" />
                     もどる
                   </Button>
                   <div className="flex-1 flex items-center gap-3">
                     <div className="text-xs text-gray-600 bg-blue-50 rounded-lg px-3 py-2 whitespace-nowrap">
                       📝 送信→確認→承認で確定
                     </div>
                     <Button
                       onClick={handleSubmitRequest}
                       size="lg"
                       className="flex-1 bg-gradient-to-r from-pink-500 to-pink-600 active:scale-95 md:hover:from-pink-600 md:hover:to-pink-700 min-h-[56px] shadow-lg font-bold text-base"
                       disabled={isSubmitting}
                     >
                       {isSubmitting ? '送信中...' : 'リクエスト送信'}
                     </Button>
                   </div>
                 </>
               )}
              </div>
             </div>

             {/* Mobile Fixed CTA Bar */}
             <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 border-gray-200 shadow-xl p-4">
               <div className="max-w-3xl mx-auto">
                 {currentStep === 1 && (
                   <div className="space-y-2">
                     <div className="flex items-center justify-between text-sm">
                       <span className="text-gray-600">
                         {formData.cast_id ? (
                           <>選択中: <span className="font-bold text-pink-600">{selectedCast?.name}</span></>
                         ) : (
                           <span className="text-gray-400">キャストを選んでください</span>
                         )}
                       </span>
                     </div>
                     <Button
                       onClick={handleNext}
                       size="lg"
                       className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white font-bold"
                       disabled={!formData.cast_id}
                     >
                       つぎへ
                       <ArrowRight className="w-5 h-5 ml-2" />
                     </Button>
                   </div>
                 )}
                 {currentStep === 2 && (
                   <div className="flex gap-3">
                     <Button
                       onClick={handleBack}
                       variant="outline"
                       size="lg"
                       className="flex-1"
                     >
                       <ArrowLeft className="w-5 h-5 mr-2" />
                       もどる
                     </Button>
                     <Button
                       onClick={handleNext}
                       size="lg"
                       className="flex-1 bg-gradient-to-r from-pink-400 to-pink-500 text-white font-bold"
                       disabled={!formData.date || !formData.time}
                     >
                       つぎへ
                       <ArrowRight className="w-5 h-5 ml-2" />
                     </Button>
                   </div>
                 )}
                 {currentStep === 3 && (
                   <div className="space-y-2">
                     {formData.plan_id ? (
                       <div className="text-xs text-gray-700 font-medium flex items-center gap-1">
                         <CheckCircle2 className="w-4 h-4 text-green-500" />
                         選択：{selectedPlan?.plan_name}（{selectedPlan?.duration}分）
                       </div>
                     ) : (
                       <div className="text-xs text-gray-500">価格プランを選んでね</div>
                     )}
                     <div className="flex gap-3">
                       <Button
                         onClick={handleBack}
                         variant="outline"
                         size="lg"
                         className="flex-1"
                       >
                         <ArrowLeft className="w-5 h-5 mr-2" />
                         もどる
                       </Button>
                       <Button
                         onClick={handleNext}
                         size="lg"
                         className="flex-1 bg-gradient-to-r from-pink-400 to-pink-500 text-white font-bold"
                         disabled={!formData.plan_id}
                       >
                         つぎへ
                         <ArrowRight className="w-5 h-5 ml-2" />
                       </Button>
                     </div>
                   </div>
                 )}
                 {currentStep === 4 && (
                   <div className="space-y-2">
                     <div className="text-center text-xs text-gray-600 bg-blue-50 rounded-lg p-2">
                       📝 送信 → 店舗確認 → 承認で確定 → ご連絡
                     </div>
                     <div className="flex gap-3">
                       <Button
                         onClick={handleBack}
                         variant="outline"
                         size="lg"
                         className="w-20"
                       >
                         <ArrowLeft className="w-5 h-5 mr-1" />
                         戻る
                       </Button>
                       <Button
                         onClick={handleSubmitRequest}
                         size="lg"
                         className="flex-1 bg-gradient-to-r from-pink-500 to-pink-600 text-white font-bold shadow-lg"
                         disabled={isSubmitting}
                       >
                         {isSubmitting ? '送信中...' : 'リクエスト送信'}
                       </Button>
                     </div>
                     <p className="text-[10px] text-center text-gray-500 leading-tight">
                       送信後、スタッフから確認のご連絡をします<br/>
                       承認後に確定します（ここでは確定しません）
                     </p>
                   </div>
                 )}
               </div>
             </div>

             {/* Completion Screen */}
             <AnimatePresence>
               {currentStep === 5 && (
                 <motion.div
                   key="completion"
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, y: -20 }}
                   className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                 >
                   <motion.div
                     className="bg-white rounded-3xl p-6 md:p-12 max-w-2xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto"
                     initial={{ scale: 0.9 }}
                     animate={{ scale: 1 }}
                   >
                     {/* Success Header */}
                     <div className="text-center mb-8">
                       <motion.div
                         className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 flex items-center justify-center"
                         animate={{ scale: [1, 1.1, 1] }}
                         transition={{ duration: 0.6, delay: 0.2 }}
                       >
                         <CheckCircle2 className="w-10 h-10 text-white" />
                       </motion.div>
                       <h2 className="text-3xl font-bold text-gray-800 mb-2">予約ありがとうございます！</h2>
                       <p className="text-gray-600 text-lg">予約リクエストを受け付けました</p>
                     </div>

                     {/* Booking Summary - Enhanced */}
                     <div className="bg-gradient-to-br from-pink-50 to-white rounded-2xl p-6 md:p-8 mb-8 border-2 border-pink-200 shadow-lg">
                       <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                         <span>🎋</span> 予約内容
                       </h3>
                       <div className="space-y-4">
                         <div className="flex justify-between items-start pb-4 border-b-2 border-pink-100">
                           <div>
                             <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">会うパンダ</p>
                             <p className="text-lg font-bold text-gray-800">{selectedCast?.name}</p>
                             {selectedCast?.personality && (
                               <p className="text-xs text-pink-600 mt-1">✦ {selectedCast.personality}</p>
                             )}
                           </div>
                         </div>
                         <div className="flex justify-between items-start pb-4 border-b-2 border-pink-100">
                           <div>
                             <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">予約日時</p>
                             <p className="text-lg font-bold text-gray-800">
                               {new Date(formData.date + ' ' + formData.time).toLocaleDateString('ja-JP', {
                                 year: 'numeric',
                                 month: 'long',
                                 day: 'numeric',
                                 weekday: 'short',
                                 hour: '2-digit',
                                 minute: '2-digit',
                               })}
                             </p>
                           </div>
                         </div>
                         <div className="flex justify-between items-start pb-4 border-b-2 border-pink-100">
                           <div>
                             <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">コース</p>
                             <p className="text-lg font-bold text-gray-800">{selectedPlan?.plan_name}</p>
                             <p className="text-xs text-gray-600 mt-1">⏱ {selectedPlan?.duration}分</p>
                           </div>
                         </div>
                         <div className="flex justify-between items-start">
                           <div>
                             <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">お支払い金額</p>
                             {discountInfo.discounts.length > 0 ? (
                               <div>
                                 <p className="text-sm text-gray-600 line-through">¥{discountInfo.originalPrice.toLocaleString('ja-JP')}</p>
                                 <p className="text-2xl font-bold text-pink-600 mt-1">¥{discountInfo.finalPrice.toLocaleString('ja-JP')}</p>
                                 <p className="text-xs text-green-600 mt-1 font-medium">
                                   💚 割引金額: -¥{discountInfo.discounts.reduce((sum, d) => sum + d.amount, 0).toLocaleString('ja-JP')}
                                 </p>
                               </div>
                             ) : (
                               <p className="text-2xl font-bold text-pink-600">¥{selectedPlan?.price?.toLocaleString('ja-JP')}</p>
                             )}
                           </div>
                         </div>
                       </div>
                     </div>

                     {/* Next Steps */}
                     <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4 md:p-6 mb-8">
                       <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                         <span>📝</span> 次のステップ
                       </h3>
                       <ul className="space-y-2 text-sm text-blue-800">
                         <li className="flex gap-2">
                           <span className="text-lg">✓</span>
                           <span>ご予約リクエストを受け付けました</span>
                         </li>
                         <li className="flex gap-2">
                           <span className="text-lg">📞</span>
                           <span>お店から24時間以内にご連絡させていただきます</span>
                         </li>
                         <li className="flex gap-2">
                           <span className="text-lg">🎋</span>
                           <span>予約当日は、お気軽にお越しください</span>
                         </li>
                       </ul>
                     </div>

                     {/* Email Confirmation Status */}
                     {currentUser?.email && (
                       <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-8 flex items-start gap-3">
                         <Mail className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                         <div>
                           <p className="font-medium text-green-900 text-sm">✓ 確認メールを送信しました</p>
                           <p className="text-xs text-green-700 mt-1">{currentUser.email} へ送信されました</p>
                           <p className="text-xs text-green-600 mt-2">迷惑メールフォルダもご確認ください</p>
                         </div>
                       </div>
                     )}

                     {/* CTA Buttons */}
                     <div className="space-y-3">
                       <Button
                         onClick={generateCalendarEvent}
                         className="w-full bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white py-3 font-medium"
                       >
                         <Download className="w-5 h-5 mr-2" />
                         カレンダーに追加 (iCal)
                       </Button>
                       <Link
                         to={createPageUrl('Home')}
                         className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white py-3 rounded-xl font-medium text-center hover:shadow-lg transition-all block"
                       >
                         トップに戻る
                       </Link>
                     </div>

                     <p className="text-center text-gray-600 text-xs md:text-sm mt-6 border-t border-gray-100 pt-6">
                       ご不明な点やご質問がございましたら、お気軽にお電話ください。
                     </p>
                   </motion.div>
                 </motion.div>
               )}
             </AnimatePresence>


             </div>
             </div>
             </section>

            {/* Footer - Hidden during booking flow */}
            {currentStep === 5 && (
            <footer className="bg-gray-900 text-white py-16">
              <div className="container mx-auto px-4">
                <div className="flex flex-col items-center">
                  <img 
                    src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/2a2d136a6_2026-02-0121135.png"
                    alt="ぽっちゃりパンダ"
                    className="h-16 w-auto mb-8"
                  />
                  <div className="text-center text-gray-500 text-sm">
                    <span>© {new Date().getFullYear()} ぽっちゃりパンダ All rights reserved.</span>
                  </div>
                </div>
                </div>
                </footer>
                )}
                </div>
            );
            }