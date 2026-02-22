import React, { useEffect } from 'react';
import HeroSection from '../components/home/HeroSection';
import ConceptSection from '../components/home/ConceptSection';
import DiarySection from '../components/home/DiarySection';
import CastSection from '../components/home/CastSection';
import PriceSection from '../components/home/PriceSection';
import BookingCTABlock from '../components/home/BookingCTABlock';
import EmotionalCTA from '../components/home/EmotionalCTA';
import AccessSection from '../components/home/AccessSection';
import Footer from '../components/home/Footer';

export default function Home() {
  useEffect(() => {
    // キャッシュの活用
    if ('caches' in window) {
      caches.open('v1').then(cache => {
        cache.addAll([
          'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/2a2d136a6_2026-02-0121135.png',
          'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/72e4ab5d7_2026-02-0121135.png',
        ]).catch(() => {});
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <HeroSection />
      <ConceptSection />
      <DiarySection />
      <BookingCTABlock />
      <CastSection />
      <PriceSection />
      <AccessSection />
      <Footer />
    </div>
  );
}