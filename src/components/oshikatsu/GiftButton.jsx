import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Gift } from 'lucide-react';
import { toast } from 'sonner';
import GiftSelector from './GiftSelector';
import { useQuery, useQueryClient } from '@tanstack/react-query';

export default function GiftButton({ castId }) {
  const [showSelector, setShowSelector] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => setCurrentUser(u)).catch(() => {});
  }, []);

  const userEmail = currentUser?.email;

  const { data: ppPoint } = useQuery({
    queryKey: ['pppoint', userEmail],
    queryFn: () => base44.entities.PPPoint.filter({ user_email: userEmail }).then(r => r[0]),
    enabled: !!userEmail,
  });

  const handleSendGift = async (giftData) => {
    if (!currentUser || !ppPoint) {
      toast.error('ログインしてください');
      return;
    }

    if (ppPoint.balance < giftData.points) {
      toast.error('ポイントが不足しています');
      return;
    }

    setIsLoading(true);
    try {
      // Create gift record
      await base44.entities.Gift.create({
        from_email: userEmail,
        cast_id: castId,
        gift_type: giftData.gift_type,
        points: giftData.points,
        message: giftData.message,
        status: 'sent',
      });

      // Update PP point balance
      await base44.entities.PPPoint.update(ppPoint.id, {
        balance: ppPoint.balance - giftData.points,
        total_gifted: (ppPoint.total_gifted || 0) + giftData.points,
      });

      toast.success('ギフトを送りました！');
      setShowSelector(false);
      queryClient.invalidateQueries({ queryKey: ['pppoint', userEmail] });
      queryClient.invalidateQueries({ queryKey: ['gifts', userEmail] });
    } catch (error) {
      toast.error('ギフトの送信に失敗しました');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentUser) {
    return null;
  }

  return (
    <>
      <Button
        onClick={() => setShowSelector(true)}
        className="bg-gradient-to-r from-pink-400 to-pink-500 text-white flex items-center gap-2"
      >
        <Gift className="w-4 h-4" />
        応援ギフトを送る
      </Button>

      {showSelector && (
        <GiftSelector
          castId={castId}
          ppBalance={ppPoint?.balance || 0}
          onSendGift={handleSendGift}
          onClose={() => setShowSelector(false)}
        />
      )}
    </>
  );
}