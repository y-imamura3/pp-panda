import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createPageUrl } from '../utils';
import { CheckCircle2, Mail, Download, Clock, User, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function BookingSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // In a real app, you'd fetch booking details from your backend
    // using the session_id. For now, we'll show a success screen.
    setIsLoading(false);
  }, [sessionId]);

  const generateCalendarEvent = () => {
    // Example calendar event (would be actual booking data)
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Pochari Panda//JP
BEGIN:VEVENT
UID:booking-${sessionId}@pochipan.local
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
SUMMARY:ぽっちゃりパンダ予約
DESCRIPTION:パンダに会う予約です
LOCATION:ぽっちゃりパンダ
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-${new Date().toISOString().split('T')[0]}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-pink-500 mb-4 mx-auto"></div>
          <p className="text-gray-600">処理中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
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

      <div className="container mx-auto px-4 py-12 md:py-20">
        <motion.div
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Success Message */}
          <div className="text-center mb-12">
            <motion.div
              className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 flex items-center justify-center"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <CheckCircle2 className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              予約ありがとうございます！
            </h1>
            <p className="text-gray-600 text-lg">
              予約リクエストを受け付けました。<br/>
              お店から確認のご連絡をさせていただきます。
            </p>
          </div>

          {/* Info Cards */}
          <div className="space-y-4 mb-12">
            <Card className="p-6 border-pink-100 bg-gradient-to-r from-blue-50 to-indigo-50">
              <div className="flex items-start gap-4">
                <Mail className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">確認メール</h3>
                  <p className="text-sm text-gray-600">
                    登録されたメールアドレス宛に確認メールをお送りしました。<br/>
                    メールが届かない場合は、迷惑メールフォルダをご確認ください。
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 border-pink-100 bg-gradient-to-r from-green-50 to-emerald-50">
              <div className="flex items-start gap-4">
                <Calendar className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">スケジュール登録</h3>
                  <p className="text-sm text-gray-600">
                    下のボタンからカレンダーに追加できます。<br/>
                    iPhone、Android、Outlookなど、多くのアプリに対応しています。
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 border-pink-100 bg-gradient-to-r from-orange-50 to-amber-50">
              <div className="flex items-start gap-4">
                <Clock className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">次のステップ</h3>
                  <p className="text-sm text-gray-600">
                    通常、24時間以内にお店からご連絡いたします。<br/>
                    ご質問やご変更があればお気軽にお電話ください。
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Actions */}
          <div className="space-y-3 mb-12">
            <Button
              onClick={generateCalendarEvent}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 text-base"
            >
              <Download className="w-5 h-5 mr-2" />
              カレンダーに追加 (iCal)
            </Button>
            <Link
              to={createPageUrl('Home')}
              className="block w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white py-3 rounded-xl font-medium text-center hover:shadow-lg transition-all text-base"
            >
              トップに戻る
            </Link>
          </div>

          {/* FAQ */}
          <Card className="p-6 md:p-8 border-pink-100">
            <h3 className="font-bold text-gray-900 mb-4">よくある質問</h3>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-800 mb-2 text-sm">Q: 予約は確定ですか？</h4>
                <p className="text-sm text-gray-600">
                  A: 予約リクエストを受け付けた段階です。お店からの確認後に確定となります。
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-2 text-sm">Q: キャンセルしたい場合は？</h4>
                <p className="text-sm text-gray-600">
                  A: お店からのご連絡時にお伝えいただくか、お電話でお知らせください。
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-2 text-sm">Q: 日時変更できますか？</h4>
                <p className="text-sm text-gray-600">
                  A: もちろんです。お店にご相談いただければ、可能な限り対応させていただきます。
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16 mt-16">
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
    </div>
  );
}