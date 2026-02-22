import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Gift, ArrowLeft, Loader2, AlertCircle, Sparkles, Coins, Package, ShoppingCart } from 'lucide-react';
import GiftPurchaseModal from '../components/gifts/GiftPurchaseModal';
import GiftCart from '../components/gifts/GiftCart';
import DirectTip from '../components/oshikatsu/DirectTip';
import GiftBundleSelector from '../components/oshikatsu/GiftBundleSelector';
import { Button } from '@/components/ui/button';
import { Link, useSearchParams } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';
import FixedBookingBar from '../components/common/FixedBookingBar';

const GiftCard = ({ gift, onSend, ppBalance, hasSelectedOshi }) => {
  const canAfford = ppBalance >= gift.points;
  const insufficientAmount = gift.points - ppBalance;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03 }}
      className={`relative p-6 rounded-2xl border-2 transition-all text-center shadow-lg ${canAfford ? 'bg-white border-pink-200 hover:border-pink-400' : 'bg-white border-gray-200'}`}
    >
      <div className="text-6xl mb-4">{gift.icon}</div>
      <h3 className="text-xl font-bold text-gray-800">{gift.name}</h3>
      <p className="text-gray-600 text-sm my-2 min-h-[2.5rem]">{gift.description}</p>
      
      {/* 効果・反映情報 */}
      <div className="my-3 space-y-1">
        <div className="flex items-center justify-center gap-1 text-xs text-purple-600">
          <span>✨</span>
          <span>推しに通知が届きます</span>
        </div>
        <div className="flex items-center justify-center gap-1 text-xs text-green-600">
          <span>⚡</span>
          <span>すぐ反映</span>
        </div>
      </div>

      <div className="mt-4 mb-4">
        <span className="text-2xl font-bold text-pink-600">{gift.points.toLocaleString()}</span>
        <span className="text-sm text-gray-600"> PP</span>
      </div>
      
      <button
        onClick={() => onSend(gift)}
        className={`w-full py-3 rounded-lg text-sm font-bold transition-all ${
          canAfford
            ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white hover:shadow-lg'
            : 'bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:shadow-lg'
        }`}
      >
        {canAfford ? 'ギフトを贈る' : `チャージする（不足 ${insufficientAmount.toLocaleString()}PP）`}
      </button>
      
      {gift.is_popular && (
        <div className="absolute -top-3 -right-3 bg-gradient-to-r from-yellow-400 to-amber-500 text-white text-xs px-3 py-1 rounded-full font-bold transform rotate-12 shadow-lg">
          人気TOP3
        </div>
      )}
    </motion.div>
  );
};

