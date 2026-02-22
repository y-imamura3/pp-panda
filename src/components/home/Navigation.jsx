import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setIsMenuOpen(false);
  };

  const navItems = [
    { label: '想い', page: 'Philosophy' },
    { label: 'パンダたち', id: 'cast' },
    { label: '料金', id: 'price' },
    { label: 'パンダの仲間になる', page: 'Recruit' },
  ];

  return (
    <>
      <motion.header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? 'bg-white/90 backdrop-blur-lg shadow-lg shadow-pink-100/20' 
            : 'bg-transparent'
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
             <button 
               onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
               className="flex items-center gap-2"
             >
               <img 
                 src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697e1518bc76048167677fac/a247cdfbb_2026-02-0115526.png"
                 alt="ぽっちゃりパンダ"
                 className="h-12 w-auto"
               />
             </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              {navItems.map((item) => (
                item.page ? (
                  <Link
                    key={item.label}
                    to={createPageUrl(item.page)}
                    className={`text-sm font-medium transition-colors ${
                      isScrolled 
                        ? 'text-gray-600 hover:text-pink-500' 
                        : 'text-gray-700 hover:text-pink-500'
                    }`}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className={`text-sm font-medium transition-colors ${
                      isScrolled 
                        ? 'text-gray-600 hover:text-pink-500' 
                        : 'text-gray-700 hover:text-pink-500'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              ))}
              <Link
                to={createPageUrl('Booking')}
                className="bg-gradient-to-r from-pink-400 to-pink-500 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:shadow-lg hover:shadow-pink-200 transition-all duration-300"
              >
                予約リクエスト
              </Link>
            </nav>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6 text-gray-800" />
              ) : (
                <Menu className="w-6 h-6 text-gray-800" />
              )}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            className="fixed inset-0 z-40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div 
              className="absolute inset-0 bg-black/50"
              onClick={() => setIsMenuOpen(false)}
            />
            <motion.div
              className="absolute top-16 left-0 right-0 bg-white shadow-xl"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
            >
              <nav className="flex flex-col p-6">
                {navItems.map((item) => (
                  item.page ? (
                    <Link
                      key={item.label}
                      to={createPageUrl(item.page)}
                      onClick={() => setIsMenuOpen(false)}
                      className="text-gray-800 py-4 border-b border-gray-100 text-left font-medium hover:text-pink-500 transition-colors"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <button
                      key={item.id}
                      onClick={() => scrollToSection(item.id)}
                      className="text-gray-800 py-4 border-b border-gray-100 text-left font-medium hover:text-pink-500 transition-colors"
                    >
                      {item.label}
                    </button>
                  )
                ))}
                <Link
                  to={createPageUrl('Booking')}
                  onClick={() => setIsMenuOpen(false)}
                  className="mt-6 bg-gradient-to-r from-pink-400 to-pink-500 text-white px-6 py-4 rounded-full font-medium text-center block"
                >
                  予約リクエスト
                </Link>
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}