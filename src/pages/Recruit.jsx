import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Clock, Smile, CheckCircle2, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import FixedBookingBar from '../components/common/FixedBookingBar';

export default function Recruit() {
  const [openFaq, setOpenFaq] = useState(null);
  const { data: stores = [] } = useQuery({
    queryKey: ['stores'],
    queryFn: () => base44.entities.StoreInfo.list(),
  });
  const storeLineId = stores[0]?.line_id;

  const benefits = [
    { icon: Shield, title: 'NG完全尊重', description: '無理なことは、一切させません' },
    { icon: Clock, title: '自由シフト', description: 'あなたのペースで働けます' },
    { icon: Smile, title: '競争なし', description: 'ランキングも比較もありません' },
    { icon: Smile, title: 'そのままでOK', description: '体型を変える必要はありません' },
  ];

  const faqs = [
    { q: '本当に、私でも大丈夫ですか？', a: 'はい、大丈夫です。むしろ、あなたのままで充分です。ぽっちゃりパンダは、そんなあなたを求めています。体型を変える必要も、無理をする必要もありません。' },
    { q: 'ぽっちゃりでも、本当に大丈夫ですか？', a: 'はい、大丈夫です。むしろ、ここでは魅力です。ぽっちゃりパンダは、そのためのお店です。体型を変える必要も、無理をする必要もありません。' },
    { q: '年齢が気になっています…', a: '気にしなくて大丈夫です。大人の女性ならではの落ち着きや、やさしさは、ここでは大切な魅力として見ています。' },
    { q: '未経験なので、不安です。', a: '不安があって当然です。ほとんどの女の子が、未経験からのスタート。できることから、ゆっくり慣れていけば大丈夫です。' },
    { q: '自分に自信がありません。', a: 'それでも、問題ありません。自信は、最初からなくても大丈夫。ここで「大切にされる経験」を重ねて、少しずつ育っていくものだと思っています。' },
    { q: '無理なことをさせられませんか？', a: 'させません。嫌なこと、できないことは、はっきり断ってOKです。女の子の気持ちを一番大切にしています。' },
    { q: 'シフトはどれくらい入らないとダメですか？', a: '決まりはありません。週1日、月1回、短時間でも大丈夫。あなたの生活や気持ちを優先してください。' },
    { q: '掛け持ちでも大丈夫ですか？', a: 'はい、大丈夫です。今の生活を大切にしながら、無理のないペースで続けてください。' },
    { q: '途中で休んだり、辞めたくなったら？', a: 'いつでも大丈夫です。続ける・休む・辞める、すべてあなたの自由です。引き止めたり、責めたりすることはありません。' },
    { q: 'まずは話だけ聞いてもいいですか？', a: 'もちろんです。応募＝即スタートではありません。質問だけ、相談だけでも大歓迎です。' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-pink-50 to-white pb-24 md:pb-0">
      {/* Hero */}
      <section className="py-12 md:py-32 relative overflow-hidden">
        {/* Background decoration with paw patterns */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.04]">
          <div className="absolute top-10 left-10 text-6xl">🐼</div>
          <div className="absolute top-20 right-20 text-5xl">🎋</div>
          <div className="absolute bottom-20 left-[15%] text-5xl">💕</div>
          <div className="absolute top-[30%] right-[10%] text-4xl">✨</div>
          <div className="absolute top-[40%] left-[20%] text-3xl opacity-50">🐾</div>
          <div className="absolute bottom-[35%] right-[25%] text-3xl opacity-50">🐾</div>
          <div className="absolute top-[60%] left-[70%] text-2xl opacity-40">🐾</div>
          <div className="absolute top-[15%] right-[45%] text-2xl opacity-40">🐾</div>
        </div>

        <div className="container mx-auto px-3 md:px-4 relative z-10">
          <motion.div 
            className="text-center max-w-4xl mx-auto px-4 md:px-8"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-rose-100 to-pink-100 text-rose-700 px-5 py-2.5 rounded-full text-xs md:text-sm font-semibold mb-6 md:mb-10 shadow-sm">
              <span className="text-lg">✨</span>
              <span>パンダの仲間になりたい方へ</span>
            </div>

            <h1 className="text-3xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 mb-6 md:mb-8 leading-tight tracking-tight">
              そのままで、<br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text text-transparent">愛される仕事。</span>
            </h1>

            {/* Main panda visual - larger and closer to heading */}
            <motion.div 
              className="inline-block mb-8"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
            >
              <div className="w-32 h-32 md:w-40 md:h-40 bg-gradient-to-br from-pink-200 to-rose-200 rounded-full flex items-center justify-center text-6xl md:text-7xl shadow-xl shadow-pink-200/50">
                🐼
              </div>
            </motion.div>

            <p className="text-lg md:text-2xl text-gray-700 leading-relaxed mb-8 md:mb-12 font-light">
              痩せる必要も、若く見せる必要も、誰かと比べられる必要もない。<br />
              <span className="font-semibold text-rose-600 block mt-3">「あなたのまま」で、明日につながる居場所があります。</span>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Concept Message */}
      <section className="py-10 md:py-20 bg-gradient-to-b from-pink-50/50 to-white">
        <div className="container mx-auto px-3 md:px-4">
          <motion.div 
            className="max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="space-y-6 md:space-y-8 text-gray-700">
            <div className="text-center mb-8">
              <p className="text-sm md:text-lg text-gray-600 mb-3 md:mb-5 font-light">
                頑張りすぎてきた、あなたへ。
              </p>
              <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 md:mb-4 leading-relaxed">
                心ほどける、まるい時間。<br />
                <span className="bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text text-transparent">みんなの ぽっちゃりパンダ。</span>
              </h2>
            </div>

            {/* Split into cards with icons */}
            <div className="space-y-6">
              {/* Card 1: Reassurance */}
              <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-200 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">頑張りすぎなくていい</h3>
                    <p className="text-gray-700 leading-relaxed">
                      「もっと頑張らなきゃ」「変わらなきゃ愛されない」<br />
                      そんな気持ちを、そっと下ろしていい場所です。
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2: Being Yourself */}
              <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-200 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Smile className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">そのままのあなたで</h3>
                    <p className="text-gray-700 leading-relaxed mb-4">
                      無理に明るくしなくていい。完璧じゃなくていい。細くならなくていい。
                    </p>
                    <p className="text-rose-600 font-semibold">
                      そのままのやさしさで、誰かの心をふっと軽くする。
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 3: What is Panda */}
              <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl p-6 md:p-8 border-2 border-rose-200 shadow-lg">
                <div className="text-center">
                  <div className="inline-block w-16 h-16 bg-white rounded-full flex items-center justify-center text-3xl mb-4 shadow-md">
                    🐼
                  </div>
                  <p className="text-gray-900 font-bold text-xl md:text-2xl mb-3">
                    私たちは、そんなあなたを
                  </p>
                  <p className="text-3xl md:text-4xl font-black bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text text-transparent mb-4">
                    "パンダ"と呼びます。
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    パンダがいるだけで、空気がやさしくなる。<br />
                    笑顔が増える。「まあ、いいか」って思える。
                  </p>
                </div>
              </div>
            </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Message */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-3 md:px-4">
          <motion.div 
            className="max-w-3xl mx-auto bg-white rounded-3xl p-8 md:p-12 border border-gray-200 shadow-xl shadow-rose-100/40"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-8 md:mb-10 text-center">
              愛されるために、削らなくていい
            </h2>
            <div className="space-y-6 md:space-y-8 text-gray-700 leading-relaxed">
              <p className="text-lg md:text-xl font-light">
                ここでは、無理に変わらなくていい。<br />
                比べなくていい。<br />
                <span className="font-semibold text-gray-900">「そのままのあなた」が、主役です。</span>
              </p>
              <p className="text-lg md:text-xl font-light">
                むしろ、その<span className="bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent font-bold">"ぽっちゃり"は、才能</span>です。
              </p>
              <p className="text-lg md:text-xl font-light">
                あなたがあなたでいることが、<br />
                <span className="text-rose-600 font-semibold">誰かの救いになる場所。</span>
              </p>
              <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl p-6 md:p-8 border border-rose-100 text-center">
               <p className="text-gray-900 font-bold text-2xl md:text-3xl">
                 それが、<br className="hidden sm:block" />ぽっちゃりパンダという働き方です。
               </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-3 md:px-4">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-5xl font-bold text-gray-900 mb-3">
              安心して働ける理由
            </h2>
            <p className="text-gray-600 text-base md:text-lg font-light">ぽっちゃりパンダで大切にしていること</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-6xl mx-auto">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                className="bg-white p-6 md:p-8 rounded-2xl md:rounded-3xl border border-gray-200 text-center hover:shadow-xl hover:shadow-rose-100/50 transition-all duration-300 hover:-translate-y-1 relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                {/* Decorative background circle */}
                <div className="absolute top-6 left-1/2 -translate-x-1/2 w-24 h-24 bg-rose-50 rounded-full opacity-50" />
                
                <div className="relative z-10">
                  <div className="w-16 md:w-20 h-16 md:h-20 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4 md:mb-6 shadow-lg shadow-rose-300/40">
                    <benefit.icon className="w-8 md:w-10 h-8 md:h-10 text-white" />
                  </div>
                  <h3 className="text-lg md:text-2xl font-bold text-gray-900 mb-2 md:mb-3">{benefit.title}</h3>
                  <p className="text-sm md:text-base text-gray-600 font-light">{benefit.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Distribution */}
      <section className="py-10 md:py-16 bg-gradient-to-b from-pink-50/30 to-white relative overflow-hidden">
        {/* Background wave decoration */}
        <div className="absolute inset-0 opacity-5">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-32">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="currentColor" className="text-pink-200"></path>
          </svg>
        </div>

        <div className="container mx-auto px-3 md:px-4 relative z-10">
          <motion.div 
            className="max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3 text-center">
              売上配分ルール
            </h2>
            <p className="text-center text-gray-600 mb-2">透明性を大切にしています</p>
            <p className="text-center text-xl md:text-2xl font-bold text-rose-600 mb-8 md:mb-10">
              かんたんに言うと：がんばった分だけ、ちゃんと自分に返ってくる仕組み
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-2xl p-6 md:p-8 border-2 border-pink-200 shadow-lg hover:shadow-xl transition-shadow">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <span className="text-2xl">💰</span>
                  コース料金の配分
                </h3>
                <div className="space-y-3">
                  <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-4 border border-pink-100">
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-bold text-gray-900 text-lg">60分</p>
                      <p className="text-2xl font-black text-rose-600">¥16,000</p>
                    </div>
                    <div className="flex justify-between text-sm text-gray-700">
                      <span>店舗 ¥5,000</span>
                      <span className="font-semibold text-rose-600">あなた ¥11,000</span>
                    </div>
                  </div>
                  <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-4 border border-pink-100">
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-bold text-gray-900 text-lg">90分</p>
                      <p className="text-2xl font-black text-rose-600">¥22,000</p>
                    </div>
                    <div className="flex justify-between text-sm text-gray-700">
                      <span>店舗 ¥6,000</span>
                      <span className="font-semibold text-rose-600">あなた ¥16,000</span>
                    </div>
                  </div>
                  <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-4 border border-pink-100">
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-bold text-gray-900 text-lg">120分</p>
                      <p className="text-2xl font-black text-rose-600">¥28,000</p>
                    </div>
                    <div className="flex justify-between text-sm text-gray-700">
                      <span>店舗 ¥6,000</span>
                      <span className="font-semibold text-rose-600">あなた ¥22,000</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 md:p-8 border-2 border-pink-200 shadow-lg hover:shadow-xl transition-shadow">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <span className="text-2xl">✨</span>
                  100%あなたのもの
                </h3>
                <div className="space-y-3">
                  <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-4 border border-pink-100">
                    <p className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                      <span>💕</span> 指名料
                    </p>
                    <p className="text-sm text-gray-700">写真指名 ¥1,000 / 本指名 ¥2,000</p>
                  </div>
                  <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-4 border border-pink-100">
                    <p className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                      <span>⏰</span> 延長料金
                    </p>
                    <p className="text-sm text-gray-700">30分 ¥7,000 / 60分 ¥14,000</p>
                  </div>
                  <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-4 border border-pink-100">
                    <p className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                      <span>🚗</span> 交通費
                    </p>
                    <p className="text-sm text-gray-700">A ¥0 / B ¥1,000 / C ¥2,000 / D ¥3,000</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-rose-100 to-pink-100 rounded-2xl p-6 md:p-8 border-2 border-rose-300 text-center shadow-lg">
              <p className="text-xl md:text-2xl font-bold text-gray-900 mb-2">
                💝 がんばった分が、そのまま収入に
              </p>
              <p className="text-gray-800 font-medium">
                指名料・延長・オプション・交通費は全部あなたのもの
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Conditions */}
      <section className="py-10 md:py-16">
        <div className="container mx-auto px-3 md:px-4">
          <motion.div 
            className="max-w-3xl mx-auto bg-white rounded-3xl p-8 md:p-14 border border-gray-200 shadow-xl shadow-rose-100/40"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-8 md:mb-10 text-center">募集条件</h2>

            <div className="space-y-4 md:space-y-6">
              <div className="flex items-start gap-4 p-4 md:p-5 rounded-xl bg-gray-50 border border-gray-100 hover:bg-rose-50/50 transition-colors">
                <CheckCircle2 className="w-6 md:w-7 h-6 md:h-7 text-rose-500 flex-shrink-0 mt-0.5" />
                <p className="font-semibold text-gray-800 text-base md:text-lg">18歳以上（高校生不可）</p>
              </div>
              <div className="flex items-start gap-4 p-4 md:p-5 rounded-xl bg-gray-50 border border-gray-100 hover:bg-rose-50/50 transition-colors">
                <CheckCircle2 className="w-6 md:w-7 h-6 md:h-7 text-rose-500 flex-shrink-0 mt-0.5" />
                <p className="font-semibold text-gray-800 text-base md:text-lg">ぽっちゃり・むっちり体型の方、大歓迎</p>
              </div>
              <div className="flex items-start gap-4 p-4 md:p-5 rounded-xl bg-gray-50 border border-gray-100 hover:bg-rose-50/50 transition-colors">
                <CheckCircle2 className="w-6 md:w-7 h-6 md:h-7 text-rose-500 flex-shrink-0 mt-0.5" />
                <p className="font-semibold text-gray-800 text-base md:text-lg">未経験・年齢不問</p>
              </div>
              <div className="flex items-start gap-4 p-4 md:p-5 rounded-xl bg-gray-50 border border-gray-100 hover:bg-rose-50/50 transition-colors">
                <CheckCircle2 className="w-6 md:w-7 h-6 md:h-7 text-rose-500 flex-shrink-0 mt-0.5" />
                <p className="font-semibold text-gray-800 text-base md:text-lg">週1回〜OK、シフト自由</p>
              </div>
            </div>

            <div className="mt-10 md:mt-12 p-6 md:p-8 bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl border border-rose-100">
              <p className="text-gray-700 text-sm md:text-base font-light leading-relaxed text-center">
                <span className="block font-semibold text-gray-900 mb-2">わからないことは、何でも聞いてください</span>
                待遇・給与などの詳細は、面談時にご説明いたします
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-3 md:px-4">
          <motion.div 
            className="text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-5xl font-bold text-gray-900 mb-3">
              よくある不安・質問
            </h2>
            <p className="text-gray-600 text-base md:text-lg font-light">あなたの不安も、きっとここにあります</p>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-3 md:space-y-4">
           {faqs.map((faq, index) => (
             <motion.div
               key={index}
               className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg hover:shadow-rose-100/40 hover:border-rose-200 transition-all duration-300"
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ delay: index * 0.05 }}
             >
                <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full px-5 md:px-7 py-4 md:py-5 flex items-center justify-between text-left hover:bg-rose-50/30 transition-colors"
                  >
                    <span className="font-semibold text-gray-900 text-sm md:text-base pr-3 md:pr-4">{faq.q}</span>
                  <div className={`text-rose-500 transition-transform flex-shrink-0 ${openFaq === index ? 'rotate-180' : ''}`}>
                    <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>
                {openFaq === index && (
                  <div className="px-5 md:px-7 pb-5 md:pb-6 bg-rose-50/20 border-t border-gray-200 text-gray-700 leading-relaxed text-sm md:text-base font-light">
                    {faq.a}
                  </div>
                )}
              </motion.div>
            ))}
            </div>

            {/* Closing Message */}
            <motion.div 
             className="max-w-3xl mx-auto mt-12 md:mt-16 pt-8 md:pt-12 border-t-2 border-gray-200 text-center"
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ delay: 0.5 }}
            >
             <p className="text-gray-800 text-lg md:text-xl font-semibold leading-relaxed mb-3">
               ここは、無理をしなくていい場所です。
             </p>
             <p className="text-gray-700 text-base md:text-lg font-light">
               あなたのペースで、来てください。
             </p>
            </motion.div>
            </div>
            </section>

            {/* CTA */}
            <section className="py-16 md:py-24 bg-gradient-to-br from-rose-50 to-pink-50">
              <div className="container mx-auto px-3 md:px-4">
                <motion.div 
                 className="max-w-2xl mx-auto text-center"
                 initial={{ opacity: 0, y: 30 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                >
                  <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-4 md:mb-8">
                    まずは、話してみませんか？
                  </h2>
                  <p className="text-gray-700 mb-8 md:mb-10 leading-relaxed text-base md:text-lg font-light">
                    応募の前に、少しお話ししましょう。<br />
                    不安なこと、気になること、なんでも聞いてください。
                  </p>
                  {/* Panda visual */}
                  <motion.div 
                    className="inline-block mb-6"
                    initial={{ scale: 0, rotate: -180 }}
                    whileInView={{ scale: 1, rotate: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", delay: 0.2 }}
                  >
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-4xl shadow-lg">
                      🐼
                    </div>
                  </motion.div>

                  <div className="space-y-4">
                    <p className="text-gray-700 text-sm md:text-base font-medium mb-3">
                      まずは相談だけでもOK 💭
                    </p>
                    <p className="text-gray-600 text-xs md:text-sm mb-4 font-light">
                      無理な勧誘はありません。話すだけで大丈夫です。
                    </p>
                    
                    {/* 電話での問い合わせ */}
                    <div className="bg-white rounded-xl p-4 border border-pink-200 mb-4">
                      <p className="text-gray-700 text-sm mb-2">📞 お電話でのお問い合わせ</p>
                      <a
                        href="tel:0357917563"
                        className="text-2xl font-bold text-pink-600 hover:text-pink-700 transition-colors"
                      >
                        03-5791-7563
                      </a>
                      <p className="text-xs text-gray-600 mt-1">受付時間 11:00〜20:00</p>
                    </div>
                    
                    {/* Primary CTA - Pink */}
                    {storeLineId ? (
                      <a 
                        href={`https://line.me/ti/p/${storeLineId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 md:gap-3 px-6 md:px-10 py-3 md:py-5 bg-gradient-to-r from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600 text-white rounded-full font-semibold text-sm md:text-lg shadow-lg shadow-pink-300 hover:shadow-xl hover:shadow-pink-400 transition-all duration-300 hover:scale-105"
                      >
                        <MessageCircle className="w-5 md:w-6 h-5 md:h-6" />
                        ちょっと話してみる
                      </a>
                    ) : (
                      <button disabled className="inline-flex items-center gap-2 md:gap-3 px-6 md:px-10 py-3 md:py-5 bg-gray-300 text-white rounded-full font-medium text-sm md:text-lg opacity-50 cursor-not-allowed">
                        <MessageCircle className="w-5 md:w-6 h-5 md:h-6" />
                        ちょっと話してみる
                      </button>
                    )}

                    {/* Sub - LINE style but white background */}
                    {storeLineId && (
                      <div className="mt-3">
                        <a 
                          href={`https://line.me/ti/p/${storeLineId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-gray-50 text-[#06C755] rounded-full font-medium text-sm border-2 border-[#06C755] transition-all duration-200"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>LINEで相談</span>
                        </a>
                      </div>
                    )}
                  </div>

                  <p className="text-gray-500 text-xs md:text-sm mt-4">お気軽にお問い合わせください</p>

                  <div className="mt-4 md:mt-8 pt-4 md:pt-8 border-t border-pink-100">
                    <Link to={createPageUrl('Home')} className="text-pink-500 hover:text-pink-600 transition-colors">
                      ← トップに戻る
                    </Link>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Fixed Booking Bar - Mobile */}
            <FixedBookingBar />

            {/* Footer */}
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
    </div>
  );
}