export default function GiftShop() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const preSelectedCastId = searchParams.get('cast');
  
  const { data: giftTypes, isLoading, error } = useQuery({
    queryKey: ['giftTypes'],
    queryFn: () => base44.entities.GiftType.list('order'),
  });

  const { data: ppPoints } = useQuery({
    queryKey: ['ppPoints'],
    queryFn: async () => {
      try {
        const user = await base44.auth.me();
        if (!user) return { balance: 0 };
        const points = await base44.entities.PPPoint.filter({ user_email: user.email });
        return points[0] || { balance: 0 };
      } catch {
        return { balance: 0 };
      }
    },
  });

  const [selectedGift, setSelectedGift] = useState(null);
  const [selectedCast, setSelectedCast] = useState(null);
  const [showCastSelector, setShowCastSelector] = useState(false);
  const [showTipModal, setShowTipModal] = useState(false);
  const [showBundleSelector, setShowBundleSelector] = useState(false);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [quickAddGift, setQuickAddGift] = useState(null);
  const [selectedOshiCast, setSelectedOshiCast] = useState(null);
  const [showOshiSelector, setShowOshiSelector] = useState(false);
  const [tipCast, setTipCast] = useState(null);

  const { data: casts } = useQuery({ 
    queryKey: ['casts'], 
    queryFn: () => base44.entities.Cast.list() 
  });

  // Auto-select cast from URL parameter
  React.useEffect(() => {
    if (preSelectedCastId && casts && casts.length > 0 && !selectedOshiCast) {
      const cast = casts.find(c => c.id === preSelectedCastId);
      if (cast) {
        setSelectedOshiCast(cast);
      }
    }
  }, [preSelectedCastId, casts, selectedOshiCast]);

  const handleGiftSelect = (gift) => {
    setSelectedGift(gift);
    setShowCastSelector(true);
  };

  const handleCastSelect = (cast) => {
    setSelectedCast(cast);
    setShowCastSelector(false);
  };

  const handleQuickAdd = (gift) => {
    setQuickAddGift(gift);
    setShowCastSelector(true);
  };

  const handleQuickAddCastSelect = (cast) => {
    setCart(prev => [...prev, { gift: quickAddGift, cast, quantity: 1 }]);
    setShowCastSelector(false);
    setQuickAddGift(null);
    toast.success(`${quickAddGift.name}をカートに追加しました`);
  };

  const updateCartQuantity = (index, quantity) => {
    setCart(prev => {
      const newCart = [...prev];
      newCart[index].quantity = quantity;
      return newCart;
    });
  };

  const removeFromCart = (index) => {
    setCart(prev => prev.filter((_, i) => i !== index));
    toast.success('カートから削除しました');
  };

  const sendGiftMutation = useMutation({
    mutationFn: async ({ gifts, message }) => {
      const user = await base44.auth.me();
      if (!user) {
        base44.auth.redirectToLogin();
        throw new Error('ログインが必要です');
      }

      const totalPoints = gifts.reduce((sum, item) => sum + (item.gift.points * item.quantity), 0);
      
      // ポイント残高チェック
      const currentPoints = await base44.entities.PPPoint.filter({ user_email: user.email });
      const currentBalance = currentPoints[0]?.balance || 0;
      
      if (currentBalance < totalPoints) {
        throw new Error('ポイント残高が不足しています');
      }

      // Create all gifts
      const giftPromises = gifts.map(item => 
        base44.entities.Gift.create({
          from_email: user.email,
          cast_id: item.cast.id,
          gift_type: item.gift.gift_id,
          points: item.gift.points * item.quantity,
          message: message || null,
          status: 'sent',
        })
      );

      const sentGifts = await Promise.all(giftPromises);

      // ポイント消費
      if (currentPoints[0]) {
        const newBalance = currentBalance - totalPoints;
        await base44.entities.PPPoint.update(currentPoints[0].id, {
          balance: newBalance,
          total_gifted: (currentPoints[0].total_gifted || 0) + totalPoints,
        });

        // 履歴保存
        await base44.entities.PPPointTransaction.create({
          user_email: user.email,
          transaction_type: 'gift',
          amount: -totalPoints,
          balance_after: newBalance,
          description: `カートからギフト送信 (${gifts.length}件)`,
          related_entity_type: 'gift',
        });
      }
    },
    onSuccess: () => {
      toast.success('🎁 ギフトを贈りました！');
      setCart([]);
      setShowCart(false);
      queryClient.invalidateQueries({ queryKey: ['ppPoints'] });
      queryClient.invalidateQueries({ queryKey: ['sentGifts'] });
      queryClient.invalidateQueries({ queryKey: ['ppPointTransactions'] });
    },
    onError: (error) => {
      toast.error('ギフトの送信に失敗しました', { description: error.message });
    },
  });

  const handleCheckout = (message) => {
    sendGiftMutation.mutate({ gifts: cart, message });
  };

  const handleSendGift = async (gift) => {
    // 推し未選択時は自動でキャスト選択モーダルを開く
    if (!selectedOshiCast) {
      setShowOshiSelector(true);
      return;
    }

    const balance = ppPoints?.balance || 0;

    // 残高不足
    if (balance < gift.points) {
      toast.error('PPが足りません', {
        description: `不足 ${(gift.points - balance).toLocaleString()}PP`,
        action: {
          label: '今すぐチャージ →',
          onClick: () => window.location.href = createPageUrl('UserProfile'),
        },
      });
      return;
    }

    // 送信処理
    try {
      const user = await base44.auth.me();
      if (!user) {
        base44.auth.redirectToLogin();
        return;
      }

      // ギフト送信
      const sentGift = await base44.entities.Gift.create({
        from_email: user.email,
        cast_id: selectedOshiCast.id,
        gift_type: gift.gift_id,
        points: gift.points,
        status: 'sent',
      });

      // ポイント消費
      const currentPoints = await base44.entities.PPPoint.filter({ user_email: user.email });
      if (currentPoints[0]) {
        const newBalance = currentPoints[0].balance - gift.points;
        await base44.entities.PPPoint.update(currentPoints[0].id, {
          balance: newBalance,
          total_gifted: (currentPoints[0].total_gifted || 0) + gift.points,
        });

        // 履歴保存
        await base44.entities.PPPointTransaction.create({
          user_email: user.email,
          transaction_type: 'gift',
          amount: -gift.points,
          balance_after: newBalance,
          description: `${selectedOshiCast.name}へギフト送信: ${gift.name}`,
          related_entity_id: sentGift.id,
          related_entity_type: 'gift',
        });
      }

      queryClient.invalidateQueries({ queryKey: ['ppPoints'] });
      queryClient.invalidateQueries({ queryKey: ['ppPointTransactions'] });
      toast.success(`🎁 ${selectedOshiCast.name}に${gift.name}を贈りました！`);
    } catch (error) {
      toast.error('ギフトの送信に失敗しました');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-amber-50 pb-24 md:pb-0">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-pink-100 sticky top-0 z-20">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link 
            to={createPageUrl('Home')}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-pink-500 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>ホームに戻る</span>
          </Link>
          <div className="text-right">
            <p className="text-xs text-gray-600">PP残高</p>
            <p className="text-lg font-bold text-pink-600">{(ppPoints?.balance || 0).toLocaleString()} PP</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 md:py-16 pb-32 md:pb-16">
        {/* Title Section */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="inline-block text-6xl mb-4"
          >
            🎁
          </motion.div>
          <h1 className="text-3xl md:text-5xl font-bold text-gray-800">ギフトショップ</h1>
          <p className="text-gray-600 mt-4 max-w-2xl mx-auto">推しパンダへ、あなたの"好き"を届けよう。ほわほわ気持ちをのせて。</p>
        </div>

        {/* 推し活ダッシュボード */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto mb-12"
        >
          <div className="bg-gradient-to-r from-purple-50 via-pink-50 to-purple-50 rounded-3xl p-6 border-2 border-purple-200 shadow-lg">
            <div className="grid md:grid-cols-3 gap-4">
              {/* 推し選択 */}
              <button
                onClick={() => setShowOshiSelector(true)}
                className="bg-white rounded-2xl p-4 border-2 border-pink-300 hover:border-pink-500 transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 text-white flex items-center justify-center text-2xl">
                    {selectedOshiCast ? '🐼' : '❓'}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-600 mb-1">推し</p>
                    <p className="font-bold text-gray-800">
                      {selectedOshiCast ? selectedOshiCast.name : '未選択（選ぶ）'}
                    </p>
                  </div>
                </div>
              </button>

              {/* PP残高 */}
              <div className="bg-white rounded-2xl p-4 border-2 border-amber-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center">
                    <Coins className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-600 mb-1">PP残高</p>
                    <p className="text-2xl font-bold text-amber-600">
                      {(ppPoints?.balance || 0).toLocaleString()} PP
                    </p>
                  </div>
                </div>
              </div>

              {/* チャージ */}
              <Link to={createPageUrl('UserProfile')}>
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-4 text-white hover:shadow-lg transition-all h-full flex items-center justify-center gap-2">
                  <Coins className="w-6 h-6" />
                  <span className="font-bold text-lg">PPをチャージ</span>
                </div>
              </Link>
            </div>
            
            <p className="text-center text-xs text-gray-600 mt-4">
              ギフトはPP（パンダポイント）で送れます（不足時はその場でチャージできます）
            </p>
          </div>
        </motion.div>

        {/* ギフトお返事についての説明 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-5 mb-8 border border-purple-200 max-w-3xl mx-auto"
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl">💝</span>
            <div className="flex-1">
              <h3 className="font-bold text-gray-800 mb-2">ギフトとお返事について</h3>
              <p className="text-sm text-gray-700 mb-2">
                一部のギフトには、パンダから「ありがとう」のお返事が届くことがあります。
              </p>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• お返事は必ずではありません</li>
                <li>• 内容は短いメッセージやカード形式</li>
                <li>• タイミングはパンダのペースにお任せください</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* PPポイント説明セクション */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-pink-50 to-white rounded-3xl p-6 md:p-8 mb-12 border-2 border-pink-200 shadow-lg max-w-3xl mx-auto"
        >
          <div className="flex items-start gap-4">
            <div className="text-4xl">💰</div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-800 mb-3">PP（パンダポイント）について</h2>
              <p className="text-gray-700 mb-4 leading-relaxed">
                PPは、応援の気持ちを届けるための通貨です。<br/>
                クレジットカードなどでチャージして、推しパンダへのギフトに使うことができます。
              </p>
              
              <div className="space-y-4">
                <div className="bg-white rounded-xl p-4 border border-pink-100">
                  <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                    <span className="text-xl">🔸</span> 入手方法
                  </h3>
                  <p className="text-gray-700 text-sm mb-2">マイページ（パンダ手帳）からチャージ</p>
                  <p className="text-xs text-gray-600">チャージ額：1,000円／3,000円／5,000円／10,000円 など</p>
                  <p className="text-sm text-pink-600 font-semibold mt-2">💡 1PP＝1円で分かりやすく</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-pink-100">
                  <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                    <span className="text-xl">🔸</span> 使い道
                  </h3>
                  <ul className="space-y-1 text-sm text-gray-700">
                    <li className="flex items-center gap-2">
                      <span>🎁</span> パンダへの応援ギフト
                    </li>
                    <li className="flex items-center gap-2 text-gray-500">
                      <span>✨</span> （今後）イベントや限定企画で使えることもあります
                    </li>
                  </ul>
                  <p className="text-xs text-gray-500 mt-3 bg-gray-50 p-2 rounded">
                    ※予約料金の支払いには使用できません。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Gift Grid */}
        {isLoading && (
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-pink-500 animate-spin mx-auto" />
            <p className="mt-4 text-gray-600">ギフトを読み込んでいます...</p>
          </div>
        )}

        {error && (
          <div className="text-center bg-red-50 p-6 rounded-lg border border-red-200">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
            <p className="mt-4 text-red-700">ギフトの読み込みに失敗しました。</p>
          </div>
        )}

        {giftTypes && (
          <>
            {/* おすすめギフト3つ */}
            <div className="mb-16">
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">まずはこれ</h2>
                <p className="text-gray-600">はじめての方におすすめのギフト</p>
              </div>
              <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {giftTypes
                  .filter(g => g.is_popular)
                  .slice(0, 3)
                  .map((gift) => (
                    <GiftCard 
                      key={gift.id} 
                      gift={gift} 
                      ppBalance={ppPoints?.balance || 0}
                      hasSelectedOshi={!!selectedOshiCast}
                      onSend={handleSendGift}
                    />
                  ))}
              </div>
            </div>

            {/* すべてのギフト */}
            <div>
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">すべてのギフト</h2>
                <p className="text-gray-600">もっと応援したい方へ</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {giftTypes.map((gift) => (
                  <GiftCard 
                    key={gift.id} 
                    gift={gift} 
                    ppBalance={ppPoints?.balance || 0}
                    hasSelectedOshi={!!selectedOshiCast}
                    onSend={handleSendGift}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {/* ギフトセット（迷ったらコレ） */}
        <div className="mt-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-8 rounded-3xl shadow-xl cursor-pointer max-w-3xl mx-auto"
            onClick={() => {
              if (!selectedOshiCast) {
                setShowOshiSelector(true);
                toast.info('まず推しを選んでください');
                return;
              }
              setTipCast(selectedOshiCast);
              setShowBundleSelector(true);
            }}
          >
            <div className="text-center">
              <Package className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-2">迷ったらコレ：ギフトセット</h2>
              <p className="text-lg opacity-90 mb-4">人気ギフトをまとめて一気に送れます</p>
              <div className="inline-block bg-white text-purple-600 px-6 py-3 rounded-full font-bold text-lg hover:shadow-lg transition-all">
                セットを見る →
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-12 space-y-6">

          {/* Call to action */}
          <div className="text-center bg-gradient-to-r from-pink-400 to-pink-500 text-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2"><Sparkles /> PPが足りない？</h2>
            <p className="mb-4">PPをチャージして、応援の準備をしよう！</p>
            <Link to={createPageUrl('UserProfile')}>
              <button className="bg-white text-pink-500 font-bold py-2 px-6 rounded-full hover:bg-pink-100 transition">
                PPをチャージ
              </button>
            </Link>
          </div>
        </div>
      </main>

      {/* Cast Selection Modal */}
      {showCastSelector && casts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 md:p-8 max-w-4xl w-full max-h-[80vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">ギフトを贈るパンダを選ぶ</h2>
              <button 
                onClick={() => {
                  setShowCastSelector(false);
                  setSelectedGift(null);
                  setQuickAddGift(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <p className="text-gray-600 mb-6">
              {(selectedGift || quickAddGift)?.name}（{(selectedGift || quickAddGift)?.points.toLocaleString()} PP）を贈るパンダを選んでください
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {casts.map((cast) => (
                <motion.button
                  key={cast.id}
                  whileHover={{ scale: 1.03 }}
                  onClick={() => quickAddGift ? handleQuickAddCastSelect(cast) : handleCastSelect(cast)}
                  className="p-4 rounded-2xl border-2 border-pink-200 hover:border-pink-400 bg-white text-left transition-all"
                >
                  <div className="flex items-center gap-3">
                    {cast.photo_url ? (
                      <img 
                        src={cast.photo_url}
                        alt={cast.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-200 to-pink-300 flex items-center justify-center text-2xl">
                        🐼
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-800 truncate">{cast.name}</h3>
                      {cast.personality && (
                        <p className="text-xs text-gray-600 truncate">{cast.personality}</p>
                      )}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Gift Purchase Modal */}
      {selectedGift && selectedCast && !showCastSelector && (
        <GiftPurchaseModal 
          gift={selectedGift} 
          cast={selectedCast} 
          onClose={() => {
            setSelectedGift(null);
            setSelectedCast(null);
          }} 
        />
      )}

      {/* Oshi Selector Modal */}
      {showOshiSelector && casts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 md:p-8 max-w-4xl w-full max-h-[80vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">推しを選ぶ</h2>
              <button 
                onClick={() => setShowOshiSelector(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {casts.map((cast) => (
                <motion.button
                  key={cast.id}
                  whileHover={{ scale: 1.03 }}
                  onClick={() => {
                    setSelectedOshiCast(cast);
                    setShowOshiSelector(false);
                    toast.success(`${cast.name}を推しに設定しました！`);
                  }}
                  className="p-4 rounded-2xl border-2 border-pink-200 hover:border-pink-400 bg-white text-left transition-all"
                >
                  <div className="flex items-center gap-3">
                    {cast.photo_url ? (
                      <img 
                        src={cast.photo_url}
                        alt={cast.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-200 to-pink-300 flex items-center justify-center text-2xl">
                        🐼
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-800 truncate">{cast.name}</h3>
                      {cast.personality && (
                        <p className="text-xs text-gray-600 truncate">{cast.personality}</p>
                      )}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Bundle Selector */}
      {showBundleSelector && tipCast && (
        <GiftBundleSelector
          castId={tipCast.id}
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
            const sentGift = await base44.entities.Gift.create({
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
              description: `${tipCast.name}へギフト送信`,
              related_entity_id: sentGift.id,
              related_entity_type: 'gift',
            });
          }}
          onClose={() => {
            setShowBundleSelector(false);
            setTipCast(null);
            queryClient.invalidateQueries({ queryKey: ['ppPoints'] });
            queryClient.invalidateQueries({ queryKey: ['ppPointTransactions'] });
          }}
        />
      )}

      {/* Fixed Mobile CTA */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-gray-200 shadow-lg p-4">
        <div className="flex gap-3 max-w-md mx-auto">
          <Link to={createPageUrl('UserProfile')} className="flex-1">
            <button className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2">
              <Coins className="w-5 h-5" />
              チャージ
            </button>
          </Link>
          <button
            onClick={() => setShowOshiSelector(true)}
            className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 ${
              selectedOshiCast
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white'
                : 'bg-white border-2 border-pink-400 text-pink-600'
            }`}
          >
            {selectedOshiCast ? '🐼' : '❓'}
            <span>{selectedOshiCast ? selectedOshiCast.name : '推しを選ぶ'}</span>
          </button>
        </div>
      </div>

      {/* Gift Cart */}
      <GiftCart
        cart={cart}
        ppBalance={ppPoints?.balance || 0}
        onUpdateQuantity={updateCartQuantity}
        onRemove={removeFromCart}
        onCheckout={handleCheckout}
        onClose={() => setShowCart(!showCart)}
      />

      {/* Fixed Booking Bar - Mobile */}
      <FixedBookingBar />
    </div>
  );
}