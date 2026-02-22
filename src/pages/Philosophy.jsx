import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import FixedBookingBar from '../components/common/FixedBookingBar';

export default function Philosophy() {
  const [showFullFooter, setShowFullFooter] = React.useState(true);

  React.useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      // ページの80%以上スクロールしたらフッターを最小化
      setShowFullFooter(scrollY < windowHeight * 0.8);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-pink-50 to-white pb-24 md:pb-0">

      {/* Hero */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-pink-100 text-pink-600 px-6 py-3 rounded-full text-sm font-medium mb-8"
            >
              <Sparkles className="w-4 h-4" />
              <span>想い</span>
            </motion.div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-800 mb-8 leading-tight">
              細さより、<br className="sm:hidden" />やさしさ。
            </h1>

            <div className="w-32 h-1.5 bg-gradient-to-r from-pink-300 via-pink-400 to-pink-300 mx-auto rounded-full mb-12" />

            {/* Quick Navigation */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex justify-center gap-2 mb-8 flex-wrap"
            >
              <button
                onClick={() => document.getElementById('concept')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="text-xs md:text-sm text-gray-600 hover:text-pink-600 transition-colors px-3 md:px-4 py-2 rounded-full hover:bg-pink-50 font-medium"
              >
                ✦ 想い
              </button>
              <a
                href={createPageUrl('Home') + '#cast'}
                className="text-xs md:text-sm text-gray-600 hover:text-pink-600 transition-colors px-3 md:px-4 py-2 rounded-full hover:bg-pink-50 font-medium"
              >
                🐼 パンダたち
              </a>
              <a
                href={createPageUrl('Home') + '#price'}
                className="text-xs md:text-sm text-gray-600 hover:text-pink-600 transition-colors px-3 md:px-4 py-2 rounded-full hover:bg-pink-50 font-medium"
              >
                💰 料金・予約
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-16">
            
            <motion.div 
              id="concept"
              className="bg-white rounded-3xl p-10 md:p-14 shadow-lg shadow-pink-100/30"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-8">なぜ、ぽっちゃりなのか？</h2>
              <div className="prose prose-lg text-gray-600 leading-[1.8] space-y-6">
                <p>
                  かつて日本中が笑顔になった存在がいました。<br />
                  見ているだけで心がゆるみ、特別なことをしなくても、そこにいるだけで愛された存在。
                </p>
                <p>
                  今、日本にはもういません。<br />
                  でも――ここには、います。
                </p>
                <p className="text-pink-600 font-medium text-xl">
                  「ぽっちゃりパンダ」は、<br />
                  そばにいるだけで、心がゆるむ存在です。
                </p>
              </div>
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-pink-50 to-white rounded-3xl p-10 md:p-14 border border-pink-100"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-8">削る美しさより、満ちる魅力</h2>
              <div className="prose prose-lg text-gray-600 leading-[1.8] space-y-6">
                <p>
                  細い＝正解<br />
                  若い＝正義<br />
                  そんな価値観に、少しだけ疲れた人へ。
                </p>
                <p className="text-pink-600 font-semibold text-xl text-center py-4">
                  ここでは、<br />
                  やさしさも、ぬくもりも、余白も、<br />
                  すべてが魅力です。
                </p>
                <p>
                  無理に頑張らなくても、<br />
                  「そのままでいいよ」と伝えてくれる存在。<br />
                  それが、ぽっちゃりパンダです。
                </p>
              </div>
            </motion.div>

            {/* In-Content CTA */}
            <motion.div 
              className="text-center py-8"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Link 
                to={createPageUrl('Booking')}
                className="inline-block px-8 py-4 bg-gradient-to-r from-pink-400 to-pink-500 text-white rounded-full font-semibold text-lg shadow-lg shadow-pink-200 hover:shadow-xl hover:shadow-pink-300 transition-all duration-300 hover:scale-105"
              >
                パンダに会いにいく
              </Link>
              <p className="text-gray-500 text-sm mt-3">WEBは24時間受付・最短でご案内します</p>
            </motion.div>

            <motion.div 
              className="bg-white rounded-3xl p-10 md:p-14 shadow-lg shadow-pink-100/30"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-8">パンダのような女の子に、会えるお店</h2>
              <div className="prose prose-lg text-gray-600 leading-[1.8] space-y-6">
                <p>ここにいる女の子たちは、モデル体型でも、作られた美しさでもありません。</p>
                <ul className="space-y-3 list-none pl-0">
                  <li className="flex items-start gap-2">
                    <span className="text-pink-400 mt-1">✦</span>
                    <span>ふんわりした体</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-pink-400 mt-1">✦</span>
                    <span>やわらかい雰囲気</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-pink-400 mt-1">✦</span>
                    <span>一緒にいると自然に笑ってしまう空気</span>
                  </li>
                </ul>
                <p className="text-gray-700 font-medium">
                  それはまるで、パンダを見たときの、あの気持ち。
                </p>
                <p>
                  「かわいい」より先に、<br />
                  「ほっとする」が来る。
                </p>
              </div>
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-pink-50 to-white rounded-3xl p-10 md:p-14 border border-pink-100"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-8">ぽっちゃりパンダは、文化です。</h2>
              <div className="prose prose-lg text-gray-600 leading-[1.8] space-y-6">
                <p>
                  一過性のブームじゃない。<br />
                  流行りでもない。
                </p>
                <p>
                  「愛され方の、選択肢」を増やしたい。<br />
                  「やさしい世界」を、ちゃんと形にしたい。
                </p>
                <p>
                  だから私たちは、<br />
                  今日もここで、やさしい時間を、そっと増やしています。
                </p>
              </div>
            </motion.div>

            {/* CTA */}
            <motion.div 
              className="text-center pt-8"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
            >
              <Link 
                to={createPageUrl('Home')}
                className="inline-block px-8 py-4 bg-gradient-to-r from-pink-400 to-pink-500 text-white rounded-full font-medium text-lg shadow-lg shadow-pink-200 hover:shadow-xl hover:shadow-pink-300 transition-all duration-300 hover:scale-105"
              >
                パンダに会いにいく
              </Link>
              <p className="text-gray-500 text-sm mt-4">ほっとしにいく、やさしい時間を過ごす</p>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Fixed Booking Bar - Mobile */}
      <FixedBookingBar />

      {/* Footer - Minimized on mobile when scrolling */}
      <footer className={`bg-gray-900 text-white transition-all duration-300 ${showFullFooter ? 'py-16' : 'py-6 md:py-16'}`}>
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center">
            <img 
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/a247cdfbb_2026-02-0115526.png"
              alt="ぽっちゃりパンダ"
              className={`w-auto mb-4 md:mb-8 transition-all ${showFullFooter ? 'h-16' : 'h-10 md:h-16'}`}
            />
            {showFullFooter && (
              <>
                <nav className="flex flex-wrap justify-center gap-8 mb-10">
                  <Link
                    to={createPageUrl('Philosophy')}
                    className="text-gray-400 hover:text-pink-400 transition-colors"
                  >
                    コンセプト
                  </Link>
                  <Link
                    to={createPageUrl('Home')}
                    className="text-gray-400 hover:text-pink-400 transition-colors"
                  >
                    パンダたち
                  </Link>
                  <Link
                    to={createPageUrl('Home')}
                    className="text-gray-400 hover:text-pink-400 transition-colors"
                  >
                    料金
                  </Link>
                  <Link
                    to={createPageUrl('Events')}
                    className="text-gray-400 hover:text-pink-400 transition-colors"
                  >
                    イベント
                  </Link>
                  <Link
                    to={createPageUrl('Recruit')}
                    className="text-gray-400 hover:text-pink-400 transition-colors"
                  >
                    パンダの仲間になる
                  </Link>
                </nav>
                <div className="w-full max-w-md h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent mb-8" />
              </>
            )}
            <div className="text-gray-500 text-xs md:text-sm">
              <span>© {new Date().getFullYear()} ぽっちゃりパンダ All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}