import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function BookingForm({ booking, onClose, onSuccess }) {
  // 既存の予約から追加料金IDを抽出
  const extractFeeIds = React.useCallback(() => {
    if (!booking) return [];
    const feeIds = [];
    if (booking.nomination_fee > 0) {
      // nomination_feeから該当するFeeSettingsのIDを見つける
      // これは後でfeeSettingsがロードされた後に実行される
    }
    return feeIds;
  }, [booking]);

  const [formData, setFormData] = useState(booking || {
    cast_id: '',
    booking_date: '',
    booking_time: '',
    plan_id: '',
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_message: '',
    total_price: 0,
    status: 'pending',
    nomination_fee: 0,
    transportation_fee: 0,
    extension_fee: 0,
  });
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [selectedFees, setSelectedFees] = useState([]);
  const [selectedDiscount, setSelectedDiscount] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState(null);
  const [isCheckingPhone, setIsCheckingPhone] = useState(false);

  const { data: casts = [] } = useQuery({
    queryKey: ['casts'],
    queryFn: () => base44.entities.Cast.list(),
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['price-plans'],
    queryFn: () => base44.entities.PricePlan.list('order'),
  });

  const { data: bookingOptions = [] } = useQuery({
    queryKey: ['booking-options'],
    queryFn: () => base44.entities.BookingOption.filter({ is_active: true }),
  });

  const { data: feeSettings = [] } = useQuery({
    queryKey: ['fee-settings'],
    queryFn: () => base44.entities.FeeSettings.filter({ is_active: true }),
  });

  // 編集モードの場合、既存の予約データから追加料金を復元
  React.useEffect(() => {
    if (booking && feeSettings.length > 0 && !isInitialized) {
      const selectedFeeIds = [];
      
      // 指名料
      if (booking.nomination_fee > 0) {
        const nominationFee = feeSettings.find(
          f => f.fee_type === 'nomination' && f.amount === booking.nomination_fee
        );
        if (nominationFee) selectedFeeIds.push(nominationFee.id);
      }
      
      // 交通費
      if (booking.transportation_fee > 0) {
        const transportationFee = feeSettings.find(
          f => f.fee_type === 'transportation' && f.amount === booking.transportation_fee
        );
        if (transportationFee) selectedFeeIds.push(transportationFee.id);
      }
      
      // 延長料金
      if (booking.extension_fee > 0) {
        const extensionFee = feeSettings.find(
          f => f.fee_type === 'extension' && f.amount === booking.extension_fee
        );
        if (extensionFee) selectedFeeIds.push(extensionFee.id);
      }
      
      setSelectedFees(selectedFeeIds);
      setIsInitialized(true);
    }
  }, [booking, feeSettings, isInitialized]);

  const { data: discountEvents = [] } = useQuery({
    queryKey: ['discount-events'],
    queryFn: () => base44.entities.DiscountEvent.filter({ is_active: true }),
  });

  const createMutation = useMutation({
    mutationFn: () => base44.entities.Booking.create(formData),
    onSuccess: onSuccess,
    onError: (err) => setError(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: () => base44.entities.Booking.update(booking.id, formData),
    onSuccess: onSuccess,
    onError: (err) => setError(err.message),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    
    // 価格プランから料金を自動設定
    const selectedPlan = plans.find(p => p.id === formData.plan_id);
    const dataToSubmit = {
      ...formData,
      total_price: formData.total_price || selectedPlan?.price || 0,
    };

    if (booking) {
      updateMutation.mutate();
    } else {
      createMutation.mutate();
    }
  };

  const selectedPlan = plans.find(p => p.id === formData.plan_id);

  // 延長時間を計算（分単位）
  const extensionMinutes = React.useMemo(() => {
    const extensionFees = selectedFees
      .map(feeId => feeSettings.find(f => f.id === feeId))
      .filter(f => f?.fee_type === 'extension');
    
    return extensionFees.reduce((total, fee) => {
      if (fee?.unit) {
        const match = fee.unit.match(/(\d+)分/);
        if (match) {
          return total + parseInt(match[1]);
        }
      }
      return total;
    }, 0);
  }, [selectedFees, feeSettings]);

  // 予約終了時間を計算
  const endTime = React.useMemo(() => {
    if (!formData.booking_time || !selectedPlan?.duration) return null;
    
    const [hours, minutes] = formData.booking_time.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + (selectedPlan.duration || 0) + extensionMinutes;
    
    const endHours = Math.floor(totalMinutes / 60) % 24;
    const endMinutes = totalMinutes % 60;
    
    return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
  }, [formData.booking_time, selectedPlan, extensionMinutes]);

  // 合計金額を自動計算
  React.useEffect(() => {
    if (!selectedPlan) return;
    
    let basePrice = selectedPlan.price || 0;
    
    // オプション料金を加算
    const optionsTotal = selectedOptions.reduce((sum, optionId) => {
      const option = bookingOptions.find(o => o.id === optionId);
      return sum + (option?.price || 0);
    }, 0);
    
    // 追加料金を加算（個別の料金も更新）
    let nominationFee = 0;
    let transportationFee = 0;
    let extensionFee = 0;
    
    selectedFees.forEach(feeId => {
      const fee = feeSettings.find(f => f.id === feeId);
      if (fee) {
        if (fee.fee_type === 'nomination') nominationFee += fee.amount;
        if (fee.fee_type === 'transportation') transportationFee += fee.amount;
        if (fee.fee_type === 'extension') extensionFee += fee.amount;
      }
    });
    
    const feesTotal = nominationFee + transportationFee + extensionFee;
    
    let totalPrice = basePrice + optionsTotal + feesTotal;
    
    // 割引を適用
    if (selectedDiscount) {
      const discount = discountEvents.find(d => d.id === selectedDiscount);
      if (discount) {
        if (discount.discount_type === 'fixed') {
          totalPrice -= discount.discount_value;
        } else if (discount.discount_type === 'percentage') {
          totalPrice -= totalPrice * (discount.discount_value / 100);
        }
      }
    }
    
    setFormData(prev => ({
      ...prev,
      total_price: Math.max(0, Math.round(totalPrice)),
      original_price: basePrice + optionsTotal + feesTotal,
      nomination_fee: nominationFee,
      transportation_fee: transportationFee,
      extension_fee: extensionFee,
    }));
  }, [selectedPlan, selectedOptions, selectedFees, selectedDiscount, bookingOptions, feeSettings, discountEvents]);

  const handlePhoneChange = async (phone) => {
    setFormData({ ...formData, customer_phone: phone });
    
    // 電話番号が10桁以上の場合のみチェック
    if (phone.replace(/\D/g, '').length >= 10) {
      setIsCheckingPhone(true);
      try {
        const users = await base44.entities.User.list();
        const matchedUser = users.find(u => u.phone === phone);
        
        if (matchedUser) {
          setFormData(prev => ({
            ...prev,
            customer_phone: phone,
            customer_name: matchedUser.full_name || prev.customer_name,
            customer_email: matchedUser.email || prev.customer_email,
          }));
        }
      } catch (err) {
        console.error('ユーザー検索エラー:', err);
      } finally {
        setIsCheckingPhone(false);
      }
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 to-pink-600 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-white font-bold text-lg">
            {booking ? '予約編集' : '新規予約登録'}
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:text-pink-100 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>キャスト *</Label>
              <select
                required
                value={formData.cast_id}
                onChange={(e) => setFormData({ ...formData, cast_id: e.target.value })}
                className="w-full mt-1 bg-white border border-gray-300 text-gray-900 px-3 py-2 rounded-lg"
              >
                <option value="">選択してください</option>
                {casts.map((cast) => (
                  <option key={cast.id} value={cast.id}>
                    {cast.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>価格プラン *</Label>
              <select
                required
                value={formData.plan_id}
                onChange={(e) => {
                  const plan = plans.find(p => p.id === e.target.value);
                  setFormData({ 
                    ...formData, 
                    plan_id: e.target.value,
                    total_price: plan?.price || 0
                  });
                }}
                className="w-full mt-1 bg-white border border-gray-300 text-gray-900 px-3 py-2 rounded-lg"
              >
                <option value="">選択してください</option>
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.plan_name} ({plan.duration}分 - ¥{plan.price.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>予約日 *</Label>
              <Input
                required
                type="date"
                value={formData.booking_date}
                onChange={(e) => setFormData({ ...formData, booking_date: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label>予約時間 *</Label>
              <Input
                required
                type="time"
                value={formData.booking_time}
                onChange={(e) => setFormData({ ...formData, booking_time: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          {endTime && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">予約時間:</span>
                <span className="font-semibold text-gray-900">
                  {formData.booking_time} 〜 {endTime}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                <span>コース時間:</span>
                <span>{selectedPlan?.duration || 0}分{extensionMinutes > 0 && ` + 延長${extensionMinutes}分`}</span>
              </div>
            </div>
          )}

          <div>
            <Label>お客様名 *</Label>
            <Input
              required
              value={formData.customer_name}
              onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
              placeholder="山田太郎"
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>電話番号 *</Label>
              <div className="relative">
                <Input
                  required
                  type="tel"
                  value={formData.customer_phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="090-1234-5678"
                  className="mt-1"
                />
                {isCheckingPhone && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 mt-0.5">
                    <div className="w-4 h-4 border-2 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                登録済みユーザーの電話番号で自動入力
              </p>
            </div>

            <div>
              <Label>メールアドレス</Label>
              <Input
                type="email"
                value={formData.customer_email}
                onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                placeholder="example@email.com"
                className="mt-1"
              />
            </div>
          </div>

          {/* オプション選択 */}
          {bookingOptions.length > 0 && (
            <div>
              <Label>オプション</Label>
              <div className="mt-2 space-y-2 border rounded-lg p-3 bg-gray-50">
                {bookingOptions.map((option) => (
                  <label key={option.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedOptions.includes(option.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedOptions([...selectedOptions, option.id]);
                        } else {
                          setSelectedOptions(selectedOptions.filter(id => id !== option.id));
                        }
                      }}
                      className="w-4 h-4 text-pink-600"
                    />
                    <span className="text-sm text-gray-700">
                      {option.name} - ¥{option.price?.toLocaleString() || 0}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* 追加料金選択 */}
          {feeSettings.length > 0 && (
            <div>
              <Label>追加料金</Label>
              <div className="mt-2 space-y-2 border rounded-lg p-3 bg-gray-50">
                {feeSettings.map((fee) => (
                  <label key={fee.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedFees.includes(fee.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedFees([...selectedFees, fee.id]);
                        } else {
                          setSelectedFees(selectedFees.filter(id => id !== fee.id));
                        }
                      }}
                      className="w-4 h-4 text-pink-600"
                    />
                    <span className="text-sm text-gray-700">
                      {fee.fee_name} - ¥{fee.amount?.toLocaleString() || 0}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* 割引イベント選択 */}
          {discountEvents.length > 0 && (
            <div>
              <Label>割引イベント</Label>
              <select
                value={selectedDiscount || ''}
                onChange={(e) => setSelectedDiscount(e.target.value || null)}
                className="w-full mt-1 bg-white border border-gray-300 text-gray-900 px-3 py-2 rounded-lg"
              >
                <option value="">割引なし</option>
                {discountEvents.map((discount) => (
                  <option key={discount.id} value={discount.id}>
                    {discount.event_name} - 
                    {discount.discount_type === 'percentage' 
                      ? `${discount.discount_value}%割引`
                      : `¥${discount.discount_value.toLocaleString()}割引`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 金額表示 */}
          <div className="border-t pt-4">
            <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg p-4 space-y-2">
              {selectedPlan && (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">プラン価格:</span>
                    <span className="font-medium">¥{selectedPlan.price.toLocaleString()}</span>
                  </div>
                  {selectedOptions.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">オプション:</span>
                      <span className="font-medium">
                        ¥{selectedOptions.reduce((sum, id) => {
                          const opt = bookingOptions.find(o => o.id === id);
                          return sum + (opt?.price || 0);
                        }, 0).toLocaleString()}
                      </span>
                    </div>
                  )}
                  {selectedFees.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">追加料金:</span>
                      <span className="font-medium">
                        ¥{selectedFees.reduce((sum, id) => {
                          const fee = feeSettings.find(f => f.id === id);
                          return sum + (fee?.amount || 0);
                        }, 0).toLocaleString()}
                      </span>
                    </div>
                  )}
                  {selectedDiscount && (
                    <div className="flex justify-between text-sm text-red-600">
                      <span>割引:</span>
                      <span className="font-medium">
                        -{(() => {
                          const discount = discountEvents.find(d => d.id === selectedDiscount);
                          if (!discount) return '¥0';
                          const base = (formData.original_price || 0);
                          if (discount.discount_type === 'percentage') {
                            return `¥${Math.round(base * discount.discount_value / 100).toLocaleString()}`;
                          }
                          return `¥${discount.discount_value.toLocaleString()}`;
                        })()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold text-pink-600 pt-2 border-t">
                    <span>合計:</span>
                    <span>¥{formData.total_price?.toLocaleString() || 0}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div>
            <Label>ステータス</Label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full mt-1 bg-white border border-gray-300 text-gray-900 px-3 py-2 rounded-lg"
            >
              <option value="pending">新規登録</option>
              <option value="request">承認待ち</option>
              <option value="confirmed">確認済み</option>
              <option value="completed">完了</option>
              <option value="cancelled">キャンセル</option>
            </select>
          </div>

          {formData.status === 'cancelled' && (
            <div>
              <Label>キャンセル理由</Label>
              <Textarea
                value={formData.cancellation_reason || ''}
                onChange={(e) => setFormData({ ...formData, cancellation_reason: e.target.value })}
                placeholder="キャンセルの理由を入力してください"
                rows={3}
                className="mt-1"
              />
            </div>
          )}

          <div>
            <Label>お客様からのメッセージ</Label>
            <Textarea
              value={formData.customer_message}
              onChange={(e) => setFormData({ ...formData, customer_message: e.target.value })}
              placeholder="特別な要望やリクエスト"
              rows={3}
              className="mt-1"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-6 border-t">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              キャンセル
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending ? '保存中...' : '保存'}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}