import React from 'react';
import { motion } from 'framer-motion';

export default function ConceptSection() {
  return (
    <section id="concept" className="py-12 md:py-24 bg-gradient-to-b from-white via-pink-50/20 to-rose-50/30 relative overflow-hidden">
      {/* 笹の背景装飾 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
        <div className="absolute -left-20 top-0 text-9xl text-pink-400">🎋</div>
        <div className="absolute -right-20 bottom-0 text-9xl text-pink-400">🎋</div>
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Letter-style card */}
        <motion.div 
          className="max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="bg-gradient-to-br from-orange-50/80 via-amber-50/50 to-pink-50/80 rounded-2xl md:rounded-3xl shadow-2xl shadow-pink-100/30 p-5 md:p-12 lg:p-16 border-2 border-pink-200/50 relative overflow-hidden">
            {/* 縁起の良い装飾 */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-pink-300/20 to-rose-200/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-br from-amber-300/20 to-pink-200/20 rounded-full blur-3xl" />
            
            {/* Header decoration */}
             <div className="flex justify-center mb-4 md:mb-8">
               <div className="w-14 md:w-20 h-14 md:h-20 bg-gradient-to-br from-pink-400 via-rose-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg shadow-pink-200 relative">
                 <span className="text-2xl md:text-3xl">🐼</span>
                 <div className="absolute -top-1 -right-1 md:-top-2 md:-right-2">
                   <span className="text-lg md:text-2xl">🎋</span>
                 </div>
               </div>
             </div>

            {/* Letter content */}
            <div className="space-y-4 md:space-y-8 text-gray-700">
             <div className="space-y-3 md:space-y-6 text-sm md:text-lg leading-relaxed text-gray-700">
                 <p>
                   昔、日本中に愛された存在がいました。<br />
                   見ているだけで笑顔になれて、<br />
                   気づいたら元気をもらっていた存在。
                 </p>

                 <p className="text-center text-xl md:text-2xl font-bold text-pink-500">
                   パンダです。
                 </p>

                 <p>
                   理由はなくても、なんとなく心が重い夜もある。<br />
                   そんなときに、言葉はいらなくて、<br />
                   ただ一緒にいるだけで、<br />
                   ほっとできる存在がいたらいい。
                 </p>

                 <p className="text-center text-xl md:text-2xl font-bold text-pink-500">
                   パンダです。
                 </p>

                 <p>
                   ここには、そんなパンダみたいな女の子たちがいます。<br />
                   無理に頑張らない。<br />
                   比べない。<br />
                   そのままで、やさしさを届けてくれる。
                 </p>

                 <p>
                   この場所で感じてほしいのは、<br />
                   特別な刺激じゃなくて、<br />
                   「明日につながる気持ち」。
                 </p>

                 <p>
                   少し肩の力が抜けて、<br />
                   少し自分を好きになれて、<br />
                   「また頑張ろうかな」って思える夜。
                 </p>

                 <p className="font-medium text-gray-800">
                   パンダがいるから、頑張れる。<br />
                   そんな時間を、ここで過ごしてほしい。
                 </p>
               </div>

              {/* Closing */}
              <div className="pt-4 md:pt-8 border-t-2 border-pink-200/50 space-y-2 md:space-y-4">
                <p className="text-base md:text-2xl font-bold text-gray-800 text-center leading-relaxed">
                  心ほどける、まるい時間。<br />
                  <span className="text-pink-500">みんなの ぽっちゃりパンダ。</span>
                </p>
                <p className="text-center text-xs md:text-base text-gray-600 flex items-center justify-center gap-2">
                  <span>🎋</span>
                  あなたの夜が、まるくなりますように。
                  <span>🎋</span>
                </p>
              </div>
              </div>

              {/* Bottom decoration - 縁起の良い装飾 */}
              <div className="flex justify-center gap-2 md:gap-3 mt-4 md:mt-8">
              <span className="text-lg md:text-2xl">🎋</span>
              <span className="text-lg md:text-2xl">✨</span>
              <span className="text-lg md:text-2xl">🐼</span>
              <span className="text-lg md:text-2xl">✨</span>
              <span className="text-lg md:text-2xl">🎋</span>
              </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}