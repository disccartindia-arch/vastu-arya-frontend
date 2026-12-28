'use client';
import { useEffect, useState } from 'react';
import Navbar from '../../../components/layout/Navbar';
import Footer from '../../../components/layout/Footer';
import ProductCard from '../../../components/store/ProductCard';
import AppointmentPopup from '../../../components/common/AppointmentPopup';
import CartDrawer from '../../../components/common/CartDrawer';
import WhatsAppButton from '../../../components/common/WhatsAppButton';
import VastuAIGuide from '../../../components/common/VastuAIGuide';
import { useUIStore } from '../../../store/uiStore';
import { productsAPI } from '../../../lib/api';
import { Product } from '../../../types';
import { STORE_CATEGORIES } from '../../../lib/utils';
import Link from 'next/link';
import Image from 'next/image';

// Only show products with a valid image URL
function hasValidImage(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') return false;
  const t = url.trim();
  if (!t) return false;
  if (/placeholder|no-image|noimage|undefined/i.test(t)) return false;
  return t.startsWith('http://') || t.startsWith('https://') || t.startsWith('/');
}

function filterWithImages(products: Product[]): Product[] {
  return products.filter(p => hasValidImage((p.images || [])[0]));
}

export default function VastuStorePage() {
  const { lang } = useUIStore();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [newLaunch, setNewLaunch] = useState<Product[]>([]);

  useEffect(() => {
    productsAPI.getAll({ isFeatured: true, limit: 8 }).then(r => setFeatured(filterWithImages(r.data.data || [])));
    productsAPI.getAll({ isNewLaunch: true, limit: 8 }).then(r => setNewLaunch(filterWithImages(r.data.data || [])));
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <section className="bg-dark-gradient py-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 mandala-bg opacity-25" />
          <div className="relative max-w-2xl mx-auto px-4">
            <span className="inline-block font-accent text-[11px] tracking-[0.22em] uppercase mb-2 px-3 py-1 rounded-full" style={{ color: '#E5C168', border: '1px solid rgba(201,155,46,0.3)', background: 'rgba(201,155,46,0.08)' }}>
              Vedic Vastu &amp; Astrology
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-2.5">
              {lang === 'en' ? 'Vastu Store' : 'वास्तु स्टोर'}
            </h1>
            <p className="text-stone-300 text-base sm:text-lg max-w-xl mx-auto">
              {lang === 'en' ? 'Authentic spiritual products for positive energy & prosperity' : 'सकारात्मक ऊर्जा के लिए प्रामाणिक उत्पाद'}
            </p>
          </div>
        </section>

        <section className="py-12 bg-transparent">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-text-dark text-center mb-8">
              {lang === 'en' ? 'Shop by Category' : 'श्रेणी अनुसार खरीदें'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {STORE_CATEGORIES.map(cat => (
                <Link key={cat.slug} href={`/vastu-store/${cat.slug}`}
                  className="flex flex-col items-center p-4 bg-white rounded-2xl hover:shadow-orange hover:border-gold/40 border border-orange-100/70 transition-all duration-300 group text-center">
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden mb-3 shadow-sm ring-1 ring-amber-200/50 transition-transform duration-300 group-hover:scale-105" style={{ background: '#FFF8EE' }}>
                    <Image
                      src={cat.image}
                      alt={lang === 'hi' ? cat.labelHi : cat.label}
                      fill
                      sizes="80px"
                      unoptimized
                      loading="eager"
                      className="object-cover"
                    />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-text-mid group-hover:text-primary transition-colors">{lang === 'hi' ? cat.labelHi : cat.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {featured.length > 0 && (
          <section className="py-12 bg-white/80 backdrop-blur-[2px]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display text-2xl font-bold text-text-dark">
                  {lang === 'en' ? '🔥 Top Selling Remedies' : '🔥 टॉप सेलिंग उपाय'}
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {featured.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            </div>
          </section>
        )}

        {newLaunch.length > 0 && (
          <section className="py-12 bg-transparent">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <h2 className="font-display text-2xl font-bold text-text-dark mb-8">
                {lang === 'en' ? '✨ Newly Launched' : '✨ नए लॉन्च'}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {newLaunch.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
      <AppointmentPopup />
      <CartDrawer />
      <WhatsAppButton />
      <VastuAIGuide />
    </>
  );
}
