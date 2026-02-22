import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { createPageUrl } from '../../utils';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-gray-900 text-white py-16 pb-32 md:pb-16">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center">
          {/* Logo */}
           <img 
             src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/a247cdfbb_2026-02-0115526.png"
             alt="ぽっちゃりパンダ"
             className="h-16 w-auto mb-8"
           />

          {/* Navigation */}
          <nav className="flex flex-wrap justify-center gap-8 mb-10">
            <Link
              to={createPageUrl('Philosophy')}
              className="text-gray-300 hover:text-pink-400 transition-colors"
            >
              想い
            </Link>
            <button 
              onClick={() => scrollToSection('cast')}
              className="text-gray-300 hover:text-pink-400 transition-colors"
            >
              パンダたち
            </button>
            <button 
              onClick={() => scrollToSection('price')}
              className="text-gray-300 hover:text-pink-400 transition-colors"
            >
              料金
            </button>
            <Link
              to={createPageUrl('Events')}
              className="text-gray-300 hover:text-pink-400 transition-colors"
            >
              イベント
            </Link>
            <Link
              to={createPageUrl('Recruit')}
              className="text-gray-300 hover:text-pink-400 transition-colors"
            >
              パンダの仲間になる
            </Link>
          </nav>

          {/* Message */}
          <div className="text-center mb-10 max-w-xl">
            <p className="text-gray-300 text-sm leading-relaxed">
              会えば、わかる。触れれば、思い出す。<br />
              あなたの中にあった、"やさしい気持ち"。<br />
              それを、もう一度。
            </p>
          </div>

          {/* Divider */}
          <div className="w-full max-w-md h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent mb-8" />

          {/* Trust Indicators */}
          <div className="bg-gray-800/50 rounded-2xl p-6 mb-8 max-w-2xl border border-gray-700/50">
            <div className="grid md:grid-cols-3 gap-4 text-center">
              <div className="flex flex-col items-center gap-2">
                <Check className="w-5 h-5 text-green-400" />
                <p className="text-gray-200 text-xs font-medium">届出済み／法令遵守</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Check className="w-5 h-5 text-green-400" />
                <p className="text-gray-200 text-xs font-medium">個人情報保護・秘密厳守</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Check className="w-5 h-5 text-green-400" />
                <p className="text-gray-200 text-xs font-medium">無理な勧誘なし</p>
              </div>
            </div>
          </div>

          {/* Legal Notice */}
          <div className="text-center text-gray-400 text-xs leading-relaxed mb-6 max-w-2xl">
            <p className="mb-3">
              ぽっちゃりパンダは、店舗を持たない「待ち合わせ型」のスタイルで、<br />
              安心・安全を大切にしながら運営しています。<br />
              <br />
              <span className="text-gray-300">無店舗型性風俗特殊営業として正式に届出を行い、法令を遵守して営業しております。</span>
            </p>
          </div>

          {/* Copyright */}
          <div className="text-gray-500 text-sm">
            <span>© {currentYear} ぽっちゃりパンダ All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